"use strict";

// Base colors follow the Pokémon.com Pokédex type labels.
const PreviousHitSparks = (() => {
  // Theme color, highlight, caption, particle outline, vertical drift, spin.
  const types = {
    N: ["#a4acaf", "#eef2f3", "小さな衝撃片", "M-3-2H3V2H-3Z", 0, 2],
    G: ["#9bcc50", "#dcf39e", "舞い上がる葉", "M-5 0Q-1-6 5-1Q2 5-5 0Z M-4 0L2-1", -12, 5],
    F: ["#fd7d24", "#ffcf69", "透ける炎の外殻と火の粉", "M0-7Q0-3 4 0Q5 5 0 5Q-5 4-3 0L-1 1Z", -22, .6],
    W: ["#4592c4", "#a5dfff", "弧を描く水滴", "M0-6Q6 0 4 3Q0 7-4 3Q-6 0 0-6Z", 14, 0],
    E: ["#eed535", "#fff8a4", "ジグザグに走る稲妻", "M2-6L-4 1H0L-2 6L5-2H1Z", 0, 0],
    B: ["#729f3f", "#d5e890", "羽ばたく薄羽", "M0 2Q-7 1-5-4Q-2-5 0 0Q2-5 5-4Q7 1 0 2Z", -10, 7],
    V: ["#3dc7ef", "#bdb9b8", "流れる風の筋", "M-8 2Q-4-4 2-3Q7-3 8-5Q6 0 1 0Q-4-1-8 2Z", -7, 0],
    R: ["#a38c21", "#e4cb77", "転がる岩の破片", "M-5-2L0-5L4-3L5 2L1 5L-4 3Z M-5-2L0 0L4-3 M0 0L1 5", 18, 5],
    P: ["#b97fc9", "#ebbbea", "膨らむ毒の泡", "M4 0A4 4 0 1 0-4 0A4 4 0 1 0 4 0Z M2-1A2 2 0 0 0 0-3", -8, 1],
    D: ["#ab9842", "#f7de3f", "低く広がる砂ぼこり", "M-6 1Q-7-2-3-2Q-2-6 2-3Q6-4 6 0Q5 3-1 3Q-6 4-6 1Z", 5, 1],
    I: ["#51c4e7", "#d5f8ff", "きらめく氷晶", "M0-7L4-1L2 4L0 6L-4 0Z M0-7L0 6 M-4 0L4-1", 2, 3],
    K: ["#d56723", "#ffc397", "鋭く飛ぶ打撃線", "M-8-2L4-3L8 0L4 3L-8 1Z", 1, 0],
    S: ["#f366b9", "#ffc5ef", "回転する念動の渦", "M-5 2Q-7-5 0-5Q6-5 5 1Q4 5 0 4Q-4 3-2-1Q0-3 2 0", -3, 8],
    H: ["#7b62a3", "#c0a7ea", "ゆらめく鬼火", "M-4 1Q-5-4 0-4Q5-4 4 0Q4 4-3 7Q-1 4-4 1Z", -17, 2],
    L: ["#53a4cf", "#f16e57", "弧を描く竜のうろこ", "M-5-3L0-6L5-3L4 2L0 6L-4 2Z M-3-1L0 2L3-1", -6, 5],
    A: ["#707070", "#c2b7ce", "引き裂く影の爪痕", "M-4 6L-2-5L1-7L0 1Z M0 6L2-3L5-5L4 1Z", 0, 1],
    M: ["#9eb7b8", "#edf9fa", "はじける金属片", "M-5-2L4-4L5 1L-2 4Z M-5-2L5 1", 9, 8],
    Y: ["#fdb9e9", "#fff1fb", "瞬く十字のきらめき", "M0-7L2-2L7 0L2 2L0 7L-2 2L-7 0L-2-2Z", -8, 2],
  };
  const paths = Object.fromEntries(Object.entries(types).map(([type, style]) => [type, new Path2D(style[3])]));

  // Coordinates are relative to the impact, with positive x in the attack direction.
  const formations = {
    N: [[1.25, 0], [.48, -.65], [.34, .66], [.85, -.42], [.87, .32], [.16, -.24], [1.05, .16], [.56, .08]],
    G: [[.64, -1.32], [-.33, -.58], [1.23, -.92], [-.45, -.88], [1.52, -1.14], [.15, -.93], [.62, -.53], [.23, -.16]],
    F: [[1.08, -1.44], [-.12, -.27], [.95, -.42], [.58, -1.06], [.46, -.76], [.21, -.44], [.63, -.27], [.2, -.08]],
    W: [[1.48, .53], [.67, -1.01], [1.03, -.64], [.9, -.36], [1.24, -.13], [.27, -.62], [.42, .16], [1.05, .26]],
    E: [[1.53, -.94], [-.47, .66], [.87, -.72], [.61, -.18], [.31, -.39], [.04, .22], [-.17, .11], [1.31, -.24]],
    B: [[1.48, -.77], [-.64, -.62], [.48, .35], [1.17, -.45], [.92, -.12], [-.4, -.34], [-.12, -.13], [.73, -.55]],
    V: [[1.63, -.43], [-.6, .25], [1.41, .38], [1.31, -.31], [.43, -.36], [.92, .46], [.1, .15], [1.02, -.83]],
    R: [[1.28, .76], [-.38, .43], [.75, -.67], [.78, .7], [.13, .61], [.41, -.23], [1.02, .16], [.53, .35]],
    P: [[.83, -1.34], [.07, .12], [1.22, -.75], [.36, -.68], [.9, -.48], [.63, -.11], [1.31, -.25], [.82, .13]],
    D: [[1.59, .47], [-.43, .55], [.81, .09], [1.25, .36], [-.04, .24], [.85, .62], [.41, .43], [.48, .74]],
    I: [[.77, -1.4], [.13, -.24], [1.44, -.66], [.68, -.9], [1.11, -.48], [.15, -.99], [.45, -.55], [.61, .08]],
    K: [[1.6, -.55], [-.53, .26], [1.31, .31], [1.05, -.39], [.54, -.24], [.72, .44], [.94, -.79], [.03, .12]],
    S: [[1.43, -.64], [.39, -.18], [1.54, .05], [1.19, .58], [.55, .65], [.13, .38], [.09, -.08], [.72, -.43]],
    H: [[.64, -1.39], [.05, .18], [1.07, -.99], [.81, -.67], [.37, -.62], [.32, -.29], [.57, -.12], [.81, -.36]],
    L: [[1.61, -.86], [-.36, -.61], [1.37, .16], [1.47, -.35], [1.03, .47], [.58, .59], [.13, .33], [-.22, -.08]],
    A: [[1.37, -.86], [-.17, .8], [1.31, .14], [.97, -.52], [.57, -.16], [.16, .26], [.98, -.07], [.5, .51]],
    M: [[1.63, -.67], [-.47, -.54], [1.49, .63], [.96, .47], [.99, -.47], [.54, -.25], [.47, .28], [.04, .05]],
    Y: [[1.43, -.89], [-.16, -.47], [1.29, .67], [.29, .46], [.65, -.09], [1.11, -.61], [.94, .41], [.46, -.64]],
  };
  const traces = Object.fromEntries(Object.entries({
    W: "M.32 .13Q.76-1.51 1.48 .53 M.2 .1Q.37-.77 .9-.36",
    E: "M-.47 .66L-.17 .11L.04 .22L.31-.39L.61-.18L.87-.72L1.53-.94 M.87-.72L1.31-.24",
    V: "M-.55 .28Q.35-.68 1.63-.43 M.22 .56Q.91 .53 1.41 .38",
    I: "M.13-.24L.77-1.4 M.13-.24L1.44-.66 M.13-.24L.15-.99",
    K: "M-.53 .26L1.6-.55 M.12 .52L1.31 .31 M.38-.56L.94-.79",
    S: "M1.43-.64C1.9-.15 1.53 .66 .55 .65C-.42 .64-.01-.64 .72-.43C1.1-.3 .82 .16 .39-.18",
    A: "M-.17 .8Q.46-.46 1.37-.86 M.14 .87Q.63 .02 1.45-.39 M.5 .75Q.9 .31 1.31 .14",
  }).map(([type, trace]) => [type, new Path2D(trace)]));

  const flameWidth = 72;
  const flameDepth = 29;
  const flameLayers = 33;

  function makeFlameStack() {
    const strip = document.createElement("canvas");
    strip.width = flameWidth * flameLayers;
    strip.height = flameDepth;
    const ctx = strip.getContext("2d");
    const image = ctx.createImageData(strip.width, strip.height);
    for (let x = 0; x < flameWidth; x++) {
      const u = x / (flameWidth - 1);
      const taper = (.32 + .68 * Math.sin(u * Math.PI) ** .74) * (1 - .91 * u);
      const centerY = 2.3 * Math.sin(u * 5.8);
      const centerZ = 6 + 20 * u ** 1.65;
      const width = 15 * taper;
      const height = 13 * taper;
      const innerWidth = Math.max(.3, width - 1.35);
      const innerHeight = Math.max(.3, height - 1.35);
      const fork = (u - .14) / .68;
      const forkExists = fork >= 0 && fork <= 1;
      const forkTaper = (.5 + .5 * Math.sin(fork * Math.PI)) * (1 - .84 * fork);
      const forkWidth = 7 * forkTaper;
      const forkHeight = 6 * forkTaper;
      const forkInnerWidth = Math.max(.3, forkWidth - 1);
      const forkInnerHeight = Math.max(.3, forkHeight - 1);
      for (let z = 0; z < flameLayers; z++) {
        const h = z - centerZ;
        const forkZ = z - (8 + 22 * fork);
        for (let y = 0; y < flameDepth; y++) {
          const depth = y - (flameDepth - 1) / 2;
          const d = depth - centerY;
          const main = (d / width) ** 2 + (h / height) ** 2;
          const inset = (d / innerWidth) ** 2 + (h / innerHeight) ** 2;
          const forkY = depth + 1 + 8 * fork;
          const forkSurface = forkExists && (forkY / forkWidth) ** 2 + (forkZ / forkHeight) ** 2 <= 1;
          const forkCavity = forkExists && (forkY / forkInnerWidth) ** 2 + (forkZ / forkInnerHeight) ** 2 < 1;
          if ((main > 1 && !forkSurface) || inset < 1 || forkCavity) continue;

          const rim = Math.min(1, .1 + z * .029 + (depth > 0 ? .17 : 0));
          const at = (y * strip.width + z * flameWidth + x) * 4;
          image.data[at] = 228 + Math.round(27 * rim);
          image.data[at + 1] = 58 + Math.round(158 * rim);
          image.data[at + 2] = 18 + Math.round(76 * rim);
          image.data[at + 3] = 255;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
    return strip;
  }

  const flameStack = makeFlameStack();

  function drawFlameStack(ctx, size, time, fade) {
    const surge = 1 - (1 - time) ** 4;
    const scatter = Math.max(0, (time - .49) / .51);
    const scale = size / 30;
    ctx.save();
    ctx.translate(size * .4 * scatter, size * .16);
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = .36 * fade * (1 - scatter) * Math.min(1, .37 + surge * 1.7);
    for (let z = 0; z < flameLayers; z++) {
      const lift = z * scale * (.48 + .52 * surge);
      const sway = Math.sin(time * 11 - z * .2) * z * scale * .065;
      ctx.drawImage(flameStack, z * flameWidth, 0, flameWidth, flameDepth,
        -5 * scale + sway, -lift - flameDepth * scale * .325,
        flameWidth * scale * (.22 + .78 * surge), flameDepth * scale * .65);
    }
    ctx.restore();
  }

  function draw(ctx, {type, seed}, x, y, radius, rank, time, sizeScale, angle) {
    if (!rank || time >= 1) return;
    const [color, highlight, , , vertical, spin] = types[type];
    const path = paths[type];
    const formation = formations[type];
    const size = radius * sizeScale;
    const travel = 1 - (1 - time) ** 2;
    const extent = size * (.32 + .76 * travel);
    const fade = (1 - time) ** .65;
    const count = rank * 3 - 1;
    const scale = (.54 + rank * .09) * sizeScale;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(-1, 1);
    ctx.translate(size * .23 * travel, 0);
    if (type === "F") drawFlameStack(ctx, size, time, fade);
    if (traces[type]) {
      ctx.save();
      ctx.scale(extent, extent);
      ctx.strokeStyle = color;
      ctx.lineWidth = .085;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalAlpha = fade * .62;
      ctx.stroke(traces[type]);
      ctx.restore();
    }
    ctx.globalAlpha = fade;
    ctx.strokeStyle = "#22202e";
    ctx.lineWidth = 1.65;
    ctx.lineJoin = "round";
    for (let i = 0; i < count; i++) {
      const [dx, dy] = formation[i % formation.length];
      const offset = i >= formation.length ? .18 : 0;
      const drift = vertical * time ** 2 * (size / 30) * (.8 + i % 3 * .2);
      const sway = type === "H" ? Math.sin(time * 11 + i) * time * size * .25 : 0;
      ctx.save();
      ctx.translate((dx + offset) * extent + sway, (dy + offset * (i % 2 ? 1 : -1)) * extent + drift);
      const tilt = (seed % 9 - 4) * .035 + spin * time * .5 * (i % 2 ? 1 : -1);
      ctx.rotate(tilt + (type === "W" ? dx * .38 : 0));
      const growth = type === "P" ? .74 + time * .86 : 1 - time * .42;
      const piece = scale * growth * (.82 + i % 4 * .15) * (type === "F" ? .58 : 1);
      const flutter = type === "B" ? .7 + .3 * Math.cos(time * 28 + i) : 1;
      ctx.scale(piece, piece * flutter);
      if (type === "Y") ctx.globalAlpha = fade * (.74 + .26 * Math.cos(time * 19 + i));
      ctx.fillStyle = i % (type === "L" ? 2 : 3) === 0 ? highlight : color;
      if (type === "S") {
        ctx.lineWidth = 4;
        ctx.stroke(path);
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 2.8;
        ctx.stroke(path);
      } else {
        ctx.stroke(path);
        ctx.fill(path);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  return {draw};
})();
