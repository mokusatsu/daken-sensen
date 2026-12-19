"use strict";

const newspaperForms = [
  [
    "l -3 2 9 3 2 9 8 deep", "r -4 2 9 6 2 x steel", "r 4 2 9 6 2 x steel",
    "a 5 3 9 8 0 19 2 red", "e 0 1 23 9 8 10 iv", "f 0 24 4 grin",
    "b 0 -6 26 13 5 8 4 red", "b 0 -9 27 12 3 5 2 tea",
    "l -8 -5 27 -13 -8 42 4.5 ash", "l -8 -5 27 -13 -8 42 3.5 iv",
    "r -13 -8 42 2.7 1.2 z lil", "l 4 -7 27 10 -9 39 5 ash", "l 4 -7 27 10 -9 39 4 iv",
    "r 10 -9 39 3 1.2 z slate", "l -6 8 19 6 8 29 1.5 red", "k 9 3 19 3 3 4 iv",
  ],
  [
    "l -14 -2 11 14 -2 11 10 ash", "k 15 -2 11 4 10 10 deep",
    "r -18 -2 11 7 2 x iv", "r 18 -2 11 7 2 x iv", "k 18 -2 11 2 3 3 red",
    "b 0 -1 19 17 9 5 4 red", "e 0 7 19 10 6 8 iv", "f 0 19 4 grin",
    "k 16 1 24 5 6 5 steel", "a 15 -2 21 15 -9 34 2.5 deep",
    "l -17 -10 31 17 -10 31 6 ash", "l -17 -10 31 17 -10 31 4.5 iv",
    "b 0 -8 40 15 2 10 1 iv", "b 0 -5 46 12 1 2 1 red",
    "b -8 -5 39 4 1 4 1 slate", "b 5 -5 41 5 1 1 1 ink", "b 5 -5 37 5 1 1 1 slate",
    "b 0 -5 33 12 1 1 1 tea", "l -15 -9 50 15 -9 50 3.5 ash",
    "l -15 -9 50 15 -9 50 2.6 iv", "r 16 -9 50 2 1 x slate",
  ],
].map(parts => parts.join(";"));

function evolutionSprites(unit, renderer) {
  const base = renderer.spriteFor(unit);
  const sprites = [base, ...[1, 2].map(stage => renderer.spriteFor(evolvedModel(unit, stage, base)))];
  const frameHalf = Math.max(...sprites.map(sprite => sprite.frameHalf));
  const floor = Math.max(...sprites.map(sprite => sprite.floor));
  const frameHeight = floor + Math.max(...sprites.map(sprite => sprite.frameHeight - sprite.floor));
  return sprites.map(sprite => ({...sprite, frameHalf, floor, frameHeight}));
}

function evolvedModel(unit, stage, base) {
  if (!stage) return unit;
  const line = CharacterEvolution.lines[unit.id - 1];
  if (unit.evolutionRecipes) {
    return {...unit, name: line.names[stage-1], recipe: unit.evolutionRecipes[stage-1]};
  }
  const {motif, path, main, trim} = line;
  const final = stage === 2;
  if (motif === "press") {
    const recipe = newspaperForms[stage-1];
    const body = final ? {recipe:recipe.split(";").slice(5,9).join(";"), origin:[0,0,14]} : undefined;
    return {...unit, name: line.names[stage-1], recipe, travel:"roll", inheritedBody:body};
  }
  const body = EvolutionBodies.build(unit, line, stage, base, final);
  if (body) return body;
  const growth = path === "stout" ? .13 : path === "round" ? .10 : .07;
  const scale = Math.max(1, Math.min(1 + growth * stage, 34 / Math.max(base.halfWidth, base.halfDepth), 58 / (base.count - 1)));
  const shapes = [];
  const faces = [];
  let faceHeight = 15;
  let feet;
  for (const command of unit.recipe.split(";")) {
    const [op, ...args] = command.trim().split(/\s+/);
    const style = args.pop();
    const grown = args.map((token, i) => {
      if (op === "t" && i === 6 || op === "r" && i === 5) return token;
      return Number((Number(token) * scale).toFixed(2));
    });
    if (op === "f") {
      faceHeight = Number(args[1]);
      faces.push([op, ...grown, path === "stout" ? (final ? "fierce" : "stern") : style].join(" "));
    } else shapes.push([op, ...grown, style].join(" "));
    if (!feet && op === "k" && Number(args[2]) <= 5 && style !== "void") feet = {x: grown[0], y: grown[1], color: style};
  }

  const inheritedBody = final ? {recipe:[...shapes,...faces].join(";"), origin:[0,0,0]} : undefined;
  // 顔の高さで胴を横切る断面から、飾りが本体につながる位置を求める。
  const layer = Math.min(base.count - 1, Math.max(0, Math.round(faceHeight)));
  let radius = 0;
  let front = 0;
  for (let y = -base.halfDepth; y <= base.halfDepth; y++) {
    for (let x = -base.halfWidth; x <= base.halfWidth; x++) {
      if (base.data[layer * base.area + (y + base.halfDepth) * base.width + x + base.halfWidth]) {
        radius = Math.max(radius, Math.abs(x));
        if (Math.abs(x) <= 2) front = Math.max(front, y);
      }
    }
  }
  const w = Math.max(6, Math.min(18, Math.round(radius * scale) - 1));
  const d = Math.max(4, Math.min(15, Math.round(front * scale) - 2));
  const z = Math.max(10, Math.min(36, Math.round(faceHeight * scale) + 3));
  const top = Math.min(49, Math.round((base.count - 1) * scale) - 2);
  const crown = Math.max(z + 3, Math.min(top, z + 18));
  const rim = Math.max(w+2, Math.min(23, Math.round(base.halfWidth * scale)));
  const size = final ? 8 : 5;
  const add = (...tokens) => shapes.push(tokens.join(" "));
  const inheritedTools=final ? {} : undefined;
  function retainTool(key,start,origin,radius) {
    if (final && (!inheritedTools[key] || radius>inheritedTools[key].radius)) {
      inheritedTools[key]={recipe:shapes.slice(start).join(";"),origin,radius};
    }
  }
  const boxPair = (x, y, h, rx, ry, rz, round, color) => {
    for (const sign of [-1, 1]) add("b", sign*x, y, h, rx, ry, rz, round, color);
  };
  const gems = (x, y, h, rx, ry, rz, color) => {
    for (const sign of [-1, 1]) add("v", sign*x, y, h, rx, ry, rz, color);
  };
  const flower = (x, y, h, r) => {
    const start=shapes.length;
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      add("e", x + Math.round(r * Math.sin(angle)), y, h + Math.round(r * Math.cos(angle)), r-1, 2.5, r-1, main);
    }
    add("e", x, y+2, h, r-1, 2, r-1, trim);
    retainTool("flower",start,[x,y,h],r);
  };
  const star = (x, y, h, r) => {
    const start=shapes.length;
    add("v", x, y, h, r, 3, r+2, trim);
    add("v", x, y, h, r+2, 2, r-1, trim);
    add("e", x, y+2, h, 2, 1.5, 2, "iv");
    retainTool("star",start,[x,y,h],r);
  };
  const bell = (x, y, h, r) => {
    const start=shapes.length;
    add("t", x, y, h, r+3, r, r*.48, .85, main);
    add("r", x, y, h, r, 1.8, "z", trim);
    add("e", x, y, h-2, 2.5, 2.5, 3, trim);
    retainTool("bell",start,[x,y,h],r);
  };

  if (path === "stout") {
    // 肩の付け根と前腕に厚みを持たせる。元の持ち物と顔の前は空ける。
    add("a", w-3, -1, z+1, w+4, 1, z-4, final ? 6 : 3, main);
    if (final) {
      boxPair(w+3, 2, z-4, 6, 6, 5, 2, main);
      boxPair(w+4, 5, z-5, 4, 3, 2, 1, trim);
    }
    if (feet && ["stride", "hop"].includes(unit.travel)) {
      const stance = Math.min(23, Math.abs(feet.x) + stage*2);
      add("a", feet.x, feet.y, 8+stage, stance, feet.y+1, 3, 2+stage, feet.color);
      boxPair(stance, feet.y+2, 3, 3+stage, 4+stage, 3, 2, feet.color);
    }
  }
  switch (motif) {
    case "cornet":
      shapes.length = faces.length = 0;
      if (!final) {
        add("k", 6, 2, 3, 4, 5, 3, "tea");
        add("b", -4, -4, 19, 13, 4, 14, 4, "wood");
        add("b", -2, 0, 17, 14, 3, 11, 3, "berry");
        add("k", 11, 1, 20, 5, 3, 8, "iv");
        add("b", 3, 5, 17, 12, 4, 13, 4, "tea");
        add("b", 3, 8, 17, 9, 2, 10, 4, "tan");
        add("k", 7, 4, 27, 6, 4, 5, "tea");
        add("e", -10, -2, 30, 5, 4, 5, "red");
        add("f", 3, 18, 4, "wink");
      } else {
        add("k", 8, 4, 3, 5, 5, 3, "tea");
        add("l", -14, -7, 9, 10, 4, 21, 9, "tea");
        for (const [x,y,h,r] of [[-19,-8,10,6],[-11,-6,12,9],[-3,-3,15,12],[5,0,19,14],[11,3,22,15]]) {
          add("e", x, y, h, r*.70, r, r, "tea");
          add("e", x+1, y, h+2, r*.53, r*.91, r*.85, "tan");
        }
        add("e", 12, 10, 22, 10, 7, 11, "iv");
        add("e", 15, 9, 33, 5, 4, 5, "pink");
        add("l", -15, -7, 9, -22, -3, 16, 4, "tea");
        add("f", 12, 23, 4, "grin");
      }
      break;
    case "caps": {
      const cap = (x,y,baseZ,h,r,color) => {
        add("l", x*.72, y, baseZ, x, y, h, Math.max(3,r*.28), "iv");
        add("e", x, y, h, r, r*.77, 3, "tan");
        add("e", x, y, h+2, r, r*.78, r*.48, color);
        add("e", x-3, y+2, h+r*.45, 3, 3, 2, "iv");
      };
      if (final) {
        cap(-21, -2, 6, 20, 12, "red");
        cap(20, -6, 6, 28, 12, "clay");
        cap(-1, -3, 22, 43, 21, "sun");
        add("e", 9, -1, 51, 3, 3, 3, "ice");
      } else cap(-20, 0, 6, 19, 12, "red");
      break;
    }
    case "turnip": {
      const baby = (x,h) => {
        const start=shapes.length;
        add("l",x*.45,0,9,x,2,h,2,"moss");
        add("e",x,3,h,8,7,8,"iv");
        add("v",x,3,h-6,4,4,6,"iv");
        add("l",x,2,h+6,x-4,2,h+13,2,"moss");
        add("e",x-5,2,h+13,5,3,3,"lime");
        add("f",x,h+1,2,"doze");
        retainTool("root",start,[x,3,h],8);
      };
      baby(-19,11);
      if (final) {
        baby(19,11);
        add("l",0,-1,z,0,-1,43,3,"moss");
        add("k",8,-2,39,9,4,3,"lime");
        for (const [x,h] of [[0,50],[-6,45],[6,45],[-4,39],[4,39]]) add("e",x,1,h,5,3,5,"pink");
        add("e",0,4,44,4,2,4,"gold");
      }
      break;
    }
    case "parasol": {
      const umbrella = (x,h,r) => {
        add("l",x*.65,-1,8,x,-1,h,2.5,"wood");
        add("t",x,-1,h,7,r,2,.85,"moss");
        add("e",x,-1,h+6,3,3,3,"lime");
      };
      umbrella(-20,final ? 27 : 24,12);
      if (final) {
        umbrella(19,24,12);
        umbrella(0,44,22);
        add("k",18,1,28,4,3,4,"pink");
      }
      break;
    }
    case "seal":
      boxPair(w+2, 2, z-3, size, 7+stage, 4+stage, 2, main);
      boxPair(w+2, 2, z-6, size, 8+stage, 2, 1, "iv");
      add("b", 0, -5, z+5, w+4, 5, 3, 1, main);
      if (final) {
        add("r",0,-4,Math.min(49,top+4),10,3,"y",trim);
        add("b",0,-4,crown-2,12,5,3,2,trim);
        boxPair(w+3,2,z+3,6,7,3,1,main);
      } else add("b",0,0,top,12,5,3,2,trim);
      break;
    case "wall":
      if (!final) {
        add("b", -rim, 4, z+2, 7, 4, 12, 2, main);
        add("b", -rim, 8, z+3, 6, 2, 2, 1, trim);
        add("v", -rim, 5, z+13, 7, 4, 5, trim);
      } else {
        boxPair(rim+1, 0, z+4, 7, 8, 13, 2, main);
        boxPair(rim+1, 1, z+18, 8, 8, 3, 1, trim);
        for (const x of [rim-4,rim+5]) boxPair(x, 3, z+22, 2, 5, 3, 1, main);
        add("b", 0, -5, z+11, rim+2, 4, 4, 1, main);
        boxPair(rim+1, 8, z+7, 2, 1.5, 4, 1, "deep");
      }
      break;
    case "case":
      if (!final) {
        add("b", -rim, -1, z+3, 8, 6, 8, 3, main);
        add("b", -rim, 5, z+3, 3, 2, 3, 1, trim);
        add("r", -rim, -1, z+11, 5, 2, "y", trim);
      } else {
        const high = Math.min(47, top+3);
        boxPair(w+1,-2,z-2, 8,7,8,3,main);
        add("b", 0,-4,high, rim,9,5,3,main);
        add("b", 2,-3,high+8, rim-4,7,4,2,main);
        boxPair(rim-5,-3,high, 2,10,6,1,trim);
        add("r", 3,-3,high+12, 4,1.8,"y",trim);
      }
      break;
    case "runner":
      add("a",w-2,-2,z-3, rim+2,3,7,4,main);
      boxPair(rim+2,4,5,4,9+stage,3,2,trim);
      if (!final) {
        add("b",-rim-2,1,9,4,7,4,2,main);
        add("r",-rim-4,0,7,5,2,"x",trim);
      } else {
        add("a",w-2,-3,z, rim+2,-12,crown+4,4,main);
        add("b",0,-12,crown+5,rim+7,6,2,1,trim);
        gems(rim+5,-12,crown+7,4,7,6,main);
      }
      break;
    case "plumes":
    case "fan":
      if (!final) {
        const x = motif === "fan" ? -rim-2 : -rim-1;
        add("l",-3,-3,z-4,x,-4,crown+3,4,main);
        add("v",x,-4,crown+2,7,3,10,main);
        add("l",x+2,-1,crown-3,x-2,-1,crown+6,1.5,trim);
        add("l",-1,-4,z,4,-7,crown+3,3,main);
      } else {
        const tip = Math.min(30,rim+10);
        for (const sign of [-1,1]) {
          add("l",sign*3,-5,z,sign*tip,-6,crown+6,4.5,main);
          for (const [x, h] of [[tip-2,crown],[tip-5,crown-7],[tip-9,crown-12]]) {
            add("v",sign*x,-5,h,5,4,9,main);
            add("l",sign*(x-2),-2,h-4,sign*(x+2),-3,h+4,1.5,trim);
          }
          add("l",sign*3,-5,z,sign*(tip-10),-8,crown+9,3,trim);
        }
        if (motif === "fan") add("v",0,-5,crown+3,6,4,10,trim);
      }
      break;
    case "forge":
      for (const sign of final ? [-1,1] : [-1]) {
        const x = sign*(rim-1);
        const h = final ? Math.min(52,top+6) : Math.min(48,crown+3);
        add("l",sign*(w-4),-4,z-5,x,-5,z,5,main);
        add("t",x,-5,z-5,h-z+5,size,size-1,.92,main);
        add("r",x,-5,h,size-1,2,"z",trim);
        add("e",x,-5,h,size-3,size-3,1,"deep");
        if (final) add("e",x+sign*2,-5,h+5,4,4,4,"ash");
      }
      if (final) {
        add("b",0,-5,z+3,w+6,5,4,2,trim);
        add("t",0,-7,Math.min(top,45),8,8,5,.90,main);
        add("r",0,-7,Math.min(top,45)+8,5,2,"z",trim);
      }
      break;
    case "pincer":
      for (const sign of final ? [-1,1] : [-1]) {
        const x = sign * Math.min(27,rim+(final ? 4 : 2));
        const h = final ? z+5 : z;
        add("l",sign*(w-2),0,z,x,4,h,4+stage,main);
        add("e",x,5,h,6,6,6,main);
        add("l",x,5,h,x+sign*4,8,h+12,3.5,main);
        add("l",x+sign*4,8,h+12,x+sign,10,h+16,2.5,trim);
        add("l",x,6,h,x-sign*5,10,h+9,3,trim);
      }
      break;
    case "beacon":
    case "tower":
      if (!final) {
        const x = -rim-1;
        const h = Math.min(51,crown+4);
        add("l",-w+2,-3,z-5,x,-3,z-2,3,main);
        add("b",x,-3,(z+h)/2,3.5,4,(h-z)/2+3,1,main);
        add("b",x,-3,h,7,6,3,1,trim);
        if (motif === "beacon") add("e",x,-3,h+5,4,4,5,trim);
      } else {
        const h = Math.min(51,top+4);
        for (const sign of [-1,1]) {
          add("l",sign*(rim+1),-4,z-5,sign*(rim+1),-4,h,4,main);
          add("b",sign*(rim+1),-4,h,6,6,3,1,trim);
        }
        add("b",0,-4,h+2,rim+7,7,3,2,main);
        if (motif === "beacon") {
          add("t",0,-4,h+3,5,7,5,1,"iv");
          add("t",0,-4,h+8,4,9,2,.9,trim);
        } else {
          add("b",0,-4,h+6,rim,6,2,1,trim);
          add("b",0,-4,h+10,8,4,2,1,main);
        }
      }
      break;
    case "pipe":
      for (const sign of final ? [-1,1] : [-1]) {
        const x = sign*(rim+2);
        const h = final ? Math.min(46,crown+2) : z+5;
        add("l",sign*(w-2),-3,z-2, x,-2,h,4+stage,main);
        add("l",x,-2,h, x,d+8,h+3,4+stage,main);
        add("r",x,d+8,h+3,4+stage,2,"y",trim);
        add("e",x,d+9,h+3,3,1,3,"deep");
        if (final) {
          add("l",x,-2,h-3, x+sign*3,d+3,h-7,4,main);
          add("r",x+sign*3,d+3,h-7,4,2,"y",trim);
        }
      }
      break;
    case "grid":
      if (final) {
        const high = Math.min(53, top+9);
        for (const sign of [-1,1]) {
          add("l", sign*(rim+4),-5,6, sign*(rim+4),-5,high, 3.5,main);
          add("l", sign*(rim+4),-5,z, sign*4,-5,high, 2,trim);
        }
        add("b", 0,-5,high, rim+8,5,3,1,main);
        add("b", 0,-5,high-7, rim+4,3,2,1,trim);
      } else {
        for (const x of [-rim-6,-rim+3]) add("l", x,-2,5, x+2,-3,top+3, 2.5,main);
        for (const h of [z-4,z+3,z+10]) add("b",-rim-1,-2,h,6,2,1.5,1,trim);
      }
      break;
    case "crest":
      if (!final) {
        add("l",-w+2,0,z,-rim+1,-1,crown+3,3,main);
        add("v",-rim,-1,crown+4,5,4,9,trim);
        add("b",-w,2,z,5,5,6,2,main);
      } else {
        const h = Math.min(top+3,49);
        add("a",w-3,-2,z,rim+3,-4,h,4,main);
        gems(rim+3,-4,h+2,6,4,9,trim);
        add("v",0,-1,h+3,7,5,10,trim);
        gems(w+1,2,z+2,7,5,8,main);
      }
      break;
    case "pestle":
      for (const sign of final ? [-1,1] : [-1]) {
        const x=sign*(rim+2);
        const h=final ? Math.min(50,top+3) : crown;
        add("l",sign*(w-3),4,z-7,x,-1,h,3,trim);
        add("b",x,-1,h,final ? 9 : 7,7,6,2,main);
        add("b",x,-1,h+4,final ? 9 : 7,7,2,1,trim);
      }
      if (final) add("a",w,2,z-5,2,-6,Math.min(48,top+2),3,main);
      break;
    case "crag":
      if (!final) {
        add("v",-rim,0,z+5,9,8,15,main);
        add("v",-rim-2,0,z+16,4,4,7,trim);
      } else {
        gems(rim,-4,z+6,10,7,14,main);
        gems(rim+2,-4,z+17,4,4,7,trim);
        add("v",0,-7,Math.min(top+1,49),10,8,13,main);
        add("v",0,-7,Math.min(top+9,55),5,5,7,trim);
      }
      break;
    case "keel":
      add("a",w-2,-2,z,w+5,2,8,4,main);
      boxPair(rim,2,6,4,d+7,4,3,main);
      if (!final) {
        add("l",-rim,7,7,-rim-4,d+7,18,4,trim);
      } else {
        add("v",0,d+4,9,rim+3,10,7,trim);
        add("a",rim,d+5,7,rim+3,d+7,z+8,3.5,main);
        add("a",rim+3,d+7,z+8,rim-2,d+2,z+14,3,trim);
        add("l",-rim,-5,6,-rim,-8,crown+5,3,main);
        add("b",-rim+5,-8,crown+5,7,2,4,1,trim);
      }
      break;
    case "coil":
      for (const sign of final ? [-1,1] : [-1]) {
        const x = sign*(rim+2);
        const h = final ? Math.min(48, top+1) : z+10;
        add("l", sign*4,-4,z-6, x,-3,z-3, 3,main);
        add("l", x,-3,z-3, x,-3,h, 3,main);
        for (let u=z; u<h-2; u+=5) add("r",x,-3,u,6,2,"z",trim);
        add("e",x,-3,h,5,5,5,trim);
      }
      if (final) add("a", rim,-3,top-6, 3,-4,top+5, 2,trim);
      break;
    case "antler":
      if (!final) {
        add("l",-w+2,0,z,-rim-4,-3,crown+2,4,main);
        add("l",-rim-4,-3,crown+2,-rim-2,-3,crown+11,2.5,trim);
        add("v",-rim-1,-2,crown+11,3,3,5,trim);
      } else {
        const h=Math.min(49,top+2);
        add("a",w-3,-1,z, rim+3,-4,h,4.5,main);
        add("a",rim+3,-4,h, rim+1,-4,h+9,2.5,trim);
        add("a",rim-1,-3,h-7, rim+8,0,h,3,trim);
        add("a",rim-2,-4,h-5, rim-7,-3,h+3,2.5,trim);
      }
      if (unit.type.includes("L")) {
        add("l", 1, -d+2, z-6, w, -d-6, z-7, 4+stage, main);
        add("l", w, -d-6, z-7, w+size, -d-8, z+2, 2+stage, main);
        if (final) {
          add("v", w+size, -d-8, z+4, 5, 4, 8, trim);
          gems(w-2, 2, z+2, 5, 4, 7, trim);
        }
      }
      break;
    case "bow":
      if (!final) {
        const x = -w-1;
        add("l",x,2,crown-3,-w+6,1,crown-7,2,trim);
        add("e",x-4,3,crown+4,6,3,5,main);
        add("e",x+4,3,crown-2,5,3,5,main);
        add("e",x,5,crown+1,3,2,3,trim);
        add("l",x,2,crown,x-6,3,crown-9,2.5,trim);
      } else {
        add("a",2,-4,z+3, rim+4,-4,z+16,5,main);
        add("a",rim+4,-4,z+16, rim+6,-4,z+6,5,main);
        add("a",rim+6,-4,z+6, 2,-4,z+3,3,trim);
        add("a",4,-4,z+3, rim+2,-3,6,3.5,trim);
        add("k",rim+2,-3,6,6,3,4,main);
        add("k",6,0,top+2,7,4,5,main);
        add("e",0,3,top,3,2,3,trim);
      }
      break;
    case "bloom":
      if (!final) {
        add("l",-w+3,1,z,-rim-1,1,crown+3,2,"moss");
        flower(-rim-1,3,crown+4,5);
      } else {
        add("a",3,-3,z+2,rim+2,-3,crown+6,3,"moss");
        flower(-rim-1,1,crown+5,6);
        flower(rim,1,crown+3,6);
        flower(0,1,Math.min(53,top+6),5);
        add("k",rim,2,z-3,8,3,4,"moss");
      }
      break;
    case "tuft":
      if (!final) {
        add("l",-3,-1,crown-4,-w-4,-2,crown+8,4,main);
        add("e",-w-5,-2,crown+8,6,4,7,trim);
      } else {
        add("a",5,-2,crown-4,rim+5,-3,crown+5,5,main);
        add("a",rim+5,-3,crown+5,rim+7,1,z-2,4.5,main);
        add("k",rim+7,1,z-2,6,5,6,trim);
        add("e",0,-d-4,z+1,10,8,9,trim);
      }
      break;
    case "sprout":
      add("l",0,-2,top-6,0,-2,top+7,2.5,"moss");
      add("a",0,-2,top+6,9,-2,top+11,3,"moss");
      add("k",10,-2,top+10,8,4,4,main);
      if (final) {
        add("a",w-3,-3,z,rim+2,-4,crown+5,3,"moss");
        flower(-rim-1,0,crown+6,5);
        flower(rim+1,0,crown+6,5);
      }
      break;
    case "star":
      if (!final) {
        add("l",-w+1,1,z,-rim-3,1,crown+5,2.5,main);
        star(-rim-3,2,crown+5,6);
      } else {
        add("a",3,-4,z, rim-1,-4,crown+8,3,main);
        add("a",rim-1,-4,crown+8, rim+5,-3,crown,3,trim);
        add("a",rim+5,-3,crown, rim+3,-3,z,3,trim);
        star(-rim-1,1,z,5);
        star(rim-1,1,z+3,5);
        star(0,0,Math.min(52,top+6),9);
        add("a",3,-4,Math.min(50,top+4),rim-1,-4,crown+8,2,main);
      }
      break;
    case "chime":
      if (!final) {
        add("l",-w+2,1,z,-rim-2,1,z+10,2,trim);
        bell(-rim-3,1,z-2,7);
      } else {
        add("a",w-2,-3,z,rim+2,-3,crown+6,3,trim);
        add("l",-rim-2,-3,crown+6,rim+2,-3,crown+6,2.5,trim);
        for (const sign of [-1,1]) bell(sign*(rim+2),-2,crown-7,9);
        bell(0,-2,Math.min(48,top+1),6);
        add("k",4,2,Math.min(56,top+10),5,2,3,trim);
      }
      break;
    case "shell":
      if (!final) {
        add("e",0,-d+1,z,w+5,10,12,main);
        add("e",-rim,2,z-3,9,6,5,main);
        add("e",-rim-3,1,z+2,6,5,6,trim);
        add("e",-rim,-2,z+7,8,3,7,main);
      } else {
        const h = Math.min(47,top+2);
        add("e",0,-d,z,w+6,11,15,main);
        for (const x of [-16,-8,0,8,16]) {
          const endZ = Math.min(56,h+8-Math.abs(x)*.43);
          add("l", x*.32,-d,z-2, x*1.32,-d,endZ,6.5,main);
          add("l", x*.42,-d+5,z+5, x*1.32,-d+5,endZ-3,1.8,trim);
        }
        add("e",0,-d+4,h+5,5,4,5,trim);
        add("k",rim,1,z-4,8,7,5,main);
      }
      break;
    case "puff":
      if (!final) {
        add("e",-rim+1,1,z,10,9,10,main);
        add("e",-rim-5,0,z+7,7,6,7,main);
        add("e",-rim-6,2,z+12,5,4,5,trim);
      } else {
        add("k",rim,-1,z-3,10,8,10,main);
        add("k",rim-3,-2,z+5,7,7,8,trim);
        const h = Math.min(50,top+3);
        add("e",0,-4,h-6,13,10,10,main);
        add("k",7,-3,h,8,7,7,main);
        add("e",1,-4,h+7,7,6,6,trim);
      }
      break;
    case "orbit":
      add("r",0,0,z-4,w+size+1,2+stage,"z",main);
      if (!final) {
        add("e",-w-7,1,z-3,6,5,6,trim);
      } else {
        const h = Math.min(41,top-1);
        add("r",0,-4,h,Math.min(18,rim+2),3,"y",trim);
        add("k",rim+3,0,z-4,6,6,6,trim);
        add("e",0,-4,h+Math.min(18,rim+2),5,4,5,main);
      }
      break;
    case "roll":
      for (const sign of final ? [-1,1] : [-1]) {
        const x=sign*(rim+1);
        add("l",sign*(w-3),0,9,x,0,9,4,main);
        add("r",x,0,12,9,3,"x",main);
        add("e",x+sign*2,0,12,3,6,6,trim);
      }
      if (final) {
        add("r",0,-6,Math.min(44,top+3),11,4,"y",main);
        add("r",0,-6,Math.min(44,top+3),6,2,"y",trim);
        add("a",w,-3,8,5,-6,Math.min(44,top+3)-7,3,main);
        add("k",rim-1,-9,6,4,5,5,main);
      }
      break;
    case "drum":
      add("e",0,-2,z-3,w+size,d+3,size+6,main);
      add("r",0,-2,z-5,w+size-1,2,"z",trim);
      if (!final) {
        add("l",-w+2,0,z,-rim-4,0,z+4,4,trim);
        add("e",-rim-4,0,z+3,7,7,9,main);
        add("r",-rim-4,0,z+6,6.5,2,"z",trim);
      } else {
        const h = Math.min(49,top+2);
        add("t",0,-4,h-4,9,13,12,.85,main);
        add("r",0,-4,h+5,12,2,"z",trim);
        add("e",0,-4,h+5,11,9,2,"iv");
        add("k",rim+2,1,z-2,8,8,9,main);
        for (const x of [-rim-2,rim+2]) add("r",x,1,z,7,2,"z",trim);
      }
      break;
    case "kettle": {
      const x = -rim-5;
      add("e",0,-1,z-5,w+size,d+3,size+6,main);
      add("l",-w+2,0,z-3,x,1,z+4,5,main);
      add("l",x,1,z+4,x-3,1,z+12,4,main);
      add("r",x-3,1,z+12,4,1.5,"z",trim);
      if (final) {
        const h = Math.min(47,top+2);
        add("a", w-2,-4,z+3, rim-1,-4,h+5,3.5,trim);
        add("a",rim-1,-4,h+5, 5,-4,h+10,3.5,trim);
        add("l",-5,-4,h+10,5,-4,h+10,3.5,trim);
        add("r",x-3,1,Math.min(54,z+22),5,2,"y","foam");
        add("r",0,0,z-2,w+5,2,"z",trim);
      }
      break;
    }
    default:
      throw new Error("未登録の進化モデル " + motif);
  }
  const recipe = [...shapes, ...faces].join(";");
  if (final && motif==="cornet") inheritedBody.recipe=recipe;
  return {...unit, name: CharacterEvolution.nameAt(unit, stage), recipe, inheritedBody, inheritedTools};
}
