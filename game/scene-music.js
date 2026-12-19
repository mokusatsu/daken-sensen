"use strict";

const SceneMusic = (() => {
  const folder = new URL("media/bgm/", document.currentScript.src);
  const audio = new Audio();
  const once = new Set(["chiba-stone", "countdown", "recruit", "evolution"]);
  const dialogs = [];
  let enabled = false, pageAway = false, volume = .6;
  let background = null, pause = null, current = null, pending = null;

  function track(id, country = "japan", clock = null) {
    const musicId = id === "chiba" ? "japan" : id === "africa" ? "asia" : id;
    const musicCountry = country === "africa" ? "asia" : country;
    const pick = bgmPlan[musicId];
    const regional = typeof pick === "object";
    const name = musicId + (regional && musicCountry !== "japan" && pick[musicCountry] ? "-" + musicCountry : "");
    const letter = regional ? (pick[musicCountry] ?? pick.japan) : pick;
    return {id, country, url: new URL(name + ".mp3?v=" + letter, folder).href,
      loop: !once.has(id), position: 0, ended: false, clock};
  }
  function top() {
    return dialogs.at(-1)?.track ?? pause ?? background;
  }
  function readDialogs(records) {
    for (const {target} of records) {
      if (!target.matches("dialog[data-bgm]")) continue;
      const index = dialogs.findIndex(item => item.dialog === target);
      if (index >= 0) dialogs.splice(index, 1);
      if (target.open) {
        const underlying = top(), id = target.dataset.bgm;
        const openedAt = performance.now();
        const clock = once.has(id) ? () => (performance.now() - openedAt) / 1000 : null;
        dialogs.push({dialog: target, track: underlying?.id === id ? underlying : track(id, "japan", clock)});
      }
    }
  }
  function canPlay() {
    return enabled && current && !current.ended && volume > 0 && !document.hidden && !pageAway;
  }
  function seek(seconds) {
    if (audio.readyState >= 1 && current?.url === audio.currentSrc && Number.isFinite(audio.duration)) {
      if (current.clock && seconds >= audio.duration) {
        current.ended = true;
        audio.pause();
      } else audio.currentTime = Math.min(seconds, audio.duration);
    }
  }
  function play() {
    if (!canPlay() || !audio.paused || pending) return;
    if (current.clock) seek(current.clock());
    if (current.ended) return;
    const attempt = audio.play();
    pending = attempt;
    // 自動再生が制限される場合は、次のキー入力またはクリックで再開する。
    attempt.catch(() => {}).finally(() => { if (pending === attempt) pending = null; });
  }
  function sync(records = []) {
    readDialogs(records);
    readDialogs(observer.takeRecords());
    const next = enabled ? top() : null;
    if (next !== current) {
      if (current && audio.currentSrc === current.url && audio.readyState >= 1) current.position = audio.currentTime;
      audio.pause();
      pending = null;
      current = next;
      if (current) {
        audio.loop = current.loop;
        audio.src = current.url;
      } else {
        audio.removeAttribute("src");
        audio.load();
      }
    }
    if (canPlay()) play();
    else audio.pause();
  }
  const observer = new MutationObserver(sync);
  observer.observe(document.body, {subtree: true, attributes: true, attributeFilter: ["open"]});
  audio.addEventListener("loadedmetadata", () => {
    if (current) seek(current.clock ? current.clock() : current.position);
  });
  audio.addEventListener("ended", () => { if (current && audio.ended) current.ended = true; });
  for (const event of ["pointerdown", "keydown", "click"]) {
    document.addEventListener(event, play, {capture: true, passive: true});
  }
  document.addEventListener("visibilitychange", () => sync());
  window.addEventListener("pagehide", () => { pageAway = true; sync(); });
  window.addEventListener("pageshow", () => { pageAway = false; sync(); });

  function setVolume(value) {
    volume = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : .6;
    audio.volume = .55 * volume;
    sync();
  }
  function setScene(id, country = "japan", paused = false, clock = null) {
    if (!enabled) return;
    if ((background?.id ?? null) === id && (!id || background.country === country) && Boolean(pause) === paused) return;
    if (!id) background = null;
    else if (background?.id !== id || background.country !== country) background = track(id, country, clock);
    pause = paused && id ? (pause ?? track("pause")) : null;
    sync();
  }
  function leaveScreen() {
    observer.takeRecords();
    dialogs.length = 0;
    background = pause = null;
    sync();
  }
  return {leaveScreen, enable(value) { enabled = true; setVolume(value); }, setVolume, setScene};
})();
