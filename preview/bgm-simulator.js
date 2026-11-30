"use strict";

const byId = id => document.getElementById(id);
const audio = byId("audio");
const seek = byId("seek");
const volume = byId("volume");
const loop = byId("loop");
const wave = byId("wave");
const letters = ["A", "B", "C"];
const groups = [...new Set(bgmCatalog.map(entry => entry.group))];
const initial = new URLSearchParams(location.search);
const frontNames = {japan: "日本", usa: "アメリカ", eu: "ヨーロッパ", asia: "アジア"};
let front = Object.hasOwn(frontNames, initial.get("front")) ? initial.get("front") : "japan";
let scene = bgmCatalog.find(entry => entry.id === initial.get("scene")) || bgmCatalog.find(entry => entry.id === "hq");
const mapFronts = {japan: "japan", america: "usa", eu: "eu", asia: "asia"};
front = mapFronts[scene.id] ?? front;
let pattern = defaultPattern();
let wantsPlay = false;
let request = 0;
let pendingSeek = null;
let message = "";
let resultContext, resultGain, resultRun, resultData, resultTimer;
let resultTime = 0, resultFinished = false;

function regional(entry) {
  return bgmPlan[entry.id] != null && typeof bgmPlan[entry.id] === "object";
}
function picked(entry = scene) { return regional(entry) ? bgmPlan[entry.id][front] : bgmPlan[entry.id]; }
function edition(entry = scene) { return entry[front] ?? entry; }
function cover(entry) {
  if (front === "usa" && entry.id === "countdown") return "maine-coast.webp";
  if (front === "usa" && entry.id === "battle") return "scenery/usa/48.webp";
  return edition(entry).cover;
}
function defaultPattern() { return Math.max(0, letters.indexOf(picked())); }
function track() { return edition().tracks[pattern]; }
function isResult() { return scene.id === "victory" || scene.id === "defeat"; }
function position() { return isResult() ? (resultRun?.position() ?? resultTime) : audio.currentTime; }

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function time(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}

function duration() {
  if (isResult()) return resultData?.seconds ?? track().seconds;
  return Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : track().seconds;
}

function paintTimeline() {
  const length = duration();
  const elapsed = Math.min(pendingSeek ?? position(), length);
  const ratio = elapsed / length;
  seek.max = length;
  seek.value = elapsed;
  seek.setAttribute("aria-valuetext", time(elapsed) + " / " + time(length));
  byId("elapsed").textContent = time(elapsed);
  byId("duration").textContent = time(length);
  byId("stop").disabled = !wantsPlay && elapsed === 0;

  const {width, height} = wave.getBoundingClientRect();
  if (!width || !height) return;
  const density = Math.min(window.devicePixelRatio || 1, 2);
  const pixels = Math.round(width * density), rows = Math.round(height * density);
  if (wave.width !== pixels || wave.height !== rows) {
    wave.width = pixels;
    wave.height = rows;
  }
  const ctx = wave.getContext("2d");
  ctx.setTransform(density, 0, 0, density, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const peaks = resultData?.wave || track().wave;
  const step = width / peaks.length;
  const head = Math.min(width - 2, width * ratio);
  for (let i = 0; i < peaks.length; i++) {
    const size = Math.max(2, (height - 7) * peaks[i] / 100);
    ctx.fillStyle = i * step < head ? "#ffab78" : "#718c97";
    ctx.fillRect(i * step, (height - size) / 2, Math.max(1, step * .63), size);
  }
  ctx.fillStyle = "#ffe3c7";
  ctx.fillRect(head, 1, 2, height - 2);
}

function showState() {
  document.body.classList.toggle("is-playing", wantsPlay);
  byId("play-label").textContent = wantsPlay ? "一時停止" : "再生";
  const ended = isResult() ? resultFinished : audio.ended;
  const status = message || (wantsPlay ? "再生中" : ended ? "再生終了" : position() ? "一時停止" : "停止中");
  if (byId("status").textContent !== status) byId("status").textContent = status;
  paintTimeline();
}

function resultWave(effect, music, musicAt) {
  const length = musicAt + music.duration, cross = effect.duration - musicAt;
  const cue = effect.getChannelData(0), bgm = music.getChannelData(0);
  const peaks = Array.from({length:112}, (_, i) => {
    let sum = 0;
    for (let j = 0; j < 128; j++) {
      const t = (i + j / 128) * length / 112;
      const blend = Math.max(0, Math.min(1, (t - musicAt) / cross));
      const sample = (cue[Math.floor(t * effect.sampleRate)] || 0) * (1 - blend) +
        (bgm[Math.floor((t - musicAt) * music.sampleRate)] || 0) * blend * .78;
      sum += sample * sample;
    }
    return Math.sqrt(sum / 128);
  });
  const peak = Math.max(...peaks);
  return peaks.map(value => Math.round(value / peak * 100));
}

async function playResult(ticket) {
  if (!resultContext) {
    resultContext = new (window.AudioContext || window.webkitAudioContext)();
    resultGain = resultContext.createGain();
    resultGain.connect(resultContext.destination);
  }
  resultGain.gain.value = Number(volume.value) / 100;
  const name = scene.id, key = track().file.replace(/\.mp3$/, "");
  const [effect, music] = await Promise.all([ResultMusic.cue(resultContext, name),
    ResultMusic.score(resultContext, key, letters[pattern] !== picked()), resultContext.resume()]);
  if (ticket !== request) return;
  const musicAt = effect.duration - Math.min(effect.duration, ResultMusic.overlap[name]);
  resultData ??= {seconds: musicAt + music.duration, wave: resultWave(effect, music, musicAt)};
  if (resultFinished || resultTime >= resultData.seconds) resultTime = 0;
  resultFinished = false;
  resultRun = ResultMusic.start(resultContext, resultGain, name, effect, music, {
    offset: resultTime, loop: loop.checked,
    ended() {
      if (ticket !== request) return;
      resultTime = resultData.seconds;
      resultFinished = true;
      resultRun = null;
      wantsPlay = false;
      clearInterval(resultTimer);
      showState();
    },
  });
  resultTimer = setInterval(paintTimeline, 90);
  message = "";
  showState();
}

async function play() {
  if (isResult() && wantsPlay) return;
  const ticket = ++request;
  wantsPlay = true;
  message = isResult() && !resultData ? "音源を読み込み中" : "";
  showState();
  try {
    if (isResult()) await playResult(ticket);
    else {
      if (audio.error) audio.load();
      await audio.play();
    }
  } catch (error) {
    if (ticket !== request) return;
    wantsPlay = false;
    message = error.name === "NotAllowedError" ? "再生ボタンを押してください" : "曲を再生できませんでした";
    showState();
  }
}

function pause(rewind = false) {
  request++;
  wantsPlay = false;
  message = "";
  clearInterval(resultTimer);
  if (resultRun) { resultTime = resultRun.position(); resultRun.stop(); resultRun = null; }
  audio.pause();
  if (rewind) {
    resultTime = 0;
    resultFinished = false;
    pendingSeek = null;
    audio.currentTime = 0;
  }
  showState();
}

function loadTrack(start) {
  pause(true);
  resultData = null;
  const active = edition(), song = track();
  const url = "media/bgm/" + song.file + (scene.id === "hq" || scene.id === "formation" ? "?v=2" : "");
  if (isResult()) { audio.removeAttribute("src"); audio.load(); }
  else audio.src = url;
  audio.loop = loop.checked;
  byId("cover").src = "../game/media/" + cover(scene);
  byId("scene-name").textContent = (regional(scene) ? (frontNames[front] + "戦線") + " ／ " : "") + scene.name;
  byId("pattern-name").textContent = "パターン " + letters[pattern] + (isResult() ? "　SE → BGM" : "");
  byId("track-title").textContent = song.title;
  byId("setting").textContent = active.setting;
  byId("file-label").textContent = isResult() ? "BGM単体のMP3" : "MP3を開く";
  byId("audio-file").href = url;
  for (const [i, button] of [...byId("patterns").children].entries()) {
    button.setAttribute("aria-pressed", String(i === pattern));
  }
  showState();
  if (start) play();
}

function audition(index) {
  if (pattern === index) { play(); return; }
  pattern = index;
  loadTrack(true);
}

function showPatterns() {
  const choice = picked();
  byId("decision").textContent = choice ? "採用 " + choice : "選定中";
  const buttons = edition().tracks.map((track, i) => {
    const button = element("button", "pattern");
    button.type = "button";
    button.setAttribute("aria-keyshortcuts", letters[i]);
    button.setAttribute("aria-label", (choice === letters[i] ? "採用 " : "") + "パターン" + letters[i] + "「" + track.title + "」を再生");
    const meta = element("span", "take-meta");
    meta.append(element("kbd", "take-letter", letters[i]), element("span", "", track.bpm + " BPM"),
      element("span", "", track.meter));
    if (choice === letters[i]) meta.append(element("span", "pick-tag", "採用"));
    button.append(meta, element("strong", "", track.title), element("span", "instruments", track.voices.join("・")));
    button.addEventListener("click", () => audition(i));
    return button;
  });
  byId("patterns").replaceChildren(...buttons);
}

function markScenes() {
  for (const button of byId("scenes").children) {
    button.setAttribute("aria-pressed", String(button.dataset.scene === scene.id));
  }
}

function showGroup(group) {
  byId("fronts").hidden = group !== "戦闘";
  for (const button of byId("fronts").children) button.setAttribute("aria-pressed", String(button.dataset.front === front));
  for (const button of byId("groups").children) {
    button.setAttribute("aria-pressed", String(button.textContent === group));
  }
  const buttons = bgmCatalog.filter(entry => entry.group === group).map(entry => {
    const button = element("button", "scene");
    button.type = "button";
    button.dataset.scene = entry.id;
    const image = element("img", "");
    image.src = "../game/media/" + cover(entry);
    image.alt = "";
    button.append(image, element("span", "", entry.name));
    button.addEventListener("click", () => {
      if (scene === entry && letters[pattern] === picked()) return;
      const resume = wantsPlay;
      scene = entry;
      front = mapFronts[scene.id] ?? front;
      pattern = defaultPattern();
      loop.checked = scene.loop;
      markScenes();
      showPatterns();
      loadTrack(resume);
    });
    return button;
  });
  byId("scenes").replaceChildren(...buttons);
  markScenes();
}

byId("groups").replaceChildren(...groups.map(group => {
  const button = element("button", "", group);
  button.type = "button";
  button.addEventListener("click", () => showGroup(group));
  return button;
}));
for (const button of byId("fronts").children) button.addEventListener("click", () => {
  if (front === button.dataset.front) return;
  front = button.dataset.front;
  showGroup("戦闘");
  if (regional(scene)) {
    pattern = defaultPattern();
    showPatterns();
    loadTrack(wantsPlay);
  }
});
byId("catalog-size").textContent = bgmCatalog.length + " シーン　/　" +
  bgmCatalog.reduce((total, entry) => total + entry.tracks.length + Object.keys(frontNames).reduce((n, key) => n + (entry[key]?.tracks.length ?? 0), 0), 0) + " 曲";
byId("play").addEventListener("click", () => wantsPlay ? pause() : play());
byId("stop").addEventListener("click", () => pause(true));
byId("audio-file").addEventListener("click", () => pause());
loop.addEventListener("change", () => { audio.loop = loop.checked; resultRun?.setLoop(loop.checked); });
volume.addEventListener("input", () => {
  audio.volume = Number(volume.value) / 100;
  if (resultGain) resultGain.gain.setTargetAtTime(Number(volume.value) / 100, resultContext.currentTime, .01);
  byId("volume-label").textContent = volume.value + "%";
});
audio.volume = Number(volume.value) / 100;
if (Math.abs(audio.volume - Number(volume.value) / 100) > .01) {
  byId("volume-control").hidden = true;
  byId("device-volume").hidden = false;
}
seek.addEventListener("input", () => {
  const target = Number(seek.value);
  if (isResult()) {
    const resume = wantsPlay;
    pause();
    resultTime = target;
    resultFinished = false;
    if (resume) play();
    else showState();
  } else if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) audio.currentTime = target;
  else pendingSeek = target;
  paintTimeline();
});
audio.addEventListener("loadedmetadata", () => {
  if (pendingSeek !== null) audio.currentTime = Math.min(pendingSeek, duration());
  pendingSeek = null;
  paintTimeline();
});
audio.addEventListener("timeupdate", paintTimeline);
audio.addEventListener("playing", () => { if (!isResult()) { message = ""; showState(); } });
audio.addEventListener("pause", () => {
  if (!isResult() && audio.paused && !audio.ended) { wantsPlay = false; showState(); }
});
audio.addEventListener("ended", () => {
  if (!isResult() && audio.ended) { wantsPlay = false; message = ""; showState(); }
});
audio.addEventListener("error", () => {
  if (!isResult() && audio.error) { wantsPlay = false; message = "音源を読み込めませんでした"; showState(); }
});
document.addEventListener("keydown", event => {
  if (event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
  const index = letters.indexOf(event.key.toUpperCase());
  if (index >= 0) {
    event.preventDefault();
    audition(index);
  }
});
window.addEventListener("pagehide", () => pause());
new ResizeObserver(paintTimeline).observe(wave);
loop.checked = scene.loop;
showGroup(scene.group);
showPatterns();
loadTrack(false);
