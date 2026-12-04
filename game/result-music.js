"use strict";

const ResultMusic = (() => {
  const base = new URL(".", document.currentScript.src);
  const scripts = new Map(), recordings = new Map(), contexts = new WeakMap();
  const overlap = {victory: .8, defeat: 1};

  function script(path) {
    if (!scripts.has(path)) scripts.set(path, new Promise((resolve, reject) => {
      const tag = document.createElement("script");
      tag.src = new URL(path, base);
      tag.onload = () => { tag.remove(); resolve(); };
      tag.onerror = () => { tag.remove(); scripts.delete(path); reject(new Error("音源を読み込めませんでした")); };
      document.head.append(tag);
    }));
    return scripts.get(path);
  }

  function decode(context, key, read) {
    if (!contexts.has(context)) contexts.set(context, new Map());
    const cache = contexts.get(context);
    if (!cache.has(key)) cache.set(key, read().then(data => {
      const bytes = Uint8Array.from(atob(data), ch => ch.charCodeAt(0));
      return context.decodeAudioData(bytes.buffer);
    }).catch(error => { cache.delete(key); throw error; }));
    return cache.get(key);
  }
  function score(context, key, alternate = false) {
    return decode(context, key, async () => {
      const folder = alternate ? "../preview/media/bgm/alternates/" : "media/bgm/";
      await script(folder + key + ".js");
      return recordings.get(key);
    });
  }
  function cue(context, name) {
    return decode(context, name, async () => {
      if (typeof fieldScenes === "undefined") await script("media/sfx/scenes.js");
      return fieldScenes[name];
    });
  }

  // SEはその場で1回鳴らす。続くBGMは独立した音源なので、2周目は曲の頭へ直接戻る。
  function start(context, destination, name, effect, music, options = {}) {
    const fade = options.scoreOnly ? .018 : Math.min(overlap[name], effect.duration);
    const musicAt = options.scoreOnly ? 0 : effect.duration - fade;
    const offset = options.offset || 0;
    const when = context.currentTime + .006;
    const origin = when - offset;
    const bus = context.createGain();
    bus.connect(destination);
    const voices = new Set();
    let active = true, incoming;

    function voice(buffer) {
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = buffer;
      source.connect(gain).connect(bus);
      voices.add(source);
      source.onended = () => {
        voices.delete(source);
        source.disconnect();
        gain.disconnect();
        if (!active && !voices.size) bus.disconnect();
        if (active && source === incoming) {
          active = false;
          bus.disconnect();
          options.ended?.();
        }
      };
      return {source, gain: gain.gain};
    }

    const effectLevel = name === "victory" ? .86 : .82;
    let outgoing;
    if (!options.scoreOnly && offset < effect.duration) {
      outgoing = voice(effect);
      outgoing.gain.value = effectLevel * Math.min(1, (effect.duration - offset) / fade);
      outgoing.source.start(when, offset);
    }
    const onset = Math.max(origin + musicAt, when);
    const endFade = origin + musicAt + fade;
    const phase = Math.max(0, offset - musicAt);
    const progress = Math.min(1, phase / fade);
    if (outgoing) {
      outgoing.gain.setValueAtTime(effectLevel * (1 - progress), onset);
      outgoing.gain.linearRampToValueAtTime(0, endFade);
    }
    const track = voice(music);
    incoming = track.source;
    incoming.loop = options.loop ?? true;
    track.gain.setValueAtTime(.78 * progress, onset);
    if (progress < 1) track.gain.linearRampToValueAtTime(.78, endFade);
    incoming.start(onset, phase % music.duration);

    function stop(seconds = .018) {
      if (!active) return;
      active = false;
      const now = context.currentTime;
      bus.gain.setTargetAtTime(0, now, Math.max(.001, seconds / 4));
      for (const source of voices) source.stop(now + seconds);
      if (!voices.size) bus.disconnect();
    }
    return {
      stop, musicAt,
      setLoop(value) { incoming.loop = value; },
      position() {
        const elapsed = Math.max(offset, context.currentTime - origin);
        return elapsed >= musicAt + music.duration
          ? musicAt + (elapsed - musicAt) % music.duration : elapsed;
      },
    };
  }
  return {start, score, cue, overlap, register(key, data) { recordings.set(key, data); }};
})();
