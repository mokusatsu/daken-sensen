"use strict";

(() => {
  const {box, oval, rod, taper} = fieldShapes;
  const {heading, pitch} = battleArt.camera;
  const {noise} = createFieldTerrainGrid();
  const yaw = heading * Math.PI / 180;
  const waterLevel = -14;
  const fortScale = 1.16;
  const colors = {
    yard: "#aaa9a3", pier: "#b5b2a7", seam: "#92928c", kerb: "#c5bca6", warning: "#d9be76",
    road: "#8b8f91", service: "#c9beae", gravel: "#a9a18e", trail: "#ad9272", loading: "#b5b7af",
    lawn: "#8f9f65", brush: "#738744", forest: "#536c48", newLeaves: "#6c8552",
    rock: "#918779", bedding: "#b29d80", boulder: "#786f64", shelf: "#88877b",
    harbor: "#3f8390", blue: "#377584", wetRock: "#548e91", outerSea: "#356b83",
  };
  const wet = new Set(["harbor", "blue", "wetRock", "outerSea"]);

  function segment(u, v, x1, y1, x2, y2) {
    const du = x2 - x1, dv = y2 - y1;
    const t = Math.max(0, Math.min(1, ((u - x1) * du + (v - y1) * dv) / (du * du + dv * dv)));
    return Math.hypot(u - x1 - du * t, v - y1 - dv * t);
  }

  function quayEdge(u) {
    if (u < 162) return 335;
    if (u < 412) return 402;
    if (u < 608) return 350;
    return 341 + Math.min(28, Math.max(0, (u - 726) * .18));
  }

  function sample(u, v) {
    const broad = noise(u / 113, v / 93), fine = noise(u / 14, v / 19);
    const edge = quayEdge(u), offset = v - edge;
    const ridge = 382 + (1000 - u) * .39;
    const cape = Math.hypot((u - 1030) / 351, (v - ridge) / 148) + .10 * (noise(u / 39, v / 44) - .45);
    const wall = Math.min(segment(u, v, 56, 325, 45, 497), segment(u, v, 45, 497, 333, 581),
      segment(u, v, 333, 581, 389, 563));
    if (wall < 29 && v > 329) {
      const top = wall < 15;
      return {material: top ? fine > .72 ? "seam" : "pier" : fine > .54 ? "shelf" : "boulder",
        z: top ? 0 : -3.5 * (wall > 22 ? 3 : 2)};
    }
    if (v > 268 && cape < 1.17) {
      let z = 3.5 * Math.max(-3, Math.min(16, Math.round((1 - cape) * 21 + (fine - .53) * 2.4)));
      z = Math.min(z, Math.floor((v - 268) / 3.5) * 3.5);
      if (cape > .97 && z <= 0 && offset < -4) z = 0;
      if (cape < .93) {
        const trail = Math.min(segment(u, v, 1077, 276, 1103, 377), segment(u, v, 1103, 377, 981, 438),
          segment(u, v, 981, 438, 857, 437), segment(u, v, 857, 437, 816, 476));
        if (Math.hypot(u - 800, v - 503) < 26) return {material: "gravel", z: 28};
        return {material: trail < 11 ? "trail" : z < 14 ? fine > .60 ? "bedding" : "rock" :
          broad + fine * .32 > .65 ? "newLeaves" : "forest", z};
      }
      if (z > waterLevel) return {material: z > -4 && fine > .31 ? "bedding" : fine > .59 ? "rock" : "shelf", z};
    }
    if (offset > 0) {
      const inside = v < 521 + (u - 64) * .25 && u < 1000;
      return {material: offset < 19 ? "wetRock" : inside ? broad > .53 ? "harbor" : "blue" :
        fine * .48 + broad > .65 ? "blue" : "outerSea", z: waterLevel};
    }

    let z = 0, material = broad > .47 ? "yard" : "pier";
    const slopeStart = -344 + 29 * Math.sin(u / 146) + 18 * Math.sin(u / 68);
    if (v < slopeStart) {
      z = 3.5 * Math.min(12, Math.floor((slopeStart - v) / 17));
      material = z >= 14 ? broad + fine * .14 > .53 ? "forest" : "newLeaves" : fine > .65 ? "gravel" : "brush";
    } else if (v < -204) {
      material = broad > .58 ? "brush" : "gravel";
      if (u > 277 && u < 952 && v > -343 && v < -231) material = "pier";
    }
    if (Math.abs(v - 25 * Math.sin((u + 60) / 218)) < 46) {
      const dist = Math.abs(v - 25 * Math.sin((u + 60) / 218));
      material = dist > 40 ? "kerb" : "road";
    }
    if (v > -196 && v < -166 && u > 194 && u < 1040) material = "service";
    if (v < -181 && v > -222 && (Math.abs(u - 357) < 15 || Math.abs(u - 583) < 15 || Math.abs(u - 858) < 15))
      material = "service";
    if (segment(u, v, 210, -172, 232, 39) < 16 || segment(u, v, 1040, -181, 1048, -15) < 15 ||
        segment(u, v, 176, 24, 208, 222) < 16 || segment(u, v, 645, 20, 672, 234) < 19) material = "service";
    if (v > 202 && v < 233 && u >= 202 && u < 1085) material = "service";
    if (v >= 233 && (Math.abs(u - 274) < 13 && v < 277 || Math.abs(u - 475) < 14 && v < 267 ||
        Math.abs(u - 593) < 13 && v < 259)) material = "service";
    if (v > 261 && v < edge - 21 && material !== "service") {
      material = Math.abs((u + 750) % 87 - 43.5) < 2 || Math.abs((v + 260) % 49 - 24.5) < 2 ? "seam" : "pier";
    }
    if (u > -216 && u < -37 && v > 48 && v < 191) {
      material = "loading";
      if (v < 58 || v > 182 || v > 152 && Math.min(Math.abs(u + 158), Math.abs(u + 103), Math.abs(u + 48)) < 2.5)
        material = "kerb";
    }
    if (v > 55 && v < 162 && u > 254 && u < 620 && broad > .38) {
      material = Math.abs((u + 60) % 97 - 48.5) < 2 || Math.abs(v - 133) < 1.5 ? "seam" : "loading";
    }
    if (v > -157 && v < -79 && u > 630 && u < 998 && Math.abs((u + 5) % 49 - 24.5) < 1.8) material = "kerb";
    if (offset > -17) material = offset > -7 ? "kerb" : Math.abs((u + 1500) % 42 - 21) < 9 ? "warning" : "pier";
    if (u < 124 && Math.abs(v) < 125) material = "pier";
    if (segment(u, v, 1031, 225, 1077, 276) < 12) material = "trail";
    return {material, z};
  }

  const terrain = {
    base: "land", colors, color: colors.yard, sample, features: [],
    walkableMaterials: new Set(Object.keys(colors).filter(name => !wet.has(name))),
    isWater(u, v) { return wet.has(sample(u, v).material); },
    build(renderer, camera) {
      return bakeRegionalSurface(renderer, camera, this, 414, 18, [.68, .78, .9, 1, 1.08, 1.17, 1.25], wet, "blue");
    },
  };

  function sortingShed() {
    const parts = [box(0, -3, 1, 56, 24, 1, "ash"),
      box(0, -23, 16, 57, 2, 14, "deep"), box(0, -20, 31, 59, 2, 2, "steel"),
      box(0, 20, 31, 60, 2.5, 2.5, "ash"), box(0, 22, 29, 59, .7, 1, "steel"),
      box(-34, -14, 5, 12, 5, 3, "slate"), box(16, -13, 6, 16, 4, 4, "steel"),
      box(34, 9, 3, 7, 5, 2, "sea"), box(-15, 9, 3, 9, 5, 2, "sky")];
    for (const x of [-56, -31, 31, 55]) {
      parts.push(box(x, 19, 17, 2.2, 2.7, 15, "steel"),
        box(x - .6, 21, 17, 1.2, .7, 15, "ash"),
        box(x, -22, 17, 2.4, 2.5, 15, "slate"));
    }
    // The concrete roof is a run of shallow U-shaped bays, seen along the open quay side.
    for (let bay = 0; bay < 8; bay++) {
      for (let step = 0; step < 10; step++) {
        const t = (step + .5) / 10;
        const x = -60 + bay * 15 + (step + .5) * 1.5;
        const rise = Math.pow(Math.abs(t - .5) * 2, 1.8);
        const z = 35.5 + 8.5 * rise;
        const shade = t < .2 ? "steel" : t > .8 ? "iv" : "ash";
        parts.push(box(x, -5, z, .83, 24, 1.3, shade),
          box(x, 20, z - 1.1, .83, 1.6, 2, shade));
      }
    }
    parts.push(rod(-60, -29, 31, 60, -29, 31, 1.2, "slate"),
      box(5, 13, 6, 11, 4, 2, "iv"), box(-39, 13, 5, 7, 5, 2, "sea"));
    return parts;
  }

  function isabaya() {
    const parts = [box(0, 0, 1, 31, 22, 1, "ash"), box(0, -2, 13, 29, 17, 11, "iv"),
      box(-14, 15, 13, 12, 1, 8, "sky"), box(11, 16, 12, 8, 2, 10, "deep"),
      box(22, 15, 14, 4, 1, 7, "steel"), box(8, 20, 3, 13, 3, 2, "ash"),
      box(-3, 20, 22, 26, 5, 2, "sea"), box(5, 25, 22, 13, 1, 2, "iv"),
      box(0, -4, 26, 33, 20, 2, "slate"), box(0, -8, 29, 33, 15, 1, "steel"),
      box(0, -11, 32, 31, 11, 1, "slate"), box(0, -15, 34, 31, 7, 1, "slate"),
      box(-30, -6, 12, 1, 7, 5, "sky"), box(30, -8, 12, 1, 7, 5, "deep"),
      box(-15, -20, 15, 10, 1, 5, "sky"), box(14, -20, 8, 7, 1, 6, "steel"),
      box(17, -16, 35, 3, 3, 3, "ash")];
    for (const x of [-23, -15, -7]) parts.push(rod(x, 16, 5, x, 16, 20, 1, "iv"));
    return parts;
  }

  function iceworks() {
    const parts = [box(0, -1, 1, 31, 22, 1, "ash"), box(0, -5, 14, 28, 16, 13, "steel"),
      box(0, -5, 28, 31, 18, 2, "ash"), box(-17, 11, 9, 8, 2, 8, "deep"),
      box(12, 11, 11, 11, 2, 9, "slate"), box(5, 16, 20, 31, 6, 2, "ash"),
      box(-13, 14, 23, 5, 1, 2, "sky"), box(29, -8, 18, 1, 9, 4, "sky"),
      box(0, -22, 9, 11, 1, 7, "slate"), box(15, -22, 15, 5, 1, 3, "deep"),
      box(8, -12, 33, 9, 5, 3, "slate"), box(8, -12, 37, 7, 4, 1, "ash")];
    for (const z of [6, 9, 12, 15, 18]) parts.push(box(12, 13, z, 11, .7, .5, "steel"));
    return parts;
  }

  function harborHall() {
    const parts = [box(0, -3, 1, 39, 20, 1, "ash"),
      box(0, -5, 12, 37, 18, 10, "slate"), box(0, -5, 23, 37, 18, 1.8, "iv"),
      box(0, -5, 31, 35, 17, 6.5, "steel"), box(0, 14, 30, 35, 1, 5, "deep"),
      box(0, 15.5, 25, 38, .8, 1.6, "iv"), box(0, 15, 35, 39, 1.3, 1.3, "iv"),
      box(0, -5, 39, 42, 22, 2.4, "slate"), box(0, -8, 42, 40, 18, 1, "deep"),
      box(-26, 15, 11, 7, 1, 7, "deep"), box(27, 15, 11, 7, 1, 7, "deep"),
      box(0, 15, 19, 38, .8, 1, "iv")];
    for (const x of [-31, -19, -7, 6, 18, 30])
      parts.push(box(x, 16, 31, .8, .7, 5, "iv"));
    return parts;
  }

  function netStore() {
    return [box(1, 0, 1, 27, 17, 1, "ash"), box(-3, -1, 10, 23, 13, 9, "tea"),
      box(-8, 12, 9, 12, 1, 8, "deep"), box(13, 13, 10, 5, 1, 3, "sky"),
      box(-2, -1, 20, 28, 16, 2, "slate"), box(-1, -6, 23, 26, 10, 1, "steel"),
      box(0, -12, 25, 25, 4, 1, "slate"), box(21, 8, 7, 5, 5, 6, "tan"),
      box(-23, -15, 11, 2, 1, 5, "deep"), box(8, -15, 12, 7, 1, 3, "steel"),
      rod(-25, -14, 3, -25, -14, 22, 1.1, "slate")];
  }

  function freshCatch() {
    const parts = [box(0, 3, 9, 20, 8, 1, "steel"), box(-15, 3, 4, 2, 6, 4, "slate"), box(15, 3, 4, 2, 6, 4, "slate")];
    for (const x of [-19, 19]) for (const y of [-9, 9]) parts.push(rod(x, y, 0, x, y, 24, 1, "steel"));
    for (let y = -12; y <= 12; y += 2)
      parts.push(box(0, y, 24 + (12 - Math.abs(y)) * .45, 22, 1.2, 1, y > 7 ? "sky" : "sea"));
    parts.push(box(-10, 2, 11, 7, 4, 1, "iv"), box(8, 4, 11, 7, 5, 1, "foam"),
      oval(-10, 3, 12, 5, 2, 1, "slate"), oval(9, 4, 12, 5, 2, 1, "steel"),
      box(0, 12, 20, 13, 1, 3, "iv"), box(0, 13, 20, 8, 1, 1, "deep"));
    return parts;
  }


  const marketCanopy = [box(0, 0, 1, 20, 12, 1, "ash"),
    rod(-19, -10, 1, -19, -10, 24, 1.2, "steel"), rod(19, -10, 1, 19, -10, 24, 1.2, "steel"),
    rod(-19, 10, 1, -19, 10, 24, 1.2, "steel"), rod(19, 10, 1, 19, 10, 24, 1.2, "steel"),
    box(0, 0, 28, 22, 13, 1.4, "red"), box(0, 0, 30, 17, 10, 1, "sun"),
    box(-13, 11, 22, 7, .8, 5, "red"), box(11, 11, 22, 7, .8, 5, "gold"),
    box(0, 11, 24, 5, 1, 1, "iv"), box(-5, 2, 8, 10, 5, 4, "tea"),
    box(9, -3, 5, 6, 6, 3, "sky"), box(-2, 12, 11, 13, 2, 1.2, "iv")];
  const marketBanners = [rod(-25, 0, 0, -25, 0, 42, 1.2, "steel"),
    box(-21, 0, 31, 2.5, .6, 9, "red"), box(-21, 1, 38, 2.4, .8, 1.4, "iv"),
    rod(0, -3, 0, 0, -3, 46, 1.1, "slate"), box(4, -3, 33, 2.8, .6, 11, "sea"),
    box(4, -2, 41, 2, .8, 1.3, "iv"), rod(24, 2, 0, 24, 2, 39, 1.2, "steel"),
    box(28, 2, 27, 2.8, .6, 9, "gold"), box(28, 3, 34, 2, .8, 1.3, "red")];

  const soupStand = [box(0, 4, 6, 13, 6, 6, "tea"), box(0, 4, 13, 15, 7, 1, "iv"),
    rod(-13, -8, 0, -13, -8, 25, 1, "wood"), rod(13, -8, 0, 13, -8, 25, 1, "wood"),
    rod(-13, 8, 0, -13, 8, 21, 1, "wood"), rod(13, 8, 0, 13, 8, 21, 1, "wood"),
    box(0, -2, 24, 17, 13, 1, "gold", 0), rod(-17, 10, 22, 17, 10, 22, 1.5, "sun"),
    oval(-4, 4, 16, 5, 4, 3, "slate"), oval(-4, 4, 19, 5, 4, 1, "steel"),
    box(9, 3, 15, 3, 2, 2, "red"), box(-13, 10, 16, 3, 1, 5, "iv")];
  const lobsterTable = [box(-1, 3, 6, 17, 8, 5, "slate"), box(0, 3, 12, 18, 9, 1, "ash"),
    box(-6, 2, 14, 6, 6, 1, "sky"), box(9, 2, 14, 6, 6, 1, "sea"),
    oval(-6, 3, 16, 4, 2, 1, "red"), oval(12, 1, 16, 3, 2, 1, "clay"),
    rod(0, -9, 0, 0, -9, 29, 1.5, "slate"), oval(0, -8, 32, 18, 13, 5, "iv"),
    oval(-3, -8, 34, 11, 10, 4, "red"), box(0, 11, 8, 13, 1, 4, "iv")];
  const crates = [box(-10, -4, 3, 11, 7, 3, "sky"), box(-10, -4, 8, 10, 6, 2, "sea"),
    box(-10, -4, 11, 9, 5, 1, "sky"), box(11, 4, 3, 8, 9, 3, "steel"),
    box(11, 4, 6, 7, 8, 1, "sky"), box(4, -10, 4, 5, 4, 3, "ash"),
    box(-10, 3, 7, 7, .6, .7, "steel"), box(11, 13, 3, 4, 1, 1, "deep")];
  const forklift = [box(-2, -1, 7, 9, 6, 4, "sun"), box(-7, -1, 12, 5, 6, 2, "charcoal"),
    box(0, 0, 12, 4, 4, 2, "deep"), box(0, 0, 24, 9, 6, 1, "gold"),
    rod(-8, -5, 9, -8, -5, 23, 1, "slate"), rod(-8, 5, 9, -8, 5, 23, 1, "slate"),
    rod(8, -5, 1, 8, -5, 24, 1.4, "deep"), rod(8, 5, 1, 8, 5, 24, 1.4, "deep"),
    rod(8, -4, 2, 18, -4, 2, 1, "steel"), rod(8, 4, 2, 18, 4, 2, 1, "steel"),
    oval(-7, -6, 4, 3, 2, 4, "deep"), oval(-7, 6, 4, 3, 2, 4, "deep"),
    oval(6, -6, 4, 4, 2, 4, "deep"), oval(6, 6, 4, 4, 2, 4, "deep")];
  const deliveryTruck = [box(0, 0, 5, 24, 9, 2, "slate"), box(-8, 0, 16, 15, 8, 9, "iv"),
    box(-20, 0, 14, 1.3, 6, 6, "ash"), box(-6, 9, 16, 13, 1, 1.5, "sky"),
    box(17, 0, 12, 8, 8, 7, "iv"), box(21, 0, 16, 1, 7, 4, "sky"),
    box(24, 0, 9, 3, 8, 3, "ash"), box(17, 8, 15, 4, 1, 3, "deep"),
    box(17, -8, 15, 4, 1, 3, "deep"), box(26, 0, 8, 1, 7, 1, "charcoal"),
    box(26, -6, 10, 1, 1, 1, "gold"), box(26, 6, 10, 1, 1, 1, "gold"),
    box(-23, -7, 7, 1, 1, 1, "red"), box(-23, 7, 7, 1, 1, 1, "red"),
    oval(-14, -8, 4, 4, 2, 4, "deep"), oval(-14, 8, 4, 4, 2, 4, "deep"),
    oval(16, -8, 4, 4, 2, 4, "deep"), oval(16, 8, 4, 4, 2, 4, "deep")];
  const workCages = [box(-10, -3, 2, 10, 8, 2, "wood"), box(11, 3, 2, 8, 8, 2, "wood"),
    oval(-9, -3, 10, 11, 8, 8, "tea"), oval(8, 5, 6, 8, 7, 5, "umber"),
    rod(-13, -10, 8, -13, 5, 8, 1, "tan"), rod(-6, -10, 11, -6, 4, 11, 1, "tan"),
    oval(15, -3, 8, 4, 3, 5, "sea"), oval(10, 7, 9, 3, 2, 3, "slate")];

  const trawler = [oval(0, 0, 2, 32, 8, 3, "red"), oval(1, 0, 5, 33, 8, 4, "iv"),
    box(-9, 0, 7, 16, 6, 1, "steel"), oval(17, 0, 7, 13, 5, 1, "ash"),
    rod(-22, -8, 8, 20, -7, 8, 1, "sky"), rod(-22, 8, 8, 20, 7, 8, 1, "sky"),
    rod(20, -7, 8, 32, 0, 11, 1, "iv"), rod(20, 7, 8, 32, 0, 11, 1, "iv"),
    box(2, 0, 13, 8, 5, 6, "iv"), box(10, 0, 15, 1, 4, 2, "deep"),
    box(3, 5, 15, 4, 1, 2, "sky"), box(3, -5, 15, 4, 1, 2, "sky"),
    box(1, 0, 20, 10, 7, 1, "ash"), rod(3, 0, 19, 3, 0, 34, 1, "steel"),
    rod(3, -6, 27, 3, 7, 27, 1, "slate"), rod(-17, 0, 8, -9, 0, 25, 1.5, "wood"),
    rod(-9, 0, 25, 2, 0, 21, .8, "steel"), oval(-18, 2, 9, 6, 3, 2, "sun"),
    rod(18, -7, 6, 21, -29, 11, .7, "steel"), rod(-18, -8, 6, -23, -29, 11, .7, "steel")];
  const blueSkiff = [oval(0, 0, 3, 22, 7, 4, "sea"), oval(1, 0, 5, 22, 6, 2, "sky"),
    oval(1, 0, 6, 16, 4, 1, "deep"), box(-10, 0, 6, 2, 5, 1, "iv"),
    box(3, 0, 6, 2, 5, 1, "iv"), rod(10, -5, 7, 23, 0, 9, 1, "iv"),
    rod(10, 5, 7, 23, 0, 9, 1, "iv"), box(-21, 0, 6, 3, 2, 4, "slate"),
    oval(-3, 1, 7, 6, 2, 2, "moss"), rod(20, 0, 6, 25, -19, 14, .6, "steel")];
  const potBoat = [oval(0, 0, 2, 29, 9, 3, "sea"), oval(0, 0, 5, 30, 9, 3, "iv"),
    box(-4, 0, 7, 22, 7, 1, "tea"), rod(-25, -9, 8, 18, -8, 8, 1, "iv"),
    rod(-25, 9, 8, 18, 8, 8, 1, "iv"), rod(18, -8, 8, 30, 0, 11, 1, "iv"), rod(18, 8, 8, 30, 0, 11, 1, "iv"),
    box(-15, 0, 13, 6, 5, 5, "iv"), box(-9, 0, 14, 1, 4, 2, "slate"),
    box(-16, -5, 14, 3, 1, 2, "sky"), box(-15, 0, 19, 8, 6, 1, "sea"),
    rod(-5, -4, 8, 0, -4, 26, 1, "steel"), rod(0, -4, 26, 12, -4, 23, 1, "steel"),
    rod(12, -4, 23, 12, -4, 13, .7, "deep"), oval(11, -3, 12, 5, 4, 2, "gold"),
    box(3, 4, 10, 5, 3, 2, "wood"), rod(21, -5, 8, 23, -16, 12, .7, "steel")];
  const buoy = [oval(0, 0, 3, 6, 6, 4, "red"), oval(0, 0, 7, 4, 4, 2, "iv"), rod(0, 0, 8, 0, 0, 12, 1, "slate")];

  const capeBench = [box(0, -1, 2, 20, 10, 2, "tan"), box(-2, 0, 8, 14, 4, 1, "wood"),
    box(-2, -4, 14, 14, 1, 3, "tea"), rod(-12, 0, 4, -12, 0, 9, 1.4, "slate"), rod(8, 0, 4, 8, 0, 9, 1.4, "slate"),
    rod(-15, -8, 2, -15, -8, 17, 1.3, "wood"), rod(15, -8, 2, 15, -8, 17, 1.3, "wood"),
    rod(-15, -8, 15, 15, -8, 15, 1, "wood")];
  const tideGauge = [box(0, 0, 2, 6, 5, 2, "ash"), rod(0, 0, 3, 0, 0, 26, 2, "iv"),
    box(0, 1, 21, 2, 1, 3, "red"), box(0, 1, 12, 2, 1, 2, "sky"), box(0, 0, 27, 3, 4, 1, "ash")];
  const portNotice = [rod(-9, 0, 0, -9, 0, 21, 1.5, "steel"), rod(9, 0, 0, 9, 0, 21, 1.5, "steel"),
    box(0, 0, 20, 13, 1, 8, "steel"), box(0, 1, 21, 11, .6, 6, "iv"), box(0, 2, 23, 6, .6, 2, "sky"),
    box(-4, 2, 18, 5, .6, 1, "slate")];
  const hillOaks = [rod(-16, 3, 0, -18, 0, 25, 2.8, "wood"), rod(8, -8, 0, 12, -8, 21, 2, "umber"),
    oval(-21, 3, 25, 14, 10, 9, "moss"), oval(-9, 2, 31, 12, 9, 7, "lime"),
    oval(7, -11, 24, 11, 11, 9, "moss"), oval(19, -3, 23, 10, 12, 7, "moss")];
  const slopeCedar = [rod(0, 0, 0, -1, 0, 37, 2.5, "umber"), taper(-2, 0, 10, 31, 13, 2, 1, "moss"),
    oval(-8, -3, 21, 9, 8, 8, "lime"), rod(16, 4, 0, 14, 1, 25, 1.5, "wood"),
    taper(14, 1, 7, 22, 9, 1, 1, "moss")];
  const cliffPine = [rod(0, 0, 0, 6, 1, 20, 2.7, "umber"), rod(4, 1, 13, -17, 4, 18, 1.5, "umber"),
    rod(6, 1, 17, 23, 1, 24, 1.5, "umber"), oval(-17, 4, 20, 13, 9, 5, "moss"),
    oval(20, -2, 24, 15, 10, 6, "moss"), oval(7, 4, 25, 13, 8, 5, "lime")];
  const cliffBroom = [rod(-9, 1, 0, -21, 3, 14, 1.8, "wood"), rod(-4, -4, 0, -7, -8, 19, 1.6, "wood"),
    oval(-17, 5, 14, 13, 8, 7, "moss"), oval(-4, -9, 19, 8, 9, 6, "lime"),
    oval(12, 1, 10, 11, 9, 7, "moss"), oval(23, -3, 6, 8, 5, 4, "lime")];
  const coastalThicket = [oval(-19, 0, 6, 13, 11, 7, "moss"), oval(-7, 4, 11, 11, 12, 8, "moss"),
    oval(5, -6, 13, 12, 9, 10, "lime"), oval(15, 7, 9, 13, 9, 6, "moss"), oval(25, -6, 7, 9, 8, 6, "moss")];
  const roadsideSilvergrass = [rod(-17, 0, 0, -20, 1, 17, 1.1, "moss"), rod(-12, 3, 0, -11, 1, 22, 1, "lime"),
    rod(-5, -4, 0, -7, -3, 17, 1, "moss"), rod(1, 3, 0, 4, 4, 21, 1, "moss"),
    rod(8, -2, 0, 11, -2, 27, 1, "lime"), oval(11, -2, 27, 2, 2, 4, "tan"),
    rod(21, 1, 0, 24, 3, 16, 1, "moss"), oval(-11, 1, 22, 2, 2, 4, "gold")];
  const copse = [rod(-19, 2, 0, -24, -1, 21, 2, "wood"), rod(0, -4, 0, -2, -6, 33, 2.4, "umber"),
    rod(19, 6, 0, 22, 7, 26, 2.1, "wood"), rod(-2, -6, 20, 8, 2, 28, 1.3, "wood"),
    oval(-21, -3, 24, 11, 10, 10, "moss"), oval(-4, -7, 34, 14, 12, 10, "moss"),
    oval(8, 3, 25, 11, 10, 10, "lime"), oval(23, 6, 28, 10, 10, 8, "moss")];
  const rockGarden = [box(-15, 0, 4, 9, 8, 4, "slate"), oval(4, 3, 5, 13, 9, 7, "ash"),
    box(15, -6, 5, 11, 7, 3, "tea"), rod(-18, 3, 6, 22, 5, 8, 1, "iv"),
    oval(12, -7, 9, 10, 6, 4, "moss"), oval(-10, -4, 9, 7, 5, 3, "lime")];

  const fort = sortingShed();
  registerRegionalField(withJapanFortEntrance({
    country: "chiba", id: 43, key: "isumi", place: "いすみ市",
    name: "大原漁港の荷さばき場と八幡岬",
    site: "いすみ市大原・大原漁港から八幡岬",
    landmark: "魚を仕分ける荷さばき場と、漁船が並ぶ岸壁",
    description: "大原漁港では、イセエビやタコなどが水揚げされ、朝市に魚介が並びます。港の向こうに見えるのは八幡岬。岩場の上の遊歩道から港を見渡せます。",
    sources: [
      ["千葉県｜大原漁港の写真、八幡岬と海岸の位置関係", "https://www.pref.chiba.lg.jp/gyokou/kakugyokou/oohara.html"],
      ["いすみ市｜大原漁港の朝市と荷さばき場", "https://www.city.isumi.lg.jp/soshikikarasagasu/suisanshokoka/1_1/5688.html"],
      ["千葉県公式観光サイト｜朝市の売り場と休憩所の写真", "https://maruchiba.jp/photo/detail_5120.html"],
      ["大原漁港 土曜マーケット｜岸壁、いさばや、荷さばき場の現地案内", "https://isumi-oharagyoko-mkt.jp/wp-content/uploads/2026/02/isabaya_parking-1024x685.jpg"],
      ["八幡岬の取材情報｜崖沿いの遊歩道と見晴らし", "https://cis-natcon.com/isumi/hachimanmi/index.html"],
    ], terrain, fort, fortScale,
    build(art, {renderer, model, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, colors.yard, pitch);
      const tower = renderer.sculpt(fort.join(";"), 1, 1, {radius: 65, height: 55});
      const base = document.createElement("canvas");
      renderer.drawStack(base, tower, heading);

      const props = [
        ["港の施設棟", harborHall(), 195, -281, 1.16, 90],
        ["いさばや", isabaya(), 357, -257, 1.36, 90], ["製氷庫", iceworks(), 583, -273, 1.35, 90],
        ["漁網倉庫", netStore(), 858, -256, 1.25, 90], ["岸壁の案内", portNotice, 721, -205, 1.15, 90],
        ["鮮魚のテント", freshCatch(), 274, 312, 1.28, -90], ["朝市の汁物台", soupStand, 475, 300, 1.33, -90],
        ["朝市の赤いテント", marketCanopy, 387, 310, 1.18, -90],
        ["朝市ののぼり", marketBanners, 260, 355, 1.12, -90],
        ["イセエビの台", lobsterTable, 593, 291, 1.16, -90], ["水揚げ箱", crates, 350, 339, 1.23, -90],
        ["荷役リフト", forklift, 680, 290, 1.23, -67], ["浜の漁船", trawler, 295, 438, 1.25, 90],
        ["鮮魚運搬車", deliveryTruck, -102, 108, 1.43, 90], ["漁具を積んだ台", workCages, -104, 167, 1.36, -8],
        ["青い小舟", blueSkiff, 521, 379, 1.1, 90], ["かご漁の船", potBoat, 611, 369, 1.22, 90],
        ["浮き標", buoy, 398, 524, 1.15, 11], ["堤の標識", tideGauge, 299, 570, 1.24, 14],
        ["岬のベンチ", capeBench, 800, 503, .93, 142], ["岬のクロマツ", cliffPine, 923, 481, 1.3, 42],
        ["露岩の低木", cliffBroom, 1034, 483, 1.27, -24], ["岬の常緑藪", coastalThicket, 751, 528, 1.23, 57],
        ["岬の岩棚", rockGarden, 701, 493, 1.24, -19], ["丘のシイ", hillOaks, 524, -351, 1.39, 32],
        ["漁港裏の杉", slopeCedar, 742, -370, 1.29, 17], ["裏山の木立", copse, 969, -360, 1.46, -15],
        ["岸壁裏のススキ", roadsideSilvergrass, 1057, -246, 1.14, -24],
      ];
      for (const [name, parts, u, v, size, face] of props) {
        model(name, parts);
        scene.place(name, u, v, size, heading + face);
      }

      const waterCells = new WeakMap();
      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: true,
        paintMotion(ctx, view, time) {
          if (time == null) return;
          const mask = ground.waterMask(ctx, view), dot = fieldSeaPixel(view, mask);
          if (!waterCells.has(view)) {
            const cells = [], step = 3.5 * view.scale;
            for (let row = 0; row * step < view.height; row++) for (let col = 0; col * step < view.width; col++) {
              const x = (Math.round(col * step) + Math.min(view.width, Math.round((col + 1) * step))) >> 1;
              const y = (Math.round(row * step) + Math.min(view.height, Math.round((row + 1) * step))) >> 1;
              if (!mask[y * view.width + x]) continue;
              const side = (x - view.width / 2) / view.scale;
              const depth = (y - view.middle + waterLevel * view.scale) / (view.scale * pitch);
              const u = 500 - side * Math.sin(yaw) + depth * Math.cos(yaw);
              const v = -side * Math.cos(yaw) - depth * Math.sin(yaw);
              const phase = v * .145 + u * .022 + 3.1 * noise(u / 142, v / 124);
              const glitter = noise(u / 33, v / 23), fairway = v - 520 - u * .21;
              cells.push([x, y, phase, glitter, fairway]);
            }
            waterCells.set(view, cells);
          }
          ctx.save();
          ctx.fillStyle = "#d7f6eb";
          for (const [x, y, phase, glitter, fairway] of waterCells.get(view)) {
            const swell = Math.sin(phase - time * (fairway > 0 ? 3.7 : 2.15));
            const shimmer = Math.cos(phase * .41 + glitter * 8 - time * 1.7);
            if (swell > .88 && shimmer > -.35) {
              ctx.globalAlpha = (swell - .80) * (fairway > 0 ? 2.65 : 1.77);
              dot(ctx, x, y);
            }
          }
          ctx.restore();
        },
        drawEnemyFort(ctx, x, y, scale) {
          const size = scale * fortScale;
          let frame = base;
          if (ctx.fortCut) {
            frame = document.createElement("canvas");
            renderer.drawStack(frame, tower, heading, {removeBottom: Math.floor(tower.count * ctx.fortCut.progress)});
            ctx.fortCut.stamped = true;
          }
          ctx.drawImage(frame, Math.round(x - tower.frameHalf * size), Math.round(y - tower.floor * size),
            Math.round(frame.width * size), Math.round(frame.height * size));
        },
      };
    },
  }, 27 * fortScale));
})();
