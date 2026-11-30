"use strict";

function playHometownEvolution(dialog, mission, scenery, guardIds, radio, onFinish) {
  const canvas = dialog.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const {width, height} = canvas;
  const skip = dialog.querySelector("button");
  const whiteout = dialog.querySelector(".mission-whiteout");
  const name = dialog.querySelector("#mission-evolution-name");
  const level = dialog.querySelector("#mission-evolution-level");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const center = {x: 480, y: 365};
  const duration = 10.5;
  const evolveAt = 7.88;
  const revealAt = 8.31;
  const pitch = .65;
  const renderer = createCharacterSprites(pitch);
  const unit = CharacterCatalog.units[mission.unit - 1];
  const [, previous, evolved] = evolutionSprites(unit, renderer);
  const before = makeHometownActor(renderer, previous, 0, true);
  const after = makeHometownActor(renderer, evolved, 0, true);
  const marks = [
    {x: 313, y: 302, size: 93, back: true}, {x: 644, y: 305, size: 93, back: true},
    {x: 205, y: 385, size: 120}, {x: 754, y: 385, size: 120},
  ];
  const places = guardIds.length === 3 ? marks.slice(1) : guardIds.length < 3 ? marks.slice(2) : marks;
  const guards = guardIds.slice(0, places.length).map((id, i) => {
    const mark = places[i];
    // 正面のベクトルは投影後に (-sin(angle), pitch * cos(angle)) になる。
    const angle = Math.atan2(mark.x - center.x, (center.y - mark.y) / pitch) * 180 / Math.PI;
    return {...mark, ...makeHometownActor(renderer, renderer.spriteFor(CharacterCatalog.units[id - 1]), angle)};
  });
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
  const between = (time, from, to) => clamp((time - from) / (to - from));
  const hop = progress => Math.sin(Math.PI * progress);
  const shade = ctx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, "rgba(10, 20, 29, .86)");
  shade.addColorStop(.26, "rgba(23, 38, 37, .19)");
  shade.addColorStop(.57, "rgba(16, 36, 29, .08)");
  shade.addColorStop(1, "rgba(12, 24, 27, .95)");
  const edges = ctx.createRadialGradient(480, 250, 190, 480, 250, 550);
  edges.addColorStop(0, "rgba(13, 25, 24, 0)");
  edges.addColorStop(1, "rgba(13, 25, 24, .69)");
  const rays = Array.from({ length: 36 }, (_, i) => {
    const angle = -1.94 + i * 2.39996;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    const length = 435 + (i * 131 % 330);
    const span = i % 4 === 0 ? 48 : 9 + (i * 13 % 32);
    const start = i < 3 ? 2.83 + i * .43 : i < 10 ? 3.97 + (i - 3) * .19 : 5.18 + (i - 10) * .061;
    const fromX = x * 18;
    const fromY = y * 18;
    const toX = x * length;
    const toY = y * length;
    const ink = ctx.createLinearGradient(fromX, fromY, toX, toY);
    ink.addColorStop(0, "rgba(255, 249, 223, .91)");
    ink.addColorStop(.44, i % 3 === 0 ? "rgba(255, 238, 171, .56)" : "rgba(239, 245, 195, .46)");
    ink.addColorStop(1, "rgba(255, 236, 156, 0)");

    function beam(spread) {
      const path = new Path2D();
      path.moveTo(fromX - y * 2, fromY + x * 2);
      path.lineTo(toX - y * spread, toY + x * spread);
      path.lineTo(toX + y * spread, toY - x * spread);
      path.lineTo(fromX + y * 2, fromY - x * 2);
      path.closePath();
      return path;
    }

    return { start, ink, core: beam(span), halo: beam(span * 1.9), strength: .53 + (i * 17 % 27) / 100 };
  });

  function drawScenery(image) {
    if (image?.naturalWidth) {
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const coverWidth = image.naturalWidth * scale;
      const coverHeight = image.naturalHeight * scale;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(image, (width - coverWidth) / 2, (height - coverHeight) / 2, coverWidth, coverHeight);
    } else {
      ctx.fillStyle = "#253832";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = edges;
    ctx.fillRect(0, 0, width, height);
  }

  function ring(x, y, radius, depth, opacity, weight = 1) {
    if (opacity <= 0) return;
    ctx.beginPath();
    ctx.ellipse(x, y, radius, depth, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(225, 250, 152, ${opacity})`;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function drawActor({ image, pivot, silhouette }, x, y, size, { alpha = 1, lift = 0, white = 0 } = {}) {
    if (alpha <= 0) return;
    const scale = size / image.height;
    const actorWidth = image.width * scale;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(9, 17, 15, .53)";
    ctx.beginPath();
    const shadowSize = 1 - clamp(lift / 72) * .42;
    ctx.ellipse(x, y + 2, actorWidth * .44 * shadowSize, size * .085 * shadowSize, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(Math.round(x), Math.round(y - lift));
    ctx.imageSmoothingEnabled = false;
    const bounds = [-Math.round(pivot * scale), -Math.round(size), Math.round(actorWidth), Math.round(size)];
    ctx.drawImage(white === 1 ? silhouette : image, ...bounds);
    if (white > 0 && white < 1) {
      ctx.globalAlpha = alpha * white;
      ctx.drawImage(silhouette, ...bounds);
    }
    ctx.restore();
  }

  function drawRays(t, x, y) {
    if (t < rays[0].start || t >= 9.5) return;
    const recede = 1 - ease(between(t, 8.46, 9.5));
    ctx.save();
    ctx.translate(x, y);
    ctx.globalCompositeOperation = "screen";
    for (const { start, ink, halo, core, strength } of rays) {
      const light = ease(between(t, start, start + .54)) * recede * strength;
      if (light <= 0) continue;
      ctx.fillStyle = ink;
      ctx.globalAlpha = light * .3;
      ctx.fill(halo);
      ctx.globalAlpha = light;
      ctx.fill(core);
    }
    ctx.restore();
  }

  function glow(x, y, radius, opacity) {
    if (opacity <= 0) return;
    const tint = ctx.createRadialGradient(x, y, 0, x, y, radius);
    tint.addColorStop(0, `rgba(248, 254, 200, ${opacity})`);
    tint.addColorStop(.35, `rgba(205, 234, 113, ${opacity * .5})`);
    tint.addColorStop(1, "rgba(154, 214, 96, 0)");
    ctx.fillStyle = tint;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function motes(t, expanded) {
    const charge = between(t, 1.15, 7.55);
    const pulse = ease(between(t, 8.12, 9.94));
    for (let i = 0; i < 34; i++) {
      const angle = i * 2.39996 + .62 * charge;
      const offset = ((i * 17) % 23) / 23;
      const radius = expanded ? 25 + pulse * (94 + offset * 210) : 24 + (1 - charge) * (85 + 215 * offset);
      const x = center.x + Math.cos(angle) * radius;
      const y = center.y - 38 + Math.sin(angle) * radius * .45 - (expanded ? 76 * pulse * offset : 44 * charge);
      const opacity = (expanded ? 1 - pulse : Math.min(1, charge * 4)) * (.45 + offset * .48);
      const size = 2 + (i % 4 === 0 ? 3 : 0);
      ctx.fillStyle = `rgba(241, 253, ${i % 3 ? 151 : 220}, ${opacity})`;
      ctx.fillRect(Math.round(x), Math.round(y), size, size);
    }
  }


  function paint(t) {
    const evolved = t >= evolveAt;
    const charge = ease(between(t, 1.12, 7.6));
    const discharge = ease(between(t, 8.2, 9.55));
    const departure = ease(between(t, 10, duration));
    const incoming = hop(between(t, .56, 1.87));
    const focalGlow = ease(between(t, 2.65, 7.35)) * (1 - discharge);
    const white = evolved ? .48 * (1 - ease(between(t, 8.27, 8.96))) : ease(between(t, 2.4, 3.68));
    const flash = ease(between(t, 6.88, 7.66)) * (1 - ease(between(t, 8.15, 8.97)));
    const hero = evolved ? after : before;
    const heroY = center.y - 17 * departure;
    const heroSize = evolved ? 211 + 11 * departure : 164 + 5 * incoming;
    const lift = (evolved ? 36 * (1 - ease(between(t, 8.32, 9.16))) : 25 * charge) + 9 * incoming;
    const scale = heroSize / hero.image.height;
    const lightX = center.x + (hero.light.x - hero.pivot) * scale;
    const lightY = heroY - lift - heroSize + hero.light.y * scale;
    whiteout.style.opacity = flash.toFixed(3);
    drawScenery(scenery);
    ctx.fillStyle = `rgba(10, 16, 32, ${.46 * ease(between(t, .9, 3.26)) * (1 - discharge)})`;
    ctx.fillRect(0, 0, width, height);
    glow(lightX, lightY, 260 + 138 * focalGlow, .14 + focalGlow * .46);
    drawRays(t, lightX, lightY);
    ring(center.x, center.y + 5, 57 + charge * 14, 15 + charge * 3, .21 + focalGlow * .48, 2);
    ring(center.x, center.y + 5, 285 - 176 * charge, 71 - 41 * charge, .16 + focalGlow * .55, 2);
    if (evolved) {
      ring(center.x, center.y + 5, 50 + 337 * discharge, 13 + 73 * discharge, .82 * (1 - discharge), 3);
      ring(center.x, center.y + 5, 30 + 200 * discharge, 10 + 47 * discharge, .48 * (1 - discharge), 2);
    }

    function drawGuard(guard, i) {
      const {x, y, size} = guard;
      const cheerAt = 9 + i * .018;
      const firstHop = hop(between(t, cheerAt, cheerAt + .30));
      const secondHop = hop(between(t, cheerAt + .53, cheerAt + .84));
      const anticipation = hop(between(t, cheerAt - .13, cheerAt));
      const distance = x < center.x ? -1 : 1;
      const stepIn = Math.round(13 * ease(between(t, .44, 1.63)));
      drawActor(guard, x - stepIn * distance + 21 * departure * distance, y,
        size, { alpha: (.88 + .12 * Math.max(firstHop, secondHop)) * (1 - departure),
          lift: 26 * firstHop + 24 * secondHop - 4 * anticipation });
    }

    guards.forEach((guard, index) => { if (guard.back) drawGuard(guard, index); });
    drawActor(hero, center.x, heroY, heroSize, {lift, white});
    guards.forEach((guard, index) => { if (!guard.back) drawGuard(guard, index); });
    if (t >= 1.15 && t <= 9.94) motes(t, evolved);
  }

  const {origin} = mission;
  dialog.querySelector("#mission-evolution-place").textContent = origin.name + "　／　" + origin.landmark;
  name.textContent = CharacterEvolution.nameAt(unit, 1);
  level.textContent = "Lv." + mission.level;
  radio.stop("scene");
  let revealed = false, startedSound = false, finished = false, frame = 0, timer = 0;

  function reveal() {
    if (revealed) return;
    revealed = true;
    name.textContent = CharacterEvolution.nameAt(unit, 2);
    level.textContent = "Lv." + mission.nextLevel;
    radio.present("evolved");
  }

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    skip.removeEventListener("click", finish);
    dialog.removeEventListener("cancel", cancel);
    reveal();
    dialog.close();
    onFinish();
  }

  function cancel(event) {
    event.preventDefault();
    finish();
  }

  const start = performance.now();
  function animate(now) {
    const time = (now - start) / 1000;
    if (time >= duration || motion.matches) return finish();
    if (time >= 3.65 && !startedSound) {
      startedSound = true;
      radio.present("evolve");
    }
    if (time >= revealAt) reveal();
    paint(time);
    frame = requestAnimationFrame(animate);
  }

  skip.addEventListener("click", finish);
  dialog.addEventListener("cancel", cancel);
  const reduced = motion.matches;
  paint(reduced ? duration : 0);
  if (reduced) reveal();
  dialog.showModal();
  if (reduced) timer = setTimeout(finish, 650);
  else frame = requestAnimationFrame(animate);
}

function makeHometownActor(renderer, sprite, angle, white) {
  const canvas = document.createElement("canvas");
  renderer.drawStack(canvas, sprite, angle);
  const {width, height} = canvas;
  const pixels = canvas.getContext("2d").getImageData(0, 0, width, height);
  let left = width, right = 0, top = height, bottom = 0;
  // 断面モデルの影を除き、跳ねても足元の影が地面に残るようにする。
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const alpha = (y * width + x) * 4 + 3;
    if (pixels.data[alpha] < 128) {
      pixels.data[alpha] = 0;
      continue;
    }
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  canvas.width = right - left + 1;
  canvas.height = bottom - top + 1;
  canvas.getContext("2d").putImageData(pixels, -left, -top);
  const actor = {image: canvas, pivot: sprite.frameHalf - left};
  if (white) {
    actor.light = hometownLightAnchor(pixels, left, top, right, bottom, sprite.frameHalf);
    const mask = document.createElement("canvas");
    mask.width = canvas.width;
    mask.height = canvas.height;
    const ctx = mask.getContext("2d");
    ctx.drawImage(canvas, 0, 0);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, mask.width, mask.height);
    actor.silhouette = mask;
  }
  return actor;
}

function hometownLightAnchor({data, width, height}, left, top, right, bottom, pivot) {
  const distances = new Uint16Array(width * height);
  // 透明部分までの距離を数え、胴体の中央に近い、輪郭から離れた点を選ぶ。
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
    const i = y * width + x;
    if (data[i * 4 + 3]) distances[i] = 1 + Math.min(distances[i - 1], distances[i - width]);
  }
  const bodyY = top + .64 * (bottom - top);
  let light, bestScore = -Infinity;
  for (let y = bottom; y >= top; y--) for (let x = right; x >= left; x--) {
    const i = y * width + x;
    if (!distances[i]) continue;
    distances[i] = Math.min(distances[i], 1 + Math.min(distances[i + 1], distances[i + width]));
    const score = distances[i] - .18 * Math.abs(x - pivot) - .23 * Math.abs(y - bodyY);
    if (score > bestScore) {
      bestScore = score;
      light = {x: x - left + .5, y: y - top + .5};
    }
  }
  return light;
}
