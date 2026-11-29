"use strict";

const strategyRoles = {
  m: ["少ないコストで何度も応援に行ける", "量産", "りょうさん"],
  w: ["前に立って味方を守る", "防壁", "ぼうへき"],
  r: ["敵にすばやく近づく", "速攻", "そっこう"],
  s: ["近くの敵を何度もたたく", "連打", "れんだ"],
  l: ["遠くから狙う", "狙撃", "そげき"],
  a: ["集まった敵をまとめてたたく", "範囲", "はんい"],
  b: ["前で踏ん張る", "重前衛", "じゅうぜんえい"],
  h: ["強い一撃でまわりの敵もたたく", "大技", "おおわざ"],
  c: ["敵の足をおそくする", "妨害", "ぼうがい"],
  u: ["味方の後ろからたたかう", "中衛", "ちゅうえい"],
};

function strategyRoleText(role) {
  const [action, name] = strategyRoles[role];
  return action + "仲間（" + name + "）";
}

const strategyReadings = new Map(Object.values(strategyRoles).map(([, name, reading]) => [name, reading]));
strategyReadings.set("狙う", "ねらう");
strategyReadings.set("踏ん張る", "ふんばる");

function setStrategyText(element, text) {
  element.replaceChildren();
  let offset = 0;
  for (const match of text.matchAll(/敵の「([^」]+)」|（([^（）]+)）|狙う|踏ん張る/g)) {
    const [word, enemy, role] = match;
    const reading = strategyReadings.get(role ?? word);
    if (!enemy && !reading) continue;
    element.append(text.slice(offset, match.index));
    if (enemy) {
      const name = document.createElement("strong");
      name.textContent = enemy;
      element.append("敵の「", name, "」");
    } else {
      const ruby = document.createElement("ruby");
      const rt = document.createElement("rt");
      rt.textContent = reading;
      ruby.append(role ?? word, rt);
      if (role) element.append("（", ruby, "）");
      else element.append(ruby);
    }
    offset = match.index + word.length;
  }
  element.append(text.slice(offset));
}
