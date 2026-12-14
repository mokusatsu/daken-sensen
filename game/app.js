"use strict";

const GameApp = (() => {
  const gameBase = new URL("./", document.currentScript.src);
  const root = new URL("../", gameBase);
  const entry = new URL(location.href);
  const base = document.createElement("base");
  document.head.prepend(base);
  const views = new Map(), scripts = new Map(), soundBuffers = new Map();
  let current, styleNodes = [], sequence = 0, context;
  const expiresAt = performance.timeOrigin + 6 * 60 * 60 * 1000;
  let expired = false;

  function checkExpiry() {
    if (expired) return true;
    if (Date.now() < expiresAt) return false;
    expired = true;
    sequence++;
    current?.dispose();
    if (typeof SceneMusic !== "undefined") SceneMusic.leaveScreen();
    context?.suspend().catch(() => {});
    for (const node of styleNodes) node.remove();
    const main = document.createElement("main");
    main.style.cssText = "max-width:32rem;margin:auto;padding:2rem;text-align:center";
    main.innerHTML = '<h1 style="font-size:1.4rem">ページを再読み込みしてください</h1>' +
      '<p>ページを開いてから6時間が経過しました。<br>プレイを続けるには再読み込みが必要です。</p>' +
      '<button style="font:inherit;font-weight:bold;padding:.75rem 2rem;background:#ffda88;color:#142027;border:0;border-radius:.5rem;cursor:pointer">再読み込み</button>';
    document.body.style.cssText = "margin:0;display:grid;min-height:100dvh;background:#141c24;color:#f2f3ec;font:1rem/1.8 system-ui";
    document.body.replaceChildren(main);
    const button = main.querySelector("button");
    button.onclick = () => location.reload();
    button.focus();
    return true;
  }
  function scheduleExpiry() {
    if (!checkExpiry()) setTimeout(scheduleExpiry, Math.ceil(expiresAt - Date.now()));
  }
  scheduleExpiry();
  for (const event of ["pageshow", "focus", "visibilitychange", "pointerdown", "keydown", "click"]) {
    window.addEventListener(event, checkExpiry, true);
  }

  function audioContext() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    return context ??= new Audio({latencyHint: "interactive"});
  }
  function unlock() {
    if (expired) return;
    if (!window.AudioContext && !window.webkitAudioContext) return;
    const output = audioContext();
    if (output.state !== "running") output.resume().catch(() => {});
  }
  for (const type of ["pointerup", "keydown", "click"]) document.addEventListener(type, unlock, {capture: true, passive: true});

  function route(url) {
    if (url.protocol !== root.protocol || url.host !== root.host || !url.pathname.startsWith(root.pathname)) return;
    const path = url.pathname.slice(root.pathname.length) || "index.html";
    const key = path === "debug" || path === "debug/" ? "debug/index.html" : path;
    return Object.hasOwn(gameRoutes, key) ? key : undefined;
  }
  function address() {
    const url = new URL(location.href);
    if (url.protocol === "file:" && url.hash.startsWith("#!/")) {
      const logical = new URL(url.hash.slice(3), root);
      if (route(logical)) return logical;
    }
    return url;
  }
  function remember(url, replace, state = history.state) {
    let visible = url;
    if (entry.protocol === "file:" && url.pathname !== entry.pathname) {
      visible = new URL(entry);
      visible.hash = "!/" + url.pathname.slice(root.pathname.length) + url.search + url.hash;
    }
    history[replace ? "replaceState" : "pushState"](state, "", visible);
  }
  function loadScript(path) {
    if (!scripts.has(path)) scripts.set(path, new Promise((resolve, reject) => {
      const tag = document.createElement("script");
      tag.async = false;
      tag.src = new URL(path, root);
      tag.onload = () => { tag.remove(); resolve(); };
      tag.onerror = () => { tag.remove(); scripts.delete(path); reject(new Error("読み込みに失敗しました " + path)); };
      document.head.append(tag);
    }));
    return scripts.get(path);
  }
  function loadStyles(styles) {
    const nodes = [], ready = [];
    for (const {href, css} of styles) {
      const node = document.createElement(href ? "link" : "style");
      node.media = "not all";
      if (href) {
        node.rel = "stylesheet";
        node.href = new URL(href, root);
        ready.push(new Promise((resolve, reject) => { node.onload = resolve; node.onerror = () => reject(new Error(href)); }));
      } else node.textContent = css;
      nodes.push(node);
      document.head.append(node);
    }
    return {nodes, ready: Promise.all(ready)};
  }

  function lifetime(url, navigation) {
    const controller = new AbortController(), frames = new Set(), timers = new Set(), observers = new Set();
    const signal = controller.signal;
    signal.addEventListener("abort", () => {
      for (const id of frames) cancelAnimationFrame(id);
      for (const id of timers) clearTimeout(id);
      for (const observer of observers) observer.disconnect();
    });
    return {
      gameBase, location: url, signal, navigation, audioContext, soundBuffers, dispose: () => controller.abort(),
      history: {get state() { return history.state; }, replaceState(state, _, href) {
        if (signal.aborted) return;
        const next = new URL(href, url);
        remember(next, true, state);
        url.href = next.href;
        base.href = url.href;
      }},
      go(next, replace) {
        if (signal.aborted) return;
        if (route(next)) return open(next, replace ? "replace" : "push");
        location[replace ? "replace" : "assign"](next.href);
      },
      requestAnimationFrame(fn) {
        if (signal.aborted) return 0;
        const id = requestAnimationFrame(time => { frames.delete(id); if (!checkExpiry()) fn(time); });
        frames.add(id);
        return id;
      },
      cancelAnimationFrame(id) { frames.delete(id); cancelAnimationFrame(id); },
      setTimeout(fn, delay, ...args) {
        if (signal.aborted) return 0;
        const id = setTimeout(() => { timers.delete(id); fn(...args); }, delay);
        timers.add(id);
        return id;
      },
      clearTimeout(id) { timers.delete(id); clearTimeout(id); },
      ResizeObserver: class extends ResizeObserver {
        constructor(fn) { super(fn); observers.add(this); }
        disconnect() { super.disconnect(); observers.delete(this); }
      },
    };
  }
  async function open(url, mode) {
    if (checkExpiry()) return;
    const ticket = ++sequence, key = route(url), spec = gameRoutes[key];
    let styles;
    try {
      await Promise.all([...spec.assets, spec.chunk].map(loadScript));
      if (ticket !== sequence) return;
      const {view, start} = views.get(key);
      styles = loadStyles(view.styles);
      await styles.ready;
      if (checkExpiry() || ticket !== sequence) { styles.nodes.forEach(node => node.remove()); return; }
      if (mode === "push" || mode === "replace") remember(url, mode === "replace");
      current?.dispose();
      SceneMusic.leaveScreen();
      styleNodes.forEach(node => node.remove());
      styleNodes = styles.nodes;
      for (const node of styleNodes) node.media = "all";
      base.href = url.href;
      document.title = view.title;
      document.documentElement.className = "";
      for (const attr of document.body.getAttributeNames()) document.body.removeAttribute(attr);
      for (const {name, value} of view.attributes) document.body.setAttribute(name, value);
      document.body.innerHTML = view.html;
      window.scrollTo(0, 0);
      current = lifetime(url, mode === "initial" ? null : mode === "pop" ? "back_forward" : "navigate");
      const run = start(current), players = run.next().value;
      const screen = document.getElementById("campaign-screen");
      players.boot(screen, () => { screen.remove(); run.next(); });
    } catch (error) {
      if (styles && styles.nodes !== styleNodes) styles.nodes.forEach(node => node.remove());
      if (ticket !== sequence) return;
      console.error(error);
      const notice = document.createElement("p"), retry = document.createElement("button");
      notice.setAttribute("role", "alert");
      notice.textContent = "画面を読み込めませんでした。 ";
      retry.textContent = "もう一度開く";
      retry.onclick = () => { notice.remove(); open(url, mode); };
      notice.append(retry);
      document.body.append(notice);
    }
  }
  function fragment(next, save) {
    const previous = current.location.href;
    if (save) remember(next, false);
    current.location.href = next.href;
    base.href = next.href;
    if (next.hash) document.getElementById(next.hash.slice(1))?.scrollIntoView();
    if (save) window.dispatchEvent(new HashChangeEvent("hashchange", {oldURL: previous, newURL: next.href}));
  }
  function samePage(next) {
    return current && current.location.pathname === next.pathname && current.location.search === next.search;
  }
  window.addEventListener("click", event => {
    const link = event.target.closest?.("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.shiftKey || event.metaKey ||
        event.altKey || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    const next = new URL(link.href);
    if (!route(next)) return;
    event.preventDefault();
    if (samePage(next) && (next.hash || current.location.hash)) {
      sequence++;
      if (next.hash !== current.location.hash) fragment(next, true);
    } else open(next, "push");
  });
  window.addEventListener("popstate", () => {
    if (checkExpiry()) return;
    const next = address();
    if (samePage(next) && next.hash !== current.location.hash) {
      sequence++;
      fragment(next, false);
    } else open(next, "pop");
  });
  queueMicrotask(() => open(address(), "initial"));
  return {register(key, view, start) { views.set(key, {view, start}); }};
})();
