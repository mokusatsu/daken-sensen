"use strict";

// 地図の引きは遠ざかる風、寄りは近づく風。単独出撃には低い発進音を重ねる。
function sortieSweep(context, motion, duration) {
  const rate = 24000;
  const buffer = context.createBuffer(1, Math.ceil(rate * duration), rate);
  const samples = buffer.getChannelData(0);
  const outward = motion === "out";
  let air = 0, rumble = 0, phase = 0, seed = 71;
  for (let i = 0; i < samples.length; i++) {
    const t = i / (samples.length - 1);
    const near = outward ? 1 - t : t;
    const speed = near ** 1.55;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    air += (.05 + .31 * speed) * (seed / 2147483648 - 1 - air);
    rumble += .03 * (air - rumble);
    phase += 2 * Math.PI * (80 + 135 * speed) / rate;
    const launch = motion === "solo" ? .18 * Math.sin(phase) * (1 - t) ** 3 : 0;
    const edge = Math.min(1, t / .06, (1 - t) / .12);
    samples[i] = edge * ((air - rumble) * (.28 + .72 * near) + launch);
  }
  return buffer;
}

function fieldRadio(volume, attacks, superSounds) {
  const listen = typeof screenListen === "function" ? screenListen : (target, ...args) => target.addEventListener(...args);
  let context, master, battlefield, hitLevel, collapseMix, resume;
  let generation = 0, sceneNumber = 0, warming = false;
  const buffers = typeof screenLife === "undefined" ? new Map() : screenLife.soundBuffers;
  const voices = new Set(), hitBuffers = new Map(), lastHit = new Map();
  const library = typeof fieldScenes === "undefined" ? fieldSounds : {...fieldSounds,...fieldScenes};
  const levels = {key:.38, word:.63, miss:.55, ready:.85, start:.8, deploy:.48, breach:.36, assault:.86, supply:.83,
    reinforce:.76, level:.65, victory:.86, defeat:.82, recruit:.88, joinMark:.64, evolve:.62, evolved:.78};
  const hitKey = hit => [hit.type,hit.role,hit.factor,hit.strikeIndex].join("/");
  let warmList = [];
  let resultScores = [], resultPlayback, currentResult, suspendedResult;

  function warmScores() {
    if (context && volume) for (const key of resultScores) ResultMusic.score(context, key).catch(() => {});
  }

  function soundBuffer(name, recording = library[name]) {
    if (!recording) return;
    if (!buffers.has(recording)) {
      const bytes = Uint8Array.from(atob(recording), ch => ch.charCodeAt(0));
      buffers.set(recording, context.decodeAudioData(bytes.buffer).catch(() => { buffers.delete(recording); return null; }));
    }
    return buffers.get(recording);
  }
  function hitBuffer(hit) {
    const key = hitKey(hit);
    let buffer = hitBuffers.get(key);
    if (!buffer) {
      const clip = attacks.compose(hit);
      buffer = context.createBuffer(2, clip.left.length, clip.rate);
      buffer.copyToChannel(clip.left, 0);
      buffer.copyToChannel(clip.right, 1);
      if (hitBuffers.size >= 72) hitBuffers.delete(hitBuffers.keys().next().value);
      hitBuffers.set(key, buffer);
    }
    return buffer;
  }
  function warm() {
    if (warming || !volume || !warmList.length || context?.state !== "running" || document.hidden) return;
    warming = true;
    const next = () => {
      warming = false;
      if (!volume || document.hidden || context?.state !== "running") return;
      const hit = warmList.shift();
      if (hit) hitBuffer(hit);
      warm();
    };
    if (window.requestIdleCallback) window.requestIdleCallback(next, {timeout:180});
    else setTimeout(next, 20);
  }
  function unlock(event) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !volume || document.hidden || (typeof screenLife !== "undefined" && screenLife.signal.aborted)) return;
    try {
      if (!context) {
        context = typeof screenLife === "undefined" ? new Audio({latencyHint:"interactive"}) : screenLife.audioContext();
        master = context.createGain();
        master.gain.value = volume;
        master.connect(context.destination);
        if (attacks) {
          battlefield = context.createDynamicsCompressor();
          battlefield.threshold.value = -13;
          battlefield.knee.value = 8;
          battlefield.ratio.value = 4;
          hitLevel = context.createGain();
          battlefield.connect(hitLevel).connect(master);
        }
        for (const name of Object.keys(library)) soundBuffer(name);
        if (superSounds) for (const [type, data] of Object.entries(superSounds)) {
          soundBuffer(type, data).then(buffer => { if (buffer) superBuffers.set(type, buffer); });
        }
        warmScores();
      }
      if (context.state === "running") { warm(); return; }
      if (!resume || event?.isTrusted) resume = context.resume().then(warm).catch(() => {}).finally(() => { resume = null; });
      return resume;
    } catch { /* The game also runs when the browser has no audio output. */ }
  }
  function release(voice, fade = .018) {
    voices.delete(voice);
    const now = context.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setTargetAtTime(0, now, fade / 4);
    voice.source.stop(now + fade);
  }
  function stop(group, fade) {
    if (!group) generation++;
    if (!group || group === "scene") {
      sceneNumber++;
      resultPlayback?.stop(fade);
      resultPlayback = null;
      currentResult = suspendedResult = null;
    }
    for (const voice of voices) if (!group || voice.group === group) release(voice, fade);
    if (!group || group === "hit") lastHit.clear();
  }
  function start(buffer, group, level, when, {pan = 0, rate = 1, offset = 0, priority = 0, output, cast} = {}) {
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = level;
    source.connect(gain);
    const position = pan && context.createStereoPanner ? context.createStereoPanner() : null;
    if (position) { position.pan.value = pan; gain.connect(position); }
    (position || gain).connect(output ?? (group === "hit" ? battlefield : master));
    const voice = {source, gain, group, priority, when, cast, offset};
    voices.add(voice);
    source.onended = () => {
      voices.delete(voice);
      source.disconnect(); gain.disconnect(); position?.disconnect();
    };
    source.start(when, Math.min(offset, buffer.duration));
    return gain.gain;
  }
  async function play(name) {
    if (!volume || document.hidden) return;
    const id = generation, requested = performance.now();
    await unlock();
    if (context?.state !== "running") return;
    const buffer = await soundBuffer(name);
    if (!buffer || id !== generation || !volume || document.hidden || performance.now() - requested > 200) return;
    const when = context.currentTime;
    if (hitLevel && (name === "assault" || name === "supply")) {
      hitLevel.gain.cancelScheduledValues(when);
      hitLevel.gain.setTargetAtTime(.50, when, .012);
      hitLevel.gain.setTargetAtTime(1, when + .48, .075);
    }
    start(buffer, "cue", levels[name] ?? .85, when, {rate:name === "key" ? .95 + Math.random() * .1 : 1});
  }
  async function present(name, {follow, offset = 0, score, loop = true, musicOnly = false,
    scoreFromStart = false, collapse = false} = {}) {
    stop("scene");
    stop("hit", .09);
    stop("cue", .035);
    generation++;
    if (score) currentResult = {name, score, loop, offset, scoreFromStart};
    if (!volume || document.hidden) {
      suspendedResult = currentResult;
      return;
    }
    const id = sceneNumber, requested = performance.now();
    await unlock();
    if (context?.state !== "running") return;
    const [buffer, tag, music, rumble] = await Promise.all([
      soundBuffer(name), follow && soundBuffer(follow), score && ResultMusic.score(context, score).catch(() => null),
      collapse && soundBuffer("fortCollapse"),
    ]);
    if (id !== sceneNumber || !volume || document.hidden) return;
    const when = context.currentTime;
    if (collapse) {
      const elapsed = (performance.now() - requested) / 1000;
      if (elapsed >= (rumble?.duration ?? 5)) return;
      if (!collapseMix) {
        collapseMix = context.createDynamicsCompressor();
        collapseMix.threshold.value = -4;
        collapseMix.knee.value = 2;
        collapseMix.ratio.value = 12;
        collapseMix.attack.value = .001;
        collapseMix.release.value = .055;
        collapseMix.connect(master);
      }
      const fanfareDelay = .46;
      const fanfareEnd = fanfareDelay + (buffer?.duration ?? 0);
      const followAt = fanfareEnd + .04;
      if (rumble) {
        const accentEnd = tag ? followAt + tag.duration : fanfareEnd;
        const envelope = [[0, .97], [.32, .97], [fanfareDelay, .88], [accentEnd, .88], [accentEnd + .25, .96]];
        let level = .96;
        for (let i = 1; i < envelope.length; i++) {
          const [to, endLevel] = envelope[i];
          if (elapsed >= to) continue;
          const [from, startLevel] = envelope[i - 1];
          level = startLevel + (endLevel - startLevel) * (elapsed - from) / (to - from);
          break;
        }
        const gain = start(rumble, "scene", level, when, {offset: elapsed, output: collapseMix});
        gain.setValueAtTime(level, when);
        for (const [t, value] of envelope) {
          if (t > elapsed) gain.linearRampToValueAtTime(value, when + t - elapsed);
        }
      }
      if (buffer && elapsed < fanfareEnd) {
        start(buffer, "scene", .61, when + Math.max(0, fanfareDelay - elapsed),
          {offset: Math.max(0, elapsed - fanfareDelay), output: collapseMix});
      }
      if (tag && elapsed < followAt) start(tag, "scene", levels[follow], when + followAt - elapsed, {output: collapseMix});
      return;
    }
    if (!buffer || (!score && performance.now() - requested > 500)) return;
    if (music) {
      resultPlayback = ResultMusic.start(context, master, name, buffer, music,
        {loop, scoreOnly: scoreFromStart, offset: musicOnly && !scoreFromStart ? Math.max(buffer.duration, offset) : offset,
          ended() { resultPlayback = currentResult = null; }});
    } else if (!musicOnly) start(buffer, "scene", levels[name], when, {offset});
    if (tag && !musicOnly) start(tag, "scene", levels[follow], when + buffer.duration - offset + .04);
  }
  function suspendAudio() {
    const saved = currentResult || suspendedResult;
    if (saved && resultPlayback) saved.offset = resultPlayback.position();
    stop();
    suspendedResult = saved;
  }
  function resumeAudio() {
    if (suspendedResult && volume && !document.hidden) {
      const saved = suspendedResult;
      present(saved.name, {...saved, musicOnly: true});
    }
  }
  const superBuffers = new Map();
  function syncSupers(casts, time, rate) {
    if (!battlefield || !volume || document.hidden || context.state !== "running") return;
    if (!casts.length) { stop("super"); return; }
    const now = context.currentTime;
    const pending = new Set(casts);
    for (const voice of voices) {
      if (!voice.cast) continue;
      const {cast, source, offset, when} = voice;
      const position = offset + (now - when) * rate;
      if (!pending.has(cast) || source.buffer !== superBuffers.get(cast.move.type) ||
          source.playbackRate.value !== rate || Math.abs(position - (time - cast.start)) > .12) {
        release(voice);
      } else pending.delete(cast);
    }
    // タメから余韻までを一つの音源で再生し、再開時は戦闘時刻に合わせる。
    for (const cast of pending) {
      const buffer = superBuffers.get(cast.move.type), offset = Math.max(0, time - cast.start);
      if (buffer && offset < buffer.duration) {
        start(buffer, "super", .82, now, {cast, rate, offset, output: battlefield});
      }
    }
  }
  function playHits(hits, speed = 1) {
    if (!battlefield || !volume || document.hidden || context.state !== "running") return;
    // 専用音源を読み込めなかったときだけ、各段の通常攻撃音で補う。
    hits = hits.filter(hit => !hit.superSound || !superBuffers.has(hit.type));
    if (!hits.length) return;
    const priority = h => h.superSound ? 7 : (h.factor >= 2 ? 3 : 0) + (h.strikeIndex || h.role === "h" ? 2 : 0) + (h.team === 1 ? 1 : 0);
    hits.sort((a,b) => priority(b) - priority(a) || a.time - b.time);
    const now = context.currentTime;
    let started = 0;
    for (const hit of hits) {
      if (started >= 3 && !hit.superSound) break;
      const key = hit.team + "/" + hitKey(hit);
      if (!hit.superSound && now - (lastHit.get(key) ?? -Infinity) < .085) continue;
      const sounding = [...voices].filter(v => v.group === "hit");
      if (sounding.length >= 5) {
        const oldest = sounding.reduce((a,b) => a.priority < b.priority || (a.priority === b.priority && a.when <= b.when) ? a : b);
        if (!hit.superSound && now - oldest.when < .12 && oldest.priority >= priority(hit)) continue;
        release(oldest);
      }
      lastHit.set(key, now);
      // 高速再生で同一フレームに入った連撃は、命中時刻の差を保って鳴らす。
      const delay = hit.superSound ? (hit.time - hits[0].time) / speed : 0;
      start(hitBuffer(hit), "hit", hit.team === 1 ? .46 : .32, now + delay, {pan:hit.pan, priority:priority(hit)});
      started++;
    }
  }
  for (const event of ["pointerdown","keydown","click"]) listen(document, event, unlock, {capture:true,passive:true});
  listen(document, "visibilitychange", () => { if (document.hidden) suspendAudio(); else resumeAudio(); });
  listen(window, "pagehide", () => stop());
  if (typeof screenLife !== "undefined") screenLife.signal.addEventListener("abort", () => {
    stop();
    master?.disconnect();
    warmList = [];
  }, {once: true});
  return {
    play, present, playHits, syncSupers, stop, unlock,
    mapSweep(motion, duration, elapsed) {
      if (!volume || document.hidden || context?.state !== "running") return false;
      const buffer = sortieSweep(context, motion, duration / 1000);
      start(buffer, "cue", .68, context.currentTime, {offset: elapsed / 1000});
      return true;
    },
    prepare(hits, scores = []) {
      resultScores = scores;
      warmScores();
      warmList = [...new Map(hits.map(hit => [hitKey(hit), hit])).values()].filter(hit => !hitBuffers.has(hitKey(hit)));
      if (context || navigator.userActivation?.hasBeenActive) unlock();
    },
    setVolume(next) {
      volume = next;
      if (typeof SceneMusic !== "undefined") SceneMusic.setVolume(next);
      if (master) master.gain.setTargetAtTime(next, context.currentTime, .004);
      if (next) { unlock(); resumeAudio(); }
      else suspendAudio();
    },
  };
}
