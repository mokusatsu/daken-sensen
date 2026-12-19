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

  function checkExpiry(leaving = false) {
    if (expired) return true;
    if (Date.now() < expiresAt || (!leaving && current?.battleActive)) return false;
    expired = true;
    sequence++;
    current?.dispose();
    if (typeof SceneMusic !== "undefined") SceneMusic.leaveScreen();
    context?.suspend().catch(() => {});
    const dialog = document.createElement("dialog");
    dialog.id = "reload-dialog";
    dialog.setAttribute("aria-labelledby", "reload-title");
    dialog.setAttribute("aria-describedby", "reload-message");
    dialog.innerHTML = `<style>
      #reload-dialog { box-sizing:border-box; width:min(420px,calc(100vw - 28px)); padding:24px;
        margin:auto; border:1px solid #556772; border-radius:13px; background:#202d37; color:#f5f2e7;
        font:16px/1.65 var(--ui-font,system-ui); box-shadow:0 18px 60px #060c1280; text-align:left }
      #reload-dialog::backdrop { background:#07121bd6 }
      #reload-dialog h2 { margin:0; font-size:21px; color:inherit }
      #reload-dialog p { margin:10px 0 20px; font-size:15px; color:#c1cfd7 }
      #reload-dialog button { display:block; width:100%; padding:10px; border:0; border-radius:8px;
        font:inherit; font-weight:700; color:#141c24; background:#ff985d; cursor:pointer }
      #reload-dialog button:hover { background:#ffb083 }
    </style>
    <h2 id="reload-title">再読み込みが必要です</h2>
    <p id="reload-message">ページを開いてから6時間が経過しました。プレイを続けるには、再読み込みしてください。</p>
    <button type="button" autofocus>再読み込み</button>`;
    dialog.addEventListener("cancel", event => event.preventDefault());
    dialog.querySelector("button").onclick = () => location.reload();
    document.body.append(dialog);
    dialog.showModal();
    return true;
  }
  function scheduleExpiry() {
    const remaining = expiresAt - Date.now();
    if (remaining > 0) setTimeout(scheduleExpiry, Math.ceil(remaining));
    else checkExpiry();
  }
  scheduleExpiry();
  for (const event of ["pageshow", "focus", "visibilitychange", "pointerdown", "keydown", "click"]) {
    window.addEventListener(event, () => checkExpiry(), true);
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
      battleActive: false,
      setBattleActive(active) {
        if (signal.aborted) return false;
        this.battleActive = active;
        return !checkExpiry();
      },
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
    if (checkExpiry(true)) return;
    const ticket = ++sequence, key = route(url), spec = gameRoutes[key];
    let styles;
    try {
      await Promise.all([...spec.assets, spec.chunk].map(loadScript));
      if (ticket !== sequence) return;
      const {view, start} = views.get(key);
      styles = loadStyles(view.styles);
      await styles.ready;
      if (ticket !== sequence || checkExpiry(true)) { styles.nodes.forEach(node => node.remove()); return; }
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
  return {audioContext, register(key, view, start) { views.set(key, {view, start}); }};
})();
