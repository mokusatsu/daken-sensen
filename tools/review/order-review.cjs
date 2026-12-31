"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function readSites(source, stages) {
  if (!stages) {
    const art = fs.readFileSync(path.join(__dirname,"../../game/battle-art.js"),"utf8");
    stages = JSON.parse(art.slice(art.indexOf("{"),art.lastIndexOf("};")+1)).stages;
  }
  // 全題のキー長を同じにして安定ソートで元の出題枠を保持する。
  const code = source.replace(/function localList\s*\(/,"globalThis.inspectList = localList; function localList(");
  const script = [
    "class RomajiEngine { canonicalLength = 1 }", code,
    "JSON.stringify(" + JSON.stringify(stages.map(({country,id}) => ({country,id}))) +
    ".map(stage => ({...stage, pairs:inspectList(stage)?.map(x => x.pair)})))"
  ].join("\n");
  const sites = JSON.parse(vm.runInNewContext(script,{}, {timeout:3000,codeGeneration:{strings:false,wasm:false}}));
  if (!sites.length) throw Error("拠点一覧が空です");
  return sites.sort((a,b) => a.country.localeCompare(b.country) || a.id-b.id);
}

const label = site => site.country + "/" + site.id;
const normalize = text => text.normalize("NFKC").replace(/[\s\p{P}]/gu,"");

function inspectSite(site) {
  const pairs = site.pairs;
  if (!Array.isArray(pairs) || pairs.length !== 20 ||
      pairs.some(p => !Array.isArray(p) || p.length !== 2 || p.some(x => typeof x !== "string" || !normalize(x))))
    throw Error(label(site) + " 表記と読みを持つ20題が必要です");
  const problems = [];
  const words = pairs.map(p => normalize(p[0]));
  const readings = pairs.map(p => normalize(p[1]).replace(/[ァ-ヶ]/g,c => String.fromCharCode(c.charCodeAt(0)-96)));
  for (const list of [words,readings]) {
    const i = list.findIndex((x,j) => list.indexOf(x) !== j);
    if (i >= 0) problems.push((list === words ? "表記" : "読み") + "重複 " + (list.indexOf(list[i])+1) + "・" + (i+1) + "題目 " + list[i]);
  }
  const stems = new Map();
  for (const word of words) {
    for (let n=2; n<=word.length; n++) {
      const stem = word.slice(0,n);
      if (!stems.has(stem)) stems.set(stem,[]);
      stems.get(stem).push(word.slice(n));
    }
  }
  const frequent = [...stems].sort((a,b) => b[1].length-a[1].length || b[0].length-a[0].length)[0];
  if (frequent && frequent[1].length >= 10) problems.push("接頭辞の集中「" + frequent[0] + "」" + frequent[1].length + "/20題");
  const tails = new Map();
  for (const word of new Set(words)) {
    for (const suffix of stems.get(word) || []) {
      if (!suffix) continue;
      if (!tails.has(suffix)) tails.set(suffix,[]);
      tails.get(suffix).push(word);
    }
  }
  const shared = [...tails].filter(([,bases]) => bases.length >= 3);
  if (shared.length >= 3) problems.push("語幹と語尾の直積 " + shared.map(([end,bases]) => bases.join("/") + "＋" + end).join("、"));
  const kanji = new Set(words.join("").match(/\p{Script=Han}/gu));
  for (const c of kanji) {
    const count = words.filter(w => w.includes(c)).length;
    if (count >= 10) problems.push("単一モチーフの集中「" + c + "」" + count + "/20題");
  }
  return problems.map(p => label(site) + " " + p);
}

// 同じ枠の接頭辞・語尾が、同じ間隔で3拠点以上続くかを調べる。
function cycles(sites) {
  const problems = [];
  for (const country of new Set(sites.map(x => x.country))) {
    const rows = sites.filter(s => s.country === country);
    const words = rows.map(s => s.pairs.map(([w]) => normalize(w)));
    for (let period=1; period*2<rows.length; period++) {
      for (let i=0; i+period*2<rows.length; i++) {
        const slots = [];
        for (let j=0; j<20; j++) {
          const a = words[i][j], b = words[i+period][j], c = words[i+2*period][j];
          if (Math.min(a.length,b.length,c.length) < 4) continue;
          const edge = [a.slice(-3),a.slice(0,3)].find((part,k) => k
            ? b.startsWith(part) && c.startsWith(part) : b.endsWith(part) && c.endsWith(part));
          if (edge) slots.push((j+1) + "題目「" + edge + "」");
        }
        if (slots.length >= 3) {
          const step = rows[i+period].id - rows[i].id;
          const interval = rows[i+2*period].id - rows[i+period].id === step ? "ID周期" + step : "並び順の周期" + period;
          problems.push(country + " 固定枠の反復 " + interval + " 拠点" +
            [i,i+period,i+2*period].map(k => rows[k].id).join("/") + " " + slots.join("、"));
          break;
        }
      }
      if (problems.at(-1)?.startsWith(country + " ")) break;
    }
  }
  return problems;
}

function inspect(sites) {
  const problems = sites.flatMap(inspectSite);
  return problems.concat(cycles(sites));
}

async function reviewSites(sites, category, decide, key, request) {
  for (let i=0; i<sites.length; i+=10) {
    const group = sites.slice(i,i+10);
    const items = group.map(site => ({label:label(site),text:site.pairs.map(p => p[0]).join("｜")}));
    const rules = Object.fromEntries(group.map(site => [label(site).replace("/","_"),
      label(site) + " の20題に、単一の題材の部位・動作・状態を細かく言い換えた水増し、同じ行為のほぼ同義な言い換えペア、または少数の語を定型句で膨らませた反復があるか。手書きか自動生成かは問わない。同じ地域の異なる名所・料理・文化、短語とそれに固有の新情報を加えた情景、一般的な地理用語の共通だけなら該当しない。"]));
    const issues = await decide(key,category,items,request,rules);
    if (issues.length) throw Error("却下 設問の言い換え・量産 " + issues.join(" "));
  }
}

module.exports = {readSites,inspect,reviewSites,label};
