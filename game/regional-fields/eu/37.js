"use strict";

(() => {

  const drinaHeading = 309;
  const drinaSill = 76;
  const rightBankEdge = 256;
  const bridgeU = 491;
  const bridgeEastEnd = 244;
  const bridgeWestTurn = 730;
  const rampEnd = 274;

  function leftBankEdge(u) {
    const along = u - bridgeU;
    return 706 + 14 * Math.sin(along * 0.0065) + 6 * (Math.cos(along * 0.012) - 1);
  }

  function drinaModel(unit, originU, originV) {
    const parts = [];
    const point = (u, v, z) => [(originV - v) / unit, (u - originU) / unit, z / unit];
    function add(shape, values, material) {
      parts.push(`${shape} ${values.map(v => Number(v.toFixed(3))).join(" ")} ${material}`);
    }
    function box(u0, u1, v0, v1, z0, z1, material, round = 0) {
      add("b", [...point((u0 + u1) / 2, (v0 + v1) / 2, (z0 + z1) / 2),
        (v1 - v0) / (2 * unit), (u1 - u0) / (2 * unit), (z1 - z0) / (2 * unit), round / unit], material);
    }
    function oval(u, v, z, ru, rv, rz, material) {
      add("e", [...point(u, v, z), rv / unit, ru / unit, rz / unit], material);
    }
    function rod(a, b, radius, material) {
      add("l", [...point(...a), ...point(...b), radius / unit], material);
    }
    function taper(u, v, baseZ, height, lower, upper, depth, material) {
      add("t", [...point(u, v, baseZ), height / unit, lower / unit, upper / unit, depth], material);
    }
    return {parts, box, oval, rod, taper};
  }

  function visegradGatehouse() {
    // Ottoman Travertine Caravan Gatehouse (Han Gate) & Kruš Watchtower at u <= 76
    const u = -8, v = 0, unit = 1.7;
    const {parts, box, taper, rod} = drinaModel(unit, u, v);
    const colors = {
      travertine: ["#b8ad96", "#ded2ba", "#efe4cf"],
      hanWall: ["#9a8e78", "#c0b298", "#d8cbb2"],
      plaster: ["#cec5b1", "#ede5d2", "#faf4e6"],
      terracotta: ["#75493b", "#ac7459", "#c3896c"],
      tileShade: ["#684438", "#885f4a", "#ad8265"],
      lead: ["#4a5054", "#646a6e", "#7e858a"],
      timber: ["#483629", "#604837", "#795d48"],
      archStone: ["#948977", "#b8ac98", "#d2c7b3"],
      inscript: ["#b7a98d", "#d8ccb0", "#efe5cd"],
      inner: ["#2e2924", "#443c34", "#5c5146"],
      glass: ["#2d3f4a", "#435a68", "#5f7a8a"],
    };

    function masonry(ua, ub, va, vb, height) {
      for (let row = 0; row * 5.5 < height - 2; row++) {
        const z = row * 5.5 + .7;
        for (let x = va + row % 2 * 5; x < vb - 2; x += 12) {
          box(ub - 1, ub + .8, x, Math.min(x + 10, vb), z, z + 4.1,
            Math.sin(x * .4 + row * 3.1) > 0 ? "archStone" : "hanWall");
        }
        for (const side of [va, vb]) for (let x = ua + row % 2 * 5; x < ub - 2; x += 11) {
          box(x, Math.min(x + 9, ub), side - .8, side + .8, z, z + 4.1, "archStone");
        }
      }
    }
    function roof(ua, ub, va, vb, base) {
      box(ua - 2, ub + 2, va - 2, vb + 2, base - .5, base + 2, "timber");
      for (let k = 0; k < 5; k++) {
        const a = ua + k * 4, b = ub - k * 4, c = va + k * 2.5, d = vb - k * 2.5, z = base + 2 + k * 2;
        box(a, b, c, d, z, z + 2.3, "terracotta");
        for (let x = c + 4 + k % 2 * 3; x < d - 3; x += 9) {
          rod([a, x, z + 2.3], [b, x, z + 2.3], .95, Math.sin(x * 2 + k) > .1 ? "tileShade" : "terracotta");
        }
      }
      rod([(ua + ub) / 2, va + 12, base + 12.6], [(ua + ub) / 2, vb - 12, base + 12.6], 1.5, "terracotta");
    }

    // 1. Rear Caravan Han Stone Courtyard Wall & Shaded Arch Interior
    box(-55, 18, -75, 75, 0, 30, "hanWall");
    masonry(-55, 18, -75, 75, 29);
    box(-55, 18, -76.2, 76.2, 28, 31, "archStone");
    for (const side of [-1, 1]) {
      const edge = side * 75;
      for (const x of [-40, -17, 6]) {
        box(x - 5, x + 5, edge - 1, edge + 1.4, 6, 20, "travertine");
        box(x - 3.5, x + 3.5, edge - 2.3, edge + 2.3, 7, 17.5, "inner");
      }
      box(-55, 18, edge - 1.5, edge + 1.5, 26.5, 30, "archStone");
    }
    box(-45, 22, -24, 24, 0, 26, "inner");
    // Stone and timber lodging above the rear courtyard arcade.
    box(-56, 19, -77, 77, 28, 31, "timber");
    box(-55, 18, -76, 76, 31, 44, "plaster");
    for (const edge of [-76, 76]) {
      for (const x of [-46, -28, -10, 8]) {
        box(x - 5, x + 5, edge - 2, edge + 2, 31, 44, "timber");
        box(x - 3.3, x + 3.3, edge - 2.6, edge + 2.6, 33, 42, "glass");
      }
    }
    for (let y = -66; y <= 66; y += 22) {
      box(16, 20, y - 5, y + 5, 31, 44, "timber");
      box(18, 21, y - 3, y + 3, 33, 42, "inner");
    }
    roof(-58, 14, -78, 78, 44);
    for (const y of [-42, 29, 54]) {
      box(-35, -28, y - 4, y + 4, 52, 63, "archStone");
      box(-36, -27, y - 5, y + 5, 62, 65, "tileShade");
    }

    // 2. Kruš Watchtower (-v East Rear Corner, height=48) + Octagonal Conical Lead Roof (z=48..57)
    box(-20, 14, -155, -120, 0, 48, "travertine");
    masonry(-20, 14, -155, -120, 46);
    for (const z of [15, 34]) {
      box(12.8, 15.4, -141, -135, z, z + 9, "inner");
      box(-6, 0, -121, -118.5, z, z + 9, "inner");
    }
    box(-21, 15, -156, -119, 46, 48.5, "timber");
    taper(-3, -137.5, 48.5, 9, 15.5, 2.0, 1.0, "lead");

    // 3. Flanking East Bazaar Wing (-v) & West Riverside Wing (+v): Podium -> Timber Sill -> Whitewashed Čardak -> Hip Roof
    for (const [va, vb] of [[-190, -58], [58, 190]]) {
      box(14, 72, va, vb, 0, 22, "hanWall");
      masonry(14, 72, va, vb, 22);
      box(15, 74.5, va, vb, 22, 24.5, "timber");
      box(16, 74, va, vb, 24.5, 40, "plaster");
      for (let vw = va + 18; vw <= vb - 18; vw += 24) {
        box(72.6, 75.7, vw - 5.5, vw + 5.5, 26.5, 37.7, "timber");
        box(74.8, 77, vw - 3.7, vw + 3.7, 28, 36, "inner");
        box(76.2, 77.3, vw - 1.1, vw + 1.1, 28, 36, "glass");
        box(74, 76.5, vw - 7, vw - 5, 24, 40, "timber");
        box(71.4, 74.5, vw - 6.5, vw + 6.5, 1, 16, "archStone");
        box(73.3, 75.2, vw - 4.5, vw + 4.5, 1, 13, "inner");
        box(73.3, 75.2, vw - 3, vw + 3, 13, 15, "inner");
      }
      for (const edge of [va, vb]) {
        box(17, 74, edge - 1, edge + 1, 38, 41, "timber");
        for (const x of [30, 53]) {
          box(x - 5.5, x + 5.5, edge - 1, edge + 1.3, 27, 38, "timber");
          box(x - 3.7, x + 3.7, edge - 2, edge + 2, 28.5, 36.5, "inner");
          box(x - 4.4, x + 4.4, edge - 1.2, edge + 1.2, 2, 15, "archStone");
          box(x - 3.5, x + 3.5, edge - 2, edge + 2, 2, 13, "inner");
        }
      }
      roof(20, 70, va + 3, vb - 3, 39);
    }

    // 4. Central Ottoman Pointed-Arch Gatehouse (Open arch at v=-20..+20, z=0..24; Upper inscription wall stacked cleanly ABOVE piers)
    for (const [va, vb] of [[-58, -21], [21, 58]]) {
      box(18, 76, va, vb, 0, 34, "travertine");
      masonry(18, 75.2, va, vb, 33);
      box(17, 76, va, vb, 0, 4, "archStone");
    }
    // Pointed arch spandrel & stepped intrados shoulders above z=17
    box(18, 76, -21, -15, 17, 25, "archStone");
    box(18, 76, 15, 21, 17, 25, "archStone");
    box(18, 76, -15, -9, 21, 25, "archStone");
    box(18, 76, 9, 15, 21, 25, "archStone");
    // Upper stone gallery & Arabic inscription wall stacked continuously above arch (z=25..42)
    box(20, 76, -24, 24, 25, 34, "plaster");
    box(19, 76, -58, 58, 34, 42, "plaster");
    for (const center of [-23, 23]) for (let z = 1; z < 22; z += 5) {
      box(75, 77, center - 2.8, center + 2.8, z, z + 3.5, "archStone");
    }
    for (const [a, b, low] of [[-20, -15, 17], [-15, -9, 21], [-9, 9, 25], [9, 15, 21], [15, 20, 17]]) {
      box(75, 77.2, a, b, low, low + 4, "archStone");
    }
    box(74.8, 77.2, -12, 12, 27, 36, "inscript");
    box(76.5, 77.6, -10, 10, 28.5, 34.5, "archStone");
    for (const z of [30, 33]) for (const x of [-7, -2, 3]) box(77.2, 78, x, x + 3, z, z + 1.3, "timber");
    box(18, 77, -60, 60, 41, 43.5, "archStone");
    roof(22, 72, -56, 56, 43);

    return {parts, colors, unit, u, v, sill: drinaSill, bounds: {radius: 132, height: 42}};
  }

  function drinaTerrain() {
    const cell = 4;
    const yaw = drinaHeading * Math.PI / 180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const riverLevel = -10;
    const shoreDatum = 0;

    const colors = {
      gorgeBed: "#2f5f5a",
      riverWater: "#3d857b",
      riverFoam: "#458d83",
      bazaarBank: "#847a62",
      terraceGrass: "#7d865a",
      ridgeForest: "#67774e",
      ridgeDark: "#5b6945",
      ridgeRock: "#8c8976",
      woodlandFloor: "#536346",
      bazaarLane: "#908677",
      bazaarCourt: "#b8ab94",
      leftBankRock: "#838471",
      leftBankGrass: "#778253",
      leftBankTrail: "#b1a68e",
      leftLedge: "#9a9a84",
      leftLedgeShade: "#858771",
      leftUnderstory: "#667650",
      esplanade: "#bfb39e",
      esplanadeJoint: "#b1a592",
      apronCobble: "#cfc2ab",
      apronJoint: "#bdb099",
      streetStone: "#a49989",
      streetJoint: "#978b7a",
      quayWalk: "#99998c",
      quayWalkJoint: "#88897d",
      quayCurb: "#b7aa91",
      quayStone: "#a2977e",
      gateFloor: "#554f47",
    };
    const paved = new Set(["esplanade", "esplanadeJoint", "apronCobble", "apronJoint", "streetStone", "streetJoint",
      "bazaarLane", "bazaarCourt", "quayWalk", "quayWalkJoint", "quayCurb", "quayStone", "gateFloor"]);
    const slopeVegetation = new Set(["terraceGrass", "ridgeForest", "ridgeDark", "woodlandFloor", "leftUnderstory"]);
    const leftRock = new Set(["leftBankRock", "leftBankGrass", "leftLedge", "leftLedgeShade"]);
    const walkableMaterials = new Set([...paved, "terraceGrass"]);
    const waterMaterials = new Set(["riverWater", "riverFoam"]);
    const clamp = (value, lower, upper) => Math.min(upper, Math.max(lower, value));
    const woodland = [
      [384, -432, 91, 42, .12], [636, -449, 135, 59, -.09], [928, -438, 107, 51, .13],
    ];
    const leftShelves = [
      [38, 765, 53, 29, -.15], [105, 807, 72, 44, .20], [319, 801, 91, 30, .13],
      [440, 825, 67, 42, -.11], [560, 875, 82, 39, .15], [705, 846, 93, 34, -.18], [900, 770, 72, 25, .11],
    ];

    function onSlopePatch(u, v, patches, edge) {
      return patches.some(([centerU, centerV, radiusU, radiusV, slant]) => {
        const du = u - centerU;
        if (Math.abs(du) >= radiusU) return false;
        const dv = v - centerV - du * slant;
        return (du / radiusU) ** 2 + (dv / radiusV) ** 2 < edge;
      });
    }

    function rightShore(u) {
      const taper = clamp((Math.abs(u - bridgeU) - 34) / 78, 0, 1);
      return rightBankEdge + taper * (5 * Math.sin(u * .009 + .7) + 2 * Math.sin(u * .023));
    }

    function upperQuayEdge(u) {
      return 216 + .52 * (rightShore(u) - rightBankEdge) + 3 * Math.sin(u * .021);
    }

    function stoneJoint(u, v, across, along) {
      const course = Math.floor(v / across);
      const joint = u + (course % 2) * (along * .5) + Math.sin(course * 2.29) * 2;
      return v - course * across < 3 || joint - Math.floor(joint / along) * along < 3;
    }

    function sample(u, v) {
      const coarse = 0.5 + 0.5 * Math.sin(u * 0.041 + v * 0.033) * Math.cos(u * 0.026 - v * 0.038);
      const shore = rightShore(u);
      if (v > shore) {
        const bankEdge = leftBankEdge(u);
        if (v >= bankEdge) {
          const trailCenter = bridgeWestTurn + 20 * Math.min(1, Math.max(0, (u - rampEnd) / 220))
            + 5 * Math.sin((u - rampEnd) * .009);
          const acrossTrail = v - trailCenter;
          if (Math.abs(acrossTrail) <= 11) return {z: 0, material: "leftBankTrail"};
          const rampClearance = u >= 240 && u <= 520 && v <= 770;
          if (acrossTrail > 11) {
            const z = Math.min(28, (acrossTrail - 11) * .21 + coarse * 3);
            if (!rampClearance && onSlopePatch(u, v, leftShelves, .66 + coarse * .28)) {
              const ledge = Math.sin(u * .037 - v * .088);
              const material = ledge > .31 ? "leftLedge" : ledge > -.28 ? "leftLedgeShade" : "leftUnderstory";
              return {z, material};
            }
            return {z, material: coarse > .21 ? "leftBankGrass" : "leftBankRock"};
          }
          const z = Math.min(0, -6 + (v - bankEdge) * .16);
          if (!rampClearance && v - bankEdge < 11 + coarse * 7 && Math.sin(u * .039 + v * .017) > .13) {
            return {z, material: coarse > .49 ? "leftLedge" : "leftLedgeShade"};
          }
          return {z, material: coarse > .57 ? "leftBankGrass" : "leftBankRock"};
        }
        const current = Math.sin(v * .31 + 1.5 * Math.sin(u * .006 + v * .014));
        const streak = Math.cos(u * .023 - v * .073) + Math.sin(u * .014 + v * .11);
        return {z: riverLevel, material: current > .73 && streak > -.22 ? "riverFoam" : "riverWater"};
      }

      const bridgeOffset = Math.abs(u - bridgeU);
      const inland = clamp((198 - v) / 394, 0, 1);
      const landingOffset = Math.min(Math.abs(u - 132), Math.abs(u - 767));
      const laneOffset = Math.min(Math.abs(u - 132 + 12 * inland), Math.abs(u - 767 - 18 * inland));
      const bridgeApproach = bridgeOffset <= 20 || bridgeOffset <= 27 && v < 158;
      const sideLane = laneOffset <= 12;
      if (v < -196) {
        const townStreet = -249 + 5 * Math.sin(u * .01) + 4 * Math.cos(u * .021);
        const streetDistance = townStreet - v;
        const footSlope = -378 + 11 * Math.sin(u * .007) + 6 * Math.cos(u * .02);
        const slope = clamp((footSlope - v) / 184, 0, 1);
        const rock = Math.sin(u * .041 + v * .034) * Math.cos(u * .023 - v * .053) + .4 * Math.sin(u * .071 - v * .061);
        const grade = clamp((streetDistance + 31) * .175, 0, 8);
        const z = grade + slope * (21 + 3 * Math.sin(u * .024) + rock * 2.4);
        if (Math.abs(streetDistance) <= 13 || (bridgeApproach || sideLane) && streetDistance < 18) {
          return {z, material: stoneJoint(v, u, 13, 23) ? "streetJoint" : "bazaarLane"};
        }
        if (streetDistance < 43) return {z, material: rock > .71 && streetDistance > 27 ? "bazaarBank" : "bazaarCourt"};
        const backLane = -356 + 10 * Math.sin(u * .012);
        if (Math.abs(v - backLane) <= 6 && slope < .12) return {z, material: "bazaarLane"};
        if (v <= -380 && onSlopePatch(u, v, woodland, .69 + coarse * .22)) {
          const material = rock > .64 ? "ridgeRock" : coarse > .27 ? "woodlandFloor" : "ridgeForest";
          return {z, material};
        }
        if (slope > .10) {
          const material = rock > .72 && slope < .63 ? "ridgeRock" : rock > -.14 ? "ridgeForest" : "ridgeDark";
          return {z, material};
        }
        return {z, material: rock > .16 ? "terraceGrass" : "ridgeForest"};
      }

      if (u >= -22 && u < 74 && Math.abs(v) <= 22) return {z: shoreDatum, material: "gateFloor"};
      if (v >= 198) {
        if (bridgeOffset <= 20) return {z: shoreDatum, material: "apronCobble"};
        const edge = upperQuayEdge(u);
        const quayEnd = clamp((bridgeOffset - 20) / 20, 0, 1);
        if (v > edge) {
          const z = -5 * quayEnd;
          if (v >= shore - 6) return {z, material: "quayStone"};
          return {z, material: stoneJoint(u, v, 16, 29) ? "quayWalkJoint" : "quayWalk"};
        }
        let material = stoneJoint(u, v, 16, 28) ? "apronJoint" : "apronCobble";
        if (landingOffset <= 13) material = "streetStone";
        else if (v >= edge - 5) material = "quayCurb";
        return {z: shoreDatum, material};
      }

      const forecourt = u >= 70 && u <= 203 && Math.abs(v) <= 150 - Math.max(0, u - 139) * 1.1;
      const streetOffset = Math.abs(v - 7 * Math.sin((u - 142) * .007));
      const mainStreet = streetOffset <= 42;
      if (forecourt || bridgeApproach) {
        const joint = bridgeApproach ? stoneJoint(v, u, 16, 29) : stoneJoint(u, v, 16, 26);
        return {z: shoreDatum, material: joint ? "apronJoint" : "apronCobble"};
      }
      if (mainStreet || sideLane || v < -172) {
        const joint = sideLane ? stoneJoint(v, u, 13, 22) : stoneJoint(u, v, 13, 19);
        return {z: shoreDatum, material: joint ? "streetJoint" : "streetStone"};
      }
      if (streetOffset <= 48 || laneOffset <= 17 || bridgeOffset <= 25) {
        return {z: shoreDatum, material: "apronCobble"};
      }
      const joint = stoneJoint(u, v, 21, 31);
      return {z: shoreDatum, material: joint ? "esplanadeJoint" : "esplanade"};
    }

    const shadeSteps = [0.78, 0.86, 0.93, 1.0, 1.07, 1.14, 1.22];
    const terrain = {
      base: "land",
      color: colors.esplanade,
      floorColor: colors.esplanade,
      colors,
      shadeSteps,
      walkableMaterials,
      shoreDatum,
      sample,
      upperQuayEdge,
      isWater(u, v) { return waterMaterials.has(sample(u, v).material); },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{
        shape: "area",
        material: "esplanade",
        level: 0,
        points: [[54, -191], [951, -191], [951, 191], [54, 191]]
          .map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin]),
      }],
      build(renderer, camera) {
        const half = 546, width = 2 * half + 1, area = width * width, origin = 24;
        const grid = {...createFieldTerrainGrid(), cell, half, width, area};
        const palette = {}, values = {}, names = [];
        for (const [name, hex] of Object.entries(colors)) {
          const n = Number.parseInt(hex.slice(1), 16), c = [n >>> 16, n >>> 8 & 255, n & 255];
          values[name] = shadeSteps.map(s => c.reduce((acc, x) => (acc << 8) | Math.min(255, Math.round(x * s)), 0));
          const first = palette[name] = grid.ramp(...values[name]);
          values[name].forEach((_, i) => { names[first + i] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), faces = new Uint8Array(area), raw = new Float32Array(area);
        let highest = origin;
        for (let row = 0; row < width; row++) {
          const u = 500 + (row - half) * cell;
          for (let col = 0; col < width; col++) {
            const i = row * width + col, v = (half - col) * cell;
            const {z, material} = sample(u, v);
            raw[i] = z;
            heights[i] = origin + Math.round(z / cell);
            highest = Math.max(highest, heights[i]);
            tops[i] = palette[material];
          }
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i], m = names[tops[i]];
          const du = ((row + 1 < width ? raw[i + width] : z) - (row ? raw[i - width] : z)) / (2 * cell);
          const dv = ((col ? raw[i - 1] : z) - (col + 1 < width ? raw[i + 1] : z)) / (2 * cell);
          const wet = waterMaterials.has(m);
          const shade = wet ? 0 : Math.max(-2, Math.min(2, Math.round((du * 0.72 - dv * 0.39) * 2.2)));
          tops[i] += 3 + shade;
          const side = wet ? "gorgeBed" : paved.has(m) || m === "leftBankTrail" ? "quayStone" :
            leftRock.has(m) ? "leftBankRock" :
            m === "ridgeRock" || slopeVegetation.has(m) ? m : "bazaarBank";
          faces[i] = palette[side] + Math.max(1, Math.min(4, 2 + shade));
        }
        const surface = {
          ...renderer,
          drawStack(canvas, volume, angle, options) {
            return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
          },
        };
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_r, _c, i) => faces[i]);
        const waterColorSet = new Set([values.riverWater[3], values.riverFoam[3]]);
        let lastView, mask;
        baked.waterMask = (ctx, view) => {
          if (lastView === view) return mask;
          // Read the painted scenery so stone and boats occlude the river surface.
          const data = new Uint32Array(ctx.getImageData(0, 0, view.width, view.height).data.buffer);
          const pixels = new Uint8Array(data.length);
          for (let i = 0; i < data.length; i++) {
            const c = data[i];
            const rgb = ((c & 255) << 16) | (c & 0xff00) | ((c >>> 16) & 255);
            if (waterColorSet.has(rgb)) pixels[i] = 1;
          }
          lastView = view;
          mask = pixels;
          return mask;
        };
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, col = half - Math.round(v / cell);
          return row >= 0 && row < width && col >= 0 && col < width ? names[tops[row * width + col]] : null;
        };
        return baked;
      },
    };
    return {terrain};
  }

  function sokolovicBridge(colors) {
    const unit = 1.7, base = -24, centerV = (bridgeEastEnd + bridgeWestTurn) / 2;
    const m = drinaModel(unit, bridgeU, centerV);
    const spans = [27, 43, 44, 46, 48, 50, 52, 50, 47, 43, 36];
    const piers = [bridgeEastEnd];
    for (const span of spans) piers.push(piers.at(-1) + span);
    const sofaV = piers[6];
    const deck = v => {
      const t = (v - bridgeEastEnd) / (bridgeWestTurn - bridgeEastEnd);
      return 1 + 7 * t + 14 * (1 - Math.abs(2 * t - 1));
    };
    const rampDeck = u => 8 * (u - rampEnd) / (bridgeU - rampEnd);
    const box = (u0, u1, v0, v1, z0, z1, material, round) => {
      m.box(u0, u1, v0, v1, z0 - base, z1 - base, material, round);
    };

    function ogive(a, b, spring, crown, draw) {
      const segments = Math.ceil((b - a) / 3.5);
      for (let i = 0; i < segments; i++) {
        const lo = a + (b - a) * i / segments;
        const hi = a + (b - a) * (i + 1) / segments;
        const offset = Math.abs((i + .5) * 2 / segments - 1);
        const rise = Math.sqrt((1.27 ** 2 - (.27 + offset) ** 2) / (1.27 ** 2 - .27 ** 2));
        draw(lo, hi, spring + (crown - spring) * rise);
      }
    }

    // The arch openings run through the masonry from fascia to fascia.
    for (let i = 0; i < spans.length; i++) {
      const a = piers[i], b = piers[i + 1];
      ogive(a + 5, b - 5, -6.5, deck((a + b) / 2) - 5, (lo, hi, bottom) => {
        const top = deck((lo + hi) / 2) - 1.5;
        box(bridgeU - 15, bridgeU + 15, lo, hi, bottom, top, "sandstone");
        const ring = Math.min(top, bottom + 3.6);
        box(bridgeU - 16.5, bridgeU + 16.5, lo, hi, bottom, ring, "archRing");
        for (const side of [-1, 1]) {
          const edge = bridgeU + side * 15;
          if (top - ring > 2.7) box(edge - .4, edge + .6, lo, hi, ring + .4, Math.min(top, ring + 3), "paleStone");
          box(edge - 1.4, edge + 1.4, lo, hi, top - 1.4, top, "archRing");
        }
      });
    }
    for (const v of piers.slice(1, -1)) {
      const z = deck(v);
      box(bridgeU - 16, bridgeU + 16, v - 5.3, v + 5.3, base, z - 1.2, "sandstone");
      box(bridgeU - 25, bridgeU - 11, v - 6.1, v + 6.1, base, z - 5, "sandstone", 3.2);
      box(bridgeU + 15, bridgeU + 25, v - 5.6, v + 5.6, base, z - 6, "sandstone");
      box(bridgeU + 24, bridgeU + 31, v - 3.8, v + 3.8, base, z - 7.5, "sandstone");
      box(bridgeU + 30, bridgeU + 34, v - 1.7, v + 1.7, base, z - 9, "sandstone");
      for (let course = base + 5; course < z - 10; course += 6) {
        box(bridgeU + 24, bridgeU + 26.2, v - 4.7, v + 4.7, course, course + 3.7, "paleStone");
        box(bridgeU + 16, bridgeU + 25, v + 4.7, v + 6.1, course, course + 3.7, "archRing");
        box(bridgeU - 26, bridgeU - 24, v - 4.5, v + 4.5, course, course + 3.7, "paleStone");
      }
      box(bridgeU + 15, bridgeU + 25, v - 5, v + 5, z - 7, z - 5.1, "archRing");
    }
    box(bridgeU - 16, bridgeU + 16, bridgeEastEnd - 9, bridgeEastEnd + 5.5, -16, 1, "sandstone");
    box(bridgeU - 15, bridgeU + 16, bridgeWestTurn - 5.5, bridgeWestTurn + 15, -16, 8, "sandstone");

    for (const [start, end, railing] of [
      [bridgeEastEnd, sofaV - 13, true], [sofaV - 13, sofaV + 13, false],
      [sofaV + 13, bridgeWestTurn - 15, true], [bridgeWestTurn - 15, bridgeWestTurn, false],
    ]) {
      for (let v = start; v < end; v += 7) {
        const far = Math.min(v + 7, end);
        const z = deck((v + far) / 2);
        box(bridgeU - 16, bridgeU + 16, v, far, z - 2.5, z, "bridgeDeck");
        for (const side of [-1, 1]) {
          const edge = bridgeU + side * 16;
          box(edge - .8, edge + .8, v, far, z - 2.7, z - .8, "archRing");
        }
        if (railing) box(bridgeU - 16.7, bridgeU - 13, v, far, z - .4, z + 3.6, "parapet");
        if (railing || start === bridgeWestTurn - 15) {
          box(bridgeU + 13, bridgeU + 16.7, v, far, z - .4, z + 3.6, "parapet");
          box(bridgeU + 16, bridgeU + 17.2, v, far - .7, z + 1.5, z + 3.2, "paleStone");
        }
      }
    }

    // The sixth pier carries the bench and the inscription opposite it.
    const sofaZ = deck(sofaV);
    box(bridgeU - 30, bridgeU - 13, sofaV - 13, sofaV + 13, sofaZ - 3, sofaZ + .1, "bridgeDeck");
    box(bridgeU - 30, bridgeU - 25, sofaV - 13, sofaV + 13, sofaZ, sofaZ + 4, "parapet");
    box(bridgeU - 25, bridgeU - 19, sofaV - 10, sofaV + 10, sofaZ, sofaZ + 2.3, "archRing");
    box(bridgeU + 13, bridgeU + 24, sofaV - 13, sofaV + 13, sofaZ - 3, sofaZ + .1, "bridgeDeck");
    box(bridgeU + 19, bridgeU + 24, sofaV - 10, sofaV + 10, sofaZ, sofaZ + 9, "parapet");
    box(bridgeU + 17.5, bridgeU + 20, sofaV - 6, sofaV + 6, sofaZ + 3.5, sofaZ + 7.6, "inscript");

    // The left-bank ramp turns downstream and drops to the riverside trail.
    box(bridgeU - 15, bridgeU + 16, bridgeWestTurn, bridgeWestTurn + 15, 5, 8, "bridgeDeck");
    box(bridgeU + 13, bridgeU + 16.7, bridgeWestTurn, bridgeWestTurn + 15, 7.5, 11.6, "parapet");
    box(bridgeU - 15, bridgeU + 17, bridgeWestTurn + 12, bridgeWestTurn + 16, 7.5, 11.6, "parapet");
    for (let i = 0; i < 4; i++) {
      const a = rampEnd + 15 + i * 49;
      ogive(a + 4, a + 44, -6.5, rampDeck(a + 24) - 3.2, (lo, hi, bottom) => {
        const top = rampDeck((lo + hi) / 2) - 1.2;
        box(lo, hi, bridgeWestTurn - 14, bridgeWestTurn + 14, bottom, top, "sandstone");
        box(lo, hi, bridgeWestTurn - 15, bridgeWestTurn + 15, bottom, Math.min(top, bottom + 3.1), "archRing");
        box(lo, hi, bridgeWestTurn - 15, bridgeWestTurn + 15, top - 1.3, top, "paleStone");
      });
      box(a - 5, a + 4, bridgeWestTurn - 14, bridgeWestTurn + 14, -14, rampDeck(a), "sandstone");
    }
    for (let u = rampEnd; u < bridgeU - 14; u += 7) {
      const end = Math.min(u + 7, bridgeU - 14);
      const z = rampDeck((u + end) / 2);
      box(u, end, bridgeWestTurn - 14, bridgeWestTurn + 14, z - 2.4, z, "bridgeDeck");
      for (const side of [-1, 1]) {
        const edge = bridgeWestTurn + side * 14.6;
        box(u, end, edge - .8, edge + .8, z - 2.5, z - .9, "archRing");
      }
      if (u >= rampEnd + 14) {
        box(u, end, bridgeWestTurn + 12, bridgeWestTurn + 16, z - .5, z + 3.6, "parapet");
        box(u, end, bridgeWestTurn - 16, bridgeWestTurn - 12, z - .5, z + 3.6, "parapet");
      }
    }
    return {
      asset: {label: "sokolovic-bridge", parts: m.parts, colors, lattice: true, bounds: {radius: 162, height: 35}},
      prop: {label: "sokolovic-bridge", at: [[bridgeU, centerV, unit, drinaHeading, null, 1, base]]},
    };
  }

  function drinaAssets(terrain) {
    const colors = {
      sandstone: ["#a49b86", "#d0c6ae", "#e9dfcb"],
      bridgeDeck: ["#bfb49e", "#e6dcc6", "#f4ecda"],
      parapet: ["#c6bba5", "#efe6d2", "#faf4e6"],
      archRing: ["#807769", "#a99d88", "#ccbea6"],
      paleStone: ["#a39c8d", "#c0b7a2", "#ddd3bd"],
      quayStone: ["#918774", "#b9ac90", "#d1c4aa"],
      inscript: ["#b7a98d", "#d8ccb0", "#efe5cd"],
      plaster: ["#ccc4b2", "#ece4d2", "#faf4e6"],
      hanWall: ["#9a8e78", "#c0b298", "#d8cbb2"],
      terracotta: ["#754a3d", "#a97053", "#c28a6e"],
      darkTile: ["#674b43", "#846859", "#a48370"],
      ochreTile: ["#815a41", "#ad7e5b", "#c79973"],
      tileShade: ["#63483b", "#896b55", "#ad876e"],
      lead: ["#4a5054", "#646c70", "#7e868a"],
      timber: ["#483629", "#604837", "#795d48"],
      dark: ["#2c2e28", "#46443a", "#655e4e"],
      shutter: ["#526055", "#6b7f6c", "#899b87"],
      oak: ["#775a3d", "#9c7b53", "#ba9b71"],
      glass: ["#2d3f4a", "#435a68", "#5f7a8a"],
      trunk: ["#423428", "#584636", "#705946"],
      leafDark: ["#2f4b29", "#44653d", "#5c8054"],
      willowLeaf: ["#385930", "#507446", "#69905e"],
      boatWood: ["#543b29", "#6f4e37", "#8a6449"],
      boatTrim: ["#5c412d", "#7b583e", "#987052"],
      quayCap: ["#9b937f", "#b8ab92", "#ccbfa5"],
    };

    const assets = [];
    const props = [];

    const bridge = sokolovicBridge(colors);
    assets.push(bridge.asset);
    props.push(bridge.prop);

    // The quay wall is built into the bank. Steps interrupt its cap at the landings.
    {
      const m = drinaModel(1.3, 0, 0);
      m.box(-39, 39, -5.5, 4.8, 0, 8.5, "quayStone");
      m.box(-39, 39, -6.2, 5.1, 7.8, 10.4, "quayCap");
      for (const joint of [-26, -7, 17, 32]) {
        m.box(joint - .7, joint + .7, 4.0, 5.1, 2.6, 7.8, "archRing");
      }
      assets.push({label: "quay-wall", parts: m.parts, colors, lattice: true, surface: true, bounds: {radius: 35, height: 12}});
    }
    {
      const m = drinaModel(1.3, 0, 0);
      for (let i = 0; i < 5; i++) {
        m.box(-11, 11, -9 + 5.5 * i, -3 + 5.5 * i, 0, 12 - i * 2.2, i % 2 ? "quayStone" : "sandstone");
      }
      assets.push({label: "quay-steps", parts: m.parts, colors, lattice: true, bounds: {radius: 24, height: 13}});
    }

    // The shops vary in frontage, storey height and roof pitch along the bazaar lane.
    for (const [label, width, depth, eaves, roofHeight, hipped, roofColor] of [
      ["bazaar-row-house", 56, 28, 28, 13, .28, "terracotta"],
      ["bazaar-gable-house", 42, 29, 32, 16, .06, "darkTile"],
      ["bazaar-hip-house", 51, 32, 26, 14, .42, "ochreTile"],
      ["bazaar-shop", 33, 25, 21, 10, .23, "terracotta"],
      ["bazaar-gallery", 54, 29, 39, 17, .35, "darkTile"],
    ]) {
      const m = drinaModel(1.6, 0, 0), {box, rod} = m;
      const ground = label === "bazaar-shop" ? 12 : 13.5;
      box(-width, width, -depth, depth, 0, ground, "hanWall");
      for (const z of [1, 6.2]) {
        for (let x = -width + (z > 2 ? 5 : 0); x < width - 2; x += 12) {
          box(x, Math.min(width, x + 10), depth - .7, depth + 1.1, z, z + 3.8, "quayStone");
        }
        for (let y = -depth + (z > 2 ? 5 : 0); y < depth - 2; y += 12) {
          box(width - .7, width + 1, y, Math.min(depth, y + 10), z, z + 3.8, "quayStone");
        }
      }
      box(-width - 1.6, width + 1.6, -depth - 1.6, depth + 1.6, ground - .5, ground + 2.2, "timber");
      box(-width - 1, width + 1, -depth, depth + 1, ground + 1.6, eaves, "plaster");
      const cols = [];
      for (let u = 13 - width; u < width - 8; u += label === "bazaar-gable-house" ? 18 : 22) cols.push(u);
      for (const x of cols) {
        const sill = Math.max(ground + 2, eaves - 12);
        box(x - 5, x + 5, depth + .1, depth + 2.2, sill - .7, eaves - 2, "timber");
        box(x - 3.4, x + 3.4, depth + 1.2, depth + 3.1, sill, eaves - 3.3, "dark");
        box(x - .9, x + .9, depth + 2.5, depth + 3.5, sill, eaves - 3.3, "oak");
        if (label === "bazaar-gable-house") {
          box(x - 7.4, x - 5, depth + 1.4, depth + 3.4, sill, eaves - 2.5, "shutter");
          box(x + 5, x + 7.4, depth + 1.4, depth + 3.4, sill, eaves - 2.5, "shutter");
        }
        box(x - 7, x + 7, depth -.3, depth + 1.5, 1, ground - 1, "timber");
        box(x - 5, x + 5, depth + 1, depth + 2.8, 2, ground - 2.5, "dark");
        if ((Math.round(x) + width) % 3 !== 0) box(x - 5, x + 5, depth + 1.5, depth + 4, 1.5, 4, "oak");
      }
      for (const side of [-1, 1]) {
        const edge = side * width, sill = Math.max(ground + 2, eaves - 12);
        for (const y of [-depth * .46, depth * .43]) {
          box(edge - 1.2, edge + 1.9, y - 5, y + 5, sill - .7, eaves - 2, "timber");
          box(edge - 2.4, edge + 2.4, y - 3.6, y + 3.6, sill, eaves - 3.3, "dark");
        }
        box(edge - 1.2, edge + 1.8, -5, 5, 1, ground - 1, "timber");
        box(edge - 2.4, edge + 2.4, -3.6, 3.6, 2, ground - 2.1, "dark");
      }
      if (label === "bazaar-row-house" || label === "bazaar-shop") {
        box(-width - .2, width + .2, depth + 1, depth + 5.2, ground - .2, ground + 1.8, "darkTile");
      }
      if (label === "bazaar-gallery") {
        box(-48, 48, depth, depth + 11, ground, ground + 2, "timber");
        for (let x = -44; x <= 44; x += 11) {
          box(x - 1.6, x + 1.6, depth + 7, depth + 10, ground, eaves - 4, "oak");
          box(x - 2, x + 2, depth - 1, depth + 2, 16, 24, "dark");
        }
        box(-47, 47, depth + 7, depth + 10, 20, 22, "timber");
        for (let i = 0; i < 3; i++) {
          box(-49, 49, depth + i * 4, depth + i * 4 + 5, 36 - i * 2, 39 - i * 2, "terracotta");
        }
      }
      box(-width - 3, width + 3, -depth - 3, depth + 3, eaves - 1, eaves + 1.8, "timber");
      for (let step = 0; step < 6; step++) {
        const roofU = width + 3 - width * hipped * step / 5;
        const roofV = depth + 3 - depth * .87 * step / 5;
        const z = eaves + roofHeight * step / 6;
        const top = z + roofHeight / 6;
        box(-roofU, roofU, -roofV, roofV, z, top, roofColor);
        for (let x = -roofU + 4 + step % 2 * 3; x < roofU - 3; x += 8) {
          rod([x, -roofV, top], [x, roofV, top], .8,
            Math.sin(x * .9 + step * 2.7) > .1 ? "tileShade" : roofColor);
        }
      }
      rod([-width * .7, 0, eaves + roofHeight], [width * .7, 0, eaves + roofHeight], 1.6, roofColor);
      box(width * .36, width * .36 + 5, -7, 0, eaves + 6, eaves + roofHeight + 4, "hanWall");
      box(width * .36 - 1, width * .36 + 6, -8, 1, eaves + roofHeight + 2, eaves + roofHeight + 4, "tileShade");
      assets.push({label, parts: m.parts, colors, lattice: true, bounds: {radius: 53, height: Math.ceil((eaves + roofHeight + 6) / 1.6)}});
    }

    // Low market tables along the shop side of the square, clear of the bridge approach.
    for (const [label, cloth] of [["cloth-stall", "terracotta"], ["fruit-stall", "shutter"]]) {
      const m = drinaModel(1.35, 0, 0);
      m.box(-16, 16, -6, 7, 0, 6, "timber");
      m.box(-18, 18, -7, 8, 6, 8, "oak");
      for (const u of [-15, 15]) m.box(u - 1.3, u + 1.3, -6, -3, 0, 19, "timber");
      for (let i = 0; i < 6; i++) {
        const u = -19 + i * 6.4, fabric = i % 2 ? "bridgeDeck" : cloth;
        m.box(u, u + 6.5, -10, 1, 18, 20.5, fabric);
        m.box(u, u + 6.5, 1, 10, 16, 18.5, fabric);
        m.box(u, u + 6.5, 9, 11, 13.5, 18, fabric);
      }
      for (const x of [-10, 0, 10]) m.oval(x, 3, 8, 4.5, 4, 3, x ? "ochreTile" : "leafDark");
      m.taper(21, 4, 0, 8, 3, 5, 1, "oak");
      m.oval(21, 4, 8, 4.3, 4.3, 2.7, cloth);
      assets.push({label, parts: m.parts, colors, lattice: true, bounds: {radius: 23, height: 18}});
    }

    // 4. Sinan-beg Mosque (Prayer Hall & Lead Dome) & Slender Minaret
    {
      const m = drinaModel(1.6, 0, 0), {box, taper, oval, rod} = m;
      box(-50, 50, -36, 36, 0, 10, "sandstone");
      box(-50, 50, -36, 36, 10, 30, "plaster");
      box(-51, 51, -37, 37, 0, 4, "quayStone");
      for (const x of [-43, 43]) {
        box(x - 5, x + 5, 35, 37, 8, 23, "paleStone");
        box(x - 3.6, x + 3.6, 36, 39, 10, 20, "dark");
        box(x - 1.9, x + 1.9, 36, 39, 20, 23, "dark");
      }
      for (const y of [-23, 0, 23]) {
        box(49, 51.5, y - 5.4, y + 5.4, 7, 24, "paleStone");
        box(50.3, 53, y - 3.5, y + 3.5, 9, 20, "dark");
        box(50.3, 53, y - 1.8, y + 1.8, 20, 23.7, "dark");
      }
      box(-32, 32, 34, 41, 0, 26, "sandstone");
      box(-13.8, 13.8, 40, 42.8, 1, 16, "paleStone");
      box(-10, 10, 41.5, 44, 2, 14, "dark");
      box(-7, 7, 41.5, 44, 14, 17, "dark");
      box(-4, 4, 41.5, 44, 17, 20.5, "dark");
      for (const x of [-25, 25]) {
        box(x - 2.7, x + 2.7, 40, 44, 2, 24, "paleStone");
        box(x - 4, x + 4, 40, 44, 1, 4, "archRing");
      }
      box(-34, 34, 33, 43, 24, 27, "archRing");
      box(-51.3, 51.3, -37.3, 37.3, 27.5, 30.6, "paleStone");
      taper(0, 0, 30, 5.5, 29, 27, 1.0, "sandstone");
      for (const [x, y] of [[19, 17], [24, 4], [4, 24], [-17, 19]]) rod([x, y, 32], [x, y, 35], 1.7, "archRing");
      oval(0, 0, 35.5, 25, 25, 10, "lead");
      taper(0, 0, 44.5, 4, 3, .8, 1, "inscript");
      assets.push({label: "sinan-mosque", parts: m.parts, colors, lattice: true, bounds: {radius: 48, height: 36}});
    }
    {
      const m = drinaModel(1.4, 0, 0);
      m.box(-9, 9, -9, 9, 0, 16, "sandstone");
      m.box(-3, 3, 8.1, 10.7, 1, 11, "dark");
      m.box(8.2, 10.6, -3, 3, 4, 11, "dark");
      m.taper(0, 0, 16, 38, 7.8, 5.5, 1.0, "plaster");
      for (const z of [22, 38]) m.box(-1.5, 1.5, 6, 8.2, z, z + 5, "archRing");
      m.taper(0, 0, 51.8, 2.2, 7.8, 8.8, 1, "archRing");
      m.taper(0, 0, 53.5, 4, 8.8, 8.8, 1.0, "sandstone");
      m.taper(0, 0, 57.5, 6.5, 5.0, 4.4, 1.0, "plaster");
      m.taper(0, 0, 64, 11.5, 4.4, 0.8, 1.0, "lead");
      assets.push({label: "sinan-minaret", parts: m.parts, colors, lattice: true, bounds: {radius: 16, height: 60}});
    }

    // 5. Drina Canyon Slope Broadleaf Tree
    {
      const m = drinaModel(1.25, 0, 0);
      m.taper(0, 0, 0, 22, 3.5, 2.2, 1.0, "trunk");
      m.oval(-4, 2, 23, 14, 11, 8, "leafDark");
      m.oval(8, -4, 27, 10, 11, 8, "leafDark");
      m.oval(-7, 6, 29, 9, 8, 7, "willowLeaf");
      m.oval(3, 1, 33, 10, 10, 6, "willowLeaf");
      assets.push({label: "canyon-broadleaf", parts: m.parts, colors, bounds: {radius: 20, height: 36}});
    }

    // 6. Riverside Quay Willow Tree
    {
      const m = drinaModel(1.15, 0, 0);
      m.taper(0, 0, 0, 11, 2.6, 1.8, 1.0, "trunk");
      m.oval(0, 0, 12.5, 9.5, 8, 5, "willowLeaf");
      m.oval(-6, 2, 10, 6.5, 5.8, 5, "leafDark");
      m.oval(5, -3, 10.8, 6.8, 5, 5, "willowLeaf");
      assets.push({label: "river-willow", parts: m.parts, colors, bounds: {radius: 14, height: 22}});
    }

    // 7. Drina Wooden Boats
    {
      const m = drinaModel(1.4, 0, 0), {box, rod} = m;
      for (let i = 0; i < 12; i++) {
        const a = -46 + i * 92 / 12, b = a + 92 / 12 + .3;
        const t = (a + b) / 92, half = 12.4 * Math.sqrt(Math.max(.07, 1 - t * t));
        box(a, b, -half * .78, half * .78, 0, 3.7, "boatWood");
        box(a, b, -half, half, 2.7, 5.3, "boatTrim");
        box(a, b, -half, -half + 2, 5, 7.8, "oak");
        box(a, b, half - 2, half, 5, 7.8, "oak");
        box(a, b, -half + 2, half - 2, 4.7, 5.5, "boatWood");
      }
      for (const bx of [-22, 0, 22]) {
        box(bx - 2.2, bx + 2.2, -10, 10, 5.2, 7, "oak");
      }
      rod([-18, -5, 7], [14, 7, 8.1], 1.1, "boatTrim");
      box(12, 24, 5.5, 8.5, 7, 9, "oak");
      assets.push({label: "drina-boat", parts: m.parts, colors, lattice: true, bounds: {radius: 40, height: 10}});
    }

    // 8. Ivo Andrić Višegrad Monument behind Ally Fort (u=1078)
    {
      const m = drinaModel(1.3, 0, 0), {box, oval} = m;
      box(-16, 16, -16, 16, 0, 3, "sandstone");
      box(-13, 13, -13, 13, 3, 5.4, "paleStone");
      box(-10, 10, -10, 10, 5.4, 16, "plaster");
      box(-5, 5, 9.6, 10.8, 9, 13, "archRing");
      box(9.6, 10.8, -5, 5, 9, 13, "archRing");
      box(-11, 11, -11, 11, 15, 17.4, "inscript");
      oval(0, 0, 19.4, 7, 4.3, 3.4, "timber");
      oval(0, 0, 25, 3.6, 3.2, 4.7, "timber");
      assets.push({label: "andric-monument", parts: m.parts, colors, lattice: true, bounds: {radius: 22, height: 24}});
    }

    const slopeColors = {
      leafDark: colors.leafDark,
      willowLeaf: colors.willowLeaf,
      ledgeDark: ["#696b5e", "#858777", "#969886"],
      ledgeStone: ["#858679", "#a19e8c", "#b0ad99"],
      grassBlade: ["#626b48", "#768159", "#8b946a"],
    };
    {
      // Thin, staggered layers of rock where the hillside breaks through the soil.
      const m = drinaModel(1.3, 0, 0);
      m.box(-25, 20, -8, 8, 0, 4.7, "ledgeDark", 2.6);
      m.box(-20, 15, -7, 7, 2.9, 6.5, "ledgeStone", 2.5);
      m.box(-7, 18, -5, 4, 5.3, 8.1, "ledgeStone", 1.8);
      m.box(-30, -20, -3, 4, 0, 3.6, "ledgeStone", 1.6);
      assets.push({label: "bank-ledge", parts: m.parts, colors: slopeColors, lattice: true, surface: true,
        bounds: {radius: 28, height: 10}});
    }
    {
      const m = drinaModel(1.1, 0, 0);
      m.oval(-7, 2, 2, 8, 5, 3.2, "leafDark");
      m.oval(-2, -1, 4, 7.3, 5, 3.9, "willowLeaf");
      m.oval(6, 1, 3.3, 8, 5.5, 3.7, "leafDark");
      m.oval(12, -2, 2.1, 6, 3.3, 2.6, "grassBlade");
      assets.push({label: "bank-scrub", parts: m.parts, colors: slopeColors, lattice: true, surface: true,
        bounds: {radius: 20, height: 11}});
    }
    {
      const m = drinaModel(.9, 0, 0);
      m.box(-12, -8, -1.1, 1.2, 0, 1.8, "grassBlade");
      m.box(-6, 1, -.8, 2.2, 0, 2.2, "grassBlade");
      m.box(3, 6.6, -1.9, .5, 0, 1.55, "willowLeaf");
      m.box(8, 10.8, -.4, 1.5, 0, 1.5, "grassBlade");
      assets.push({label: "quay-grass", parts: m.parts, colors: slopeColors, lattice: true, surface: true,
        bounds: {radius: 16, height: 4}});
    }

    for (const u of [-603, -489, -375, -245, -139, -26, 75, 202, 312, 409, 565, 663, 833, 943, 1042, 1167, 1277, 1392, 1510]) {
      props.push({label: "quay-wall", at: [[u, terrain.upperQuayEdge(u) - 2, 1.3, drinaHeading, null, 1, -9]]});
    }
    for (const u of [132, 767]) {
      props.push({label: "quay-steps", at: [[u, terrain.upperQuayEdge(u) + 4, 1.3, drinaHeading, null, 1, -11]]});
    }
    props.push({label: "drina-boat", at: [[280, 331, 1.4, drinaHeading, null, 1, -10]]});
    props.push({label: "drina-boat", at: [[727.5, 325, 1.4, drinaHeading, null, 1.06, -10]]});
    for (const [label, bu, bv, pu] of [["west-boat-line", 320, 331, 309], ["east-boat-line", 768, 325, 767]]) {
      const pv = terrain.upperQuayEdge(pu), u = (bu + pu) / 2, v = (bv + pv) / 2;
      const m = drinaModel(1, u, v);
      m.rod([bu, bv, 7.5], [pu, pv, 13.5], 1, "boatTrim");
      m.box(pu - 2.7, pu + 2.7, pv - 2.7, pv + 2.7, 10, 14, "quayCap");
      assets.push({label, parts: m.parts, colors, lattice: true, surface: true, bounds: {radius: 63, height: 16}});
      props.push({label, at: [[u, v, 1, drinaHeading, null, 1, -10]]});
    }
    for (const [wu, wv] of [[-35, 231], [310, 228], [620, 232], [810, 232], [965, 228], [1099, 239], [1220, 229]]) {
      props.push({label: "river-willow", at: [[wu, wv, 1.15, drinaHeading, null, 1, terrain.elevation(wu, wv)]]});
    }

    for (const [label, u, v, size] of [
      ["bazaar-shop", 66, -303, 1.4], ["bazaar-row-house", 205, -295, 1.6],
      ["bazaar-gable-house", 347, -301, 1.6], ["bazaar-hip-house", 677, -297, 1.6],
      ["bazaar-gallery", 825, -304, 1.5], ["bazaar-shop", 948, -296, 1.47],
      ["bazaar-gable-house", 1050, -330, 1.35],
    ]) {
      props.push({label, at: [[u, v, size, drinaHeading, null, 1, terrain.elevation(u, v)]]});
    }
    props.push({label: "sinan-mosque", at: [[495, -304, 1.6, drinaHeading, null, 1, 8]]});
    props.push({label: "sinan-minaret", at: [[557, -331, 1.4, drinaHeading, null, 1, 8]]});
    for (const [label, u, v, size] of [
      ["cloth-stall", 206, -215, 1.42], ["fruit-stall", 259, -216, 1.25],
      ["fruit-stall", 634, -217, 1.38], ["cloth-stall", 681, -216, 1.23],
      ["cloth-stall", 930, -214, 1.29],
      ["canyon-broadleaf", 311, -219, .87], ["canyon-broadleaf", 414, -223, 1.03],
      ["canyon-broadleaf", 574, -224, .95], ["canyon-broadleaf", 890, -217, .79],
      ["canyon-broadleaf", 1006, -222, .93],
    ]) {
      props.push({label, at: [[u, v, size, drinaHeading, null, 1, terrain.elevation(u, v)]]});
    }
    for (const [tu, tv, sz] of [
      [90, -397, 1.2], [240, -385, 1.43], [393, -410, 1.02], [685, -385, 1.25], [880, -376, 1.35],
      [1010, -393, 1.31], [1090, -373, 1.04], [375, -475, 1.28], [514, -480, 1.38],
      [610, -490, 1.28], [758, -468, 1.35], [830, -475, 1.14], [975, -487, 1.5], [1130, -477, 1.28],
      [184, 767, 1.15], [319, 820, 1.44], [524, 834, 1.35], [589, 781, 1.18], [643, 842, 1.48],
      [683, 797, 1.09], [745, 875, 1.37], [830, 879, 1.32], [899, 817, 1.15],
    ]) {
      props.push({label: "canyon-broadleaf", at: [[tu, tv, sz, drinaHeading, null, 1, terrain.elevation(tu, tv)]]});
    }

    // Mixed crowns rise in three groups behind the bazaar and the mosque.
    props.push({label: "canyon-broadleaf", at: [
      [332, -406, .86, -10], [346, -443, 1.57, 18], [365, -420, 1.02, -12],
      [412, -445, 1.56, 10], [431, -420, 1.16, 0], [450, -454, .89, -19], [478, -435, 1.3, 12],
      [565, -428, 1.04, -12], [585, -456, 1.5, 0], [622, -428, 1.72, 17],
      [649, -468, 1.13, 0], [674, -429, 1.48, -10], [697, -465, 1.34, 12], [725, -421, .98, 7],
      [844, -424, .86, 12], [866, -454, 1.53, 0], [901, -415, 1.19, -11], [917, -447, 1.65, 9],
      [944, -416, .94, -10], [977, -431, 1.45, 0], [1006, -459, 1.06, -13], [1040, -423, 1.34, 0],
    ].map(([u, v, size, angle]) => [u, v, size, drinaHeading + angle, null, 1, terrain.elevation(u, v)])});

    for (const [label, sink, places] of [
      ["bank-ledge", 2, [
        [34, 761, 1.1, -9], [103, 813, 1.58, 11], [278, 803, 1.3, -11], [327, 795, 1.35, 6],
        [377, 814, 1.62, -13], [426, 802, 1.3, 11], [455, 845, 1.55, -4], [552, 860, 1.6, 14],
        [583, 887, 1.27, -5], [681, 850, 1.48, -9], [718, 860, 1.46, 9], [902, 772, 1.38, 8],
        [390, -414, 1.03, -8], [603, -410, 1.09, 9], [715, -437, 1.2, -13], [919, -401, 1.19, 7],
      ]],
      ["bank-scrub", .8, [
        [27, 771, 1.03, 0], [56, 786, 1.24, -9], [86, 811, 1.16, 13], [131, 826, 1.3, -11],
        [258, 787, .95, 14], [294, 830, 1.09, -4], [344, 809, 1.21, 10], [356, 848, 1.1, 15],
        [394, 811, 1.17, -13], [434, 836, 1.33, 4], [461, 797, .94, 9], [478, 858, 1.31, 14],
        [516, 840, .99, 5], [538, 880, 1.16, -9], [575, 870, 1.33, 11], [609, 852, 1.07, -13],
        [663, 835, 1.1, -4], [695, 862, 1.27, 8], [735, 837, 1.22, -13],
        [869, 774, .91, 8], [918, 795, 1.24, 7], [943, 781, .99, -11],
      ]],
    ]) {
      props.push({label, at: places.map(([u, v, size, angle]) => [u, v, size, drinaHeading + angle, null, 1,
        terrain.elevation(u, v) - sink])});
    }

    props.push({label: "quay-grass", at: [
      [-103, 8], [-43, 10], [24, 11], [65, 8], [206, 9], [246, 12], [284, 10], [335, 8], [393, 10],
      [568, 10], [612, 8], [680, 11], [715, 9], [845, 11], [895, 10], [939, 8], [998, 12], [1091, 9],
    ].map(([u, setback]) => {
      const v = terrain.upperQuayEdge(u) - setback;
      return [u, v, .79, drinaHeading, null, 1, terrain.elevation(u, v)];
    })});

    // Andrić Višegrad Monument behind Ally Fort (u=1078)
    props.push({label: "andric-monument", at: [[1078, 0, 1.3, drinaHeading, null, 1, 0]]});

    return {assets, props};
  }

  function drinaFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
      "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const palettes = new Map();
    function paint(parts, colors) {
      if (!colors) return {parts};
      if (!palettes.has(colors)) {
        const entries = Object.entries(colors);
        if (entries.length > slots.length) throw new RangeError("ソコロヴィッチ橋戦場の色数が上限を超えました");
        const names = new Map(entries.map(([name], i) => [name, slots[i]]));
        const pixels = [0];
        for (const [, ramp] of entries) for (const hex of ramp) {
          const rgb = Number.parseInt(hex.slice(1), 16);
          pixels.push((0xff000000 | (rgb & 255) << 16 | rgb & 0xff00 | rgb >>> 16) >>> 0);
        }
        palettes.set(colors, {names, pixels});
      }
      const {names, pixels} = palettes.get(colors);
      return {parts: parts.map(part => part.replace(/\S+$/, name => names.get(name) ?? name)), pixelColors: pixels};
    }
    const models = new Map(assets.map(asset => [asset.label, {...asset, ...paint(asset.parts, asset.colors), frames: new Map()}]));
    function frame(label, angle, size, stretch = 1) {
      const item = models.get(label);
      if (!item) return fallback(label, angle, size, stretch);
      const pixel = item.lattice ? 1.25 : 1.55;
      const resolution = Math.max(0.125, Math.min(1.6, Math.round(size / pixel * 8) / 8));
      const key = `${angle}/${resolution}/${stretch}`;
      if (!item.frames.has(key)) {
        const bounds = {
          radius: Math.ceil((item.bounds?.radius ?? 35) * resolution * Math.max(1, stretch)) + 2,
          height: Math.ceil((item.bounds?.height ?? 63) * resolution) + 2,
        };
        const volume = renderer.sculpt(item.parts.join(";"), resolution, stretch, bounds);
        const canvas = document.createElement("canvas");
        const depth = renderer.drawStack(canvas, {...volume, pixelColors: item.pixelColors}, angle, {depth: true, surface: item.surface});
        const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
        item.frames.set(key, {canvas, depth, pixels, resolution, angle, x: volume.frameHalf, y: volume.floor});
      }
      return item.frames.get(key);
    }
    return {frame, paint, models};
  }

  function drinaFortStamp(renderer, camera, fort, paint) {
    const yaw = camera.heading * Math.PI / 180, du = fort.u - fort.sill, dv = fort.v;
    const side = -du * Math.sin(yaw) - dv * Math.cos(yaw);
    const depth = (du * Math.cos(yaw) - dv * Math.sin(yaw)) * camera.pitch;
    const {parts, pixelColors} = paint(fort.parts, fort.colors);
    const volume = renderer.sculpt(parts.join(";"), 1, 1, fort.bounds);
    const canvas = document.createElement("canvas");
    renderer.drawStack(canvas, {...volume, pixelColors}, camera.heading);
    return (ctx, x, y, scale) => {
      const pixel = fort.unit * scale;
      ctx.drawImage(canvas, Math.round(x + side * scale - volume.frameHalf * pixel),
        Math.round(y + depth * scale - volume.floor * pixel),
        Math.round(canvas.width * pixel), Math.round(canvas.height * pixel));
    };
  }

  function drinaWaterMotion(ground, camera) {
    const yaw = camera.heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const {pitch} = camera;
    const frac = x => x - Math.floor(x);
    const waterZ = ground.elevation(500, 280);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(ctx, view);
      const {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#b9e8df";
      for (let i = 0; i < 148; i++) {
        const wu = -640 + 2400 * frac(i * 0.618 - seconds * 0.027);
        const wv = 268 + 900 * frac(i * 0.371);
        for (let k = 0; k < 5; k++) {
          const x = Math.round(width / 2 + (-(wu + k * 2.6 - 500) * sin - wv * cos) * scale);
          const y = Math.round(middle + (((wu + k * 2.6 - 500) * cos - wv * sin) * pitch - waterZ) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask[y * width + x]) continue;
          ctx.globalAlpha = 0.45 * Math.sin(Math.PI * (k + 0.5) / 5);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const fort = visegradGatehouse();
  const {terrain} = drinaTerrain();

  registerRegionalField({
    country: "eu",
    id: 37,
    key: "bosnia",
    place: "ボスニア・ヘルツェゴビナ",
    name: "ヴィシェグラード・ソコロヴィッチ橋とドリナ川",
    site: "スルプスカ共和国ヴィシェグラード市、メフメド・パシャ・ソコロヴィッチ橋右岸広場とドリナ川",
    landmark: "ドリナ川右岸橋詰・クルス監視塔を背負うキャラバン石門",
    description: "白漆喰チャルダクと赤茶瓦屋根のキャラバン門を出ると、ドリナ川右岸の石畳の街路が橋詰に通じる。横道は、商家とシナン・ベグ・モスクが立つ段丘へ上り、川側では石段を下ってヤナギが並ぶ河畔歩道へ続く。翡翠色の流れを渡るソコロヴィッチ橋には11連の尖頭アーチと中央のソファ（石の長椅子と碑文壁）があり、西の左岸で直角に曲がり、坂を下って岩肌に沿う道へつながる。画角に合わせて左岸の取付路と河畔道までの距離を縮めた。",
    sources: [
      ["UNESCO World Heritage・Mehmed Paša Sokolović Bridge in Višegrad", "https://whc.unesco.org/en/list/1260"],
      ["ICOMOS・ヴィシェグラード橋と左岸取付路の評価書", "https://whc.unesco.org/archive/advisory_body_evaluation/1260.pdf#page=1"],
      ["ヴィシェグラード市・ドリナ川沿いの石道と石段（河岸整備資料）", "https://opstinavisegrad.com/wp-content/uploads/2025/04/Kontrolna-lista-za-ESMP-%E2%80%93-Pontonsko-pristaniste-sa-pristupnim-mostom-na-obali-Drine-Opstina-VISEGRAD-projekat-SDIP.pdf#page=4"],
      ["Geoportal Republike Srpske / OpenStreetMap Višegrad", "https://geoportal.rgurs.org/"],
      ["Copernicus DEM GLO-30・Drina Gorge 地形標高照合", "https://doi.org/10.5270/esa-c5d3d65"],
    ],
    terrain,
    fort: fort.parts,
    fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const camera = art.camera;
      const ground = terrain.build(renderer, camera);
      const {assets, props} = drinaAssets(terrain);
      const {frame, paint, models} = drinaFrames(renderer, sceneryFrame, assets);
      let baseZ;
      const support = {...ground, elevation(u, v) { return baseZ ?? ground.elevation(u, v); }};
      const scene = createFieldScenery(support, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, item.angle ?? camera.heading, item.surface);
      for (const prop of props) for (const [pu, pv, size, angle = prop.angle ?? camera.heading, motion = prop.motion, stretch, z] of prop.at) {
        baseZ = z;
        scene.place(prop.label, pu, pv, size, angle, motion, stretch);
      }
      baseZ = undefined;
      const water = drinaWaterMotion(ground, camera);
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        hasMotion: true,
        paintMotion(ctx, view, seconds) {
          water(ctx, view, seconds);
          scene.paintMotion(ctx, view, seconds);
        },
        drawEnemyFort: drinaFortStamp(renderer, camera, fort, paint),
      };
    },
  });

})();
