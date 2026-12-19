"use strict";

const BgmAudio = (() => {
  const folder = new URL("media/bgm/yue2/", document.currentScript.src);
  const caches = new WeakMap(), loops = new WeakMap();
  const rate = 48000;
  const shortKey = "typing-war.short-bgm";
  let useShort = true;
  try { useShort = localStorage.getItem(shortKey) !== "original"; } catch {}
  function setShort(value) {
    useShort = value;
    try { localStorage.setItem(shortKey, value ? "yue2" : "original"); } catch {}
  }
  function selected(id) {
    const pick = gameBgmPicks[id];
    return pick && (pick.choice || useShort) ? pick : null;
  }

  function transition(method, start) {
    if (method !== "musloop") return {};
    return start ? {crossfadeSamples:Math.min(start,3840)} : {fadeInSamples:240,fadeOutSamples:480};
  }

  // 試聴室と本編で同じ継ぎ目を作る。戻り先の直前を重ね、最初の一音と拍の長さを保つ。
  function cut(context, master, method, [start,end]) {
    const frames = n => Math.round(n * master.sampleRate / rate);
    const left = frames(start), right = frames(end);
    if (left < 0 || left >= right || right > master.length) throw new RangeError("ループ範囲が音源の長さを超えています");
    const out = context.createBuffer(master.numberOfChannels, right, master.sampleRate);
    const blend = transition(method, start);
    const count = frames(blend.crossfadeSamples || 0);
    const fadeIn = frames(blend.fadeInSamples || 0), fadeOut = frames(blend.fadeOutSamples || 0);
    for (let c=0; c<out.numberOfChannels; c++) {
      const y = out.getChannelData(c), x = master.getChannelData(c);
      y.set(x.subarray(0, right));
      for (let i=0; i<count; i++) {
        const a = Math.PI/2*i/(count-1);
        y[right-count+i] = Math.cos(a)*y[right-count+i] + Math.sin(a)*x[left-count+i];
      }
      for (let i=0; i<fadeOut; i++) y[right-1-i] *= i/fadeOut;
      for (let i=0; i<fadeIn; i++) y[i] *= i/fadeIn;
    }
    loops.set(out, {start:left/master.sampleRate, end:out.duration});
    return out;
  }

  // file:// でも再生できるよう、曲ごとに MP3 を埋め込んだスクリプトを読み込む。
  function read(id, version) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = new URL(id + ".js?v=" + version, folder);
      script.onload = () => { script.remove(); resolve(script.audioData); };
      script.onerror = () => { script.remove(); reject(new Error(id + " の音源を読み込めません")); };
      document.head.append(script);
    });
  }
  async function decode(context, id) {
    const {version, choice, start, end} = gameBgmPicks[id];
    const data = atob(await read(id, version));
    const bytes = new Uint8Array(data.length);
    for (let i=0; i<data.length; i++) bytes[i] = data.charCodeAt(i);
    const master = await context.decodeAudioData(bytes.buffer);
    return choice ? cut(context, master, choice.startsWith("C") ? "musloop" : "pml", [start,end]) : master;
  }
  function load(context, id) {
    if (!caches.has(context)) caches.set(context, new Map());
    const cache = caches.get(context);
    const pending = cache.get(id) || decode(context, id).catch(error => {
      if (cache.get(id) === pending) cache.delete(id);
      throw error;
    });
    cache.delete(id);
    cache.set(id, pending);
    if (cache.size > 4) cache.delete(cache.keys().next().value);
    return pending;
  }
  function configure(source) {
    const loop = loops.get(source.buffer);
    if (loop) {
      source.loopStart = loop.start;
      source.loopEnd = loop.end;
    }
  }
  function position(buffer, elapsed) {
    const {start=0, end=buffer.duration} = loops.get(buffer) || {};
    return elapsed < end ? elapsed : start + (elapsed-end) % (end-start);
  }
  return {transition, cut, load, configure, position, selected, setShort, get useShort() { return useShort; }};
})();
