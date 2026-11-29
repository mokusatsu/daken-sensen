"use strict";

window.AttackAudio = (() => {
  let ctx, master, active;
  let level = .72;
  const decoded = new Map();
  function setVolume(percent) {
    level = percent / 100;
    if (!master) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    if (level === 0) {
      if (active) {
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(0, now+.005);
      } else master.gain.setValueAtTime(0, now);
    } else master.gain.setTargetAtTime(level, now, .009);
  }
  async function ready() {
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw new Error("このブラウザーでは音声を再生できません。");
      ctx = new Audio({latencyHint:"interactive"});
      master = ctx.createGain();
      master.gain.value = level;
      master.connect(ctx.destination);
    }
    if (ctx.state !== "running") await ctx.resume();
    if (ctx.state !== "running") throw new Error("音声を開始できませんでした。もう一度試聴してください。");
  }
  function stop() {
    if (!active) return;
    const {source, volume} = active;
    active = null;
    volume.gain.setTargetAtTime(0, ctx.currentTime, .004);
    source.stop(ctx.currentTime + .022);
  }
  function decode(key,readAudio) {
    if (!decoded.has(key)) {
      const pending=readAudio().then(encoded=>{
        const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
        return ctx.decodeAudioData(bytes.buffer);
      }).then(buffer=>({
        buffer, left:buffer.getChannelData(0), right:buffer.getChannelData(buffer.numberOfChannels-1),
        rate:buffer.sampleRate,duration:buffer.duration,hits:[],
      })).catch(error=>{decoded.delete(key); throw error;});
      decoded.set(key,pending);
    }
    return decoded.get(key);
  }
  function play(clip, finished) {
    stop();
    const buffer = clip.buffer || ctx.createBuffer(2, clip.left.length, clip.rate);
    if (!clip.buffer) {
      buffer.copyToChannel(clip.left, 0);
      buffer.copyToChannel(clip.right, 1);
    }
    const source = ctx.createBufferSource();
    const volume = ctx.createGain();
    source.buffer = buffer;
    source.connect(volume).connect(master);
    source.onended = () => {
      source.disconnect();
      volume.disconnect();
      if (active?.source === source) { active = null; finished(); }
    };
    const start = ctx.currentTime;
    active = {source, volume};
    source.start(start);
    return () => Math.min(clip.duration, Math.max(0, ctx.currentTime - start));
  }
  return {...BattleAttacks, ready, decode, play, stop, setVolume};
})();
