import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath, pathToFileURL} from "node:url";

export async function openPerformances(studio) {
  const manifest = JSON.parse(await readFile(new URL("acoustic-performances.json",import.meta.url),"utf8"));
  const pcm = execFileSync("ffmpeg",["-v","error","-i",fileURLToPath(new URL("acoustic-performances.flac",import.meta.url)),"-f","s16le","-"],
    {maxBuffer:65536 + 2*Math.max(...Object.values(manifest.takes).map(t => t.firstFrame + t.frames))});
  assert.equal(createHash("sha256").update(pcm).digest("hex"),manifest.sha256Pcm,"Source master checksum");
  const takes = new Map(), sources = {};
  async function recording(name) {
    if (takes.has(name)) return takes.get(name);
    const item = manifest.takes[name];
    let clip;
    if (item) {
      let credit = item.credit;
      if (!credit) {
        const collection = manifest.collections[item.collection];
        const url = collection.url + "/blob/" + collection.revision + "/" + item.path.split("/").map(encodeURIComponent).join("/");
        credit = {title:item.path.split("/").at(-1), collection:item.collection, url, license:collection.license};
      }
      const start = item.firstFrame*2;
      clip = {credit,sampleRate:manifest.sampleRate,takes:[pcm.subarray(start,start + item.frames*2).toString("base64")]};
    } else {
      clip = (await import(pathToFileURL(join(studio,"recipes/_recordings",name+".ts")).href)).default;
    }
    sources[name] = clip.credit;
    takes.set(name,clip);
    return clip;
  }
  return {sampleRate:manifest.sampleRate, recording, sources};
}
