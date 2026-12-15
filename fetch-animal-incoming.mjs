// 下載各縣市動物醫院開放資料到 raw/_incoming/animal-hospital/（只下載與檢視，不影響網站與現有資料）
// 用法（在專案根目錄）：node fetch-animal-incoming.mjs
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "raw", "_incoming", "animal-hospital");
fs.mkdirSync(OUT, { recursive: true });

const SOURCES = [
  { name: "newtaipei", city: "新北市", url: "https://data.ntpc.gov.tw/api/datasets/de4cfd62-e977-4c4f-822f-7d2aa65f6e4a/csv/file" },
  { name: "hsinchu-city", city: "新竹市", url: "https://odws.hccg.gov.tw/001/Upload/25/opendataback/9059/120/8d2c15e7-c5e5-4656-8ca5-632d3f0d6f13.csv" },
  { name: "hsinchu-county", city: "新竹縣", url: "https://ws.hsinchu.gov.tw/001/Upload/1/opendata/8774/215/eef83464-1ef9-438f-99a6-47b85c04437d.csv" },
  { name: "nantou", city: "南投縣", url: "https://data.nantou.gov.tw/dataset/7e961441-a995-44ec-959f-962ecd0c23d0/resource/fe44b924-0ed1-4ba0-b24d-23778dbee50b/download/112061202.csv" },
  { name: "chiayi-city", city: "嘉義市", url: "https://data.chiayi.gov.tw/opendata/api/getResource?oid=5222e133-b615-4a7c-8f0d-1bc68fa77429&rid=e95f76b6-cf64-4cad-8964-8286000c422a" },
];

function decode(buf) {
  // 先試 UTF-8，若出現大量替代字元就改用 Big5
  const u = new TextDecoder("utf-8").decode(buf);
  if ((u.match(/�/g) || []).length < 3) return { text: u, enc: "utf-8" };
  try {
    return { text: new TextDecoder("big5").decode(buf), enc: "big5" };
  } catch {
    return { text: u, enc: "utf-8(?)" };
  }
}

for (const s of SOURCES) {
  console.log(`\n=== ${s.city}（${s.name}）`);
  try {
    const res = await fetch(s.url, { redirect: "follow", signal: AbortSignal.timeout(60000) });
    if (!res.ok) { console.log(`  ❌ HTTP ${res.status}`); continue; }
    const buf = Buffer.from(await res.arrayBuffer());
    const file = path.join(OUT, `${s.name}.csv`);
    fs.writeFileSync(file, buf);
    const { text, enc } = decode(buf);
    const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter(Boolean);
    console.log(`  ✅ ${buf.length} bytes，編碼 ${enc}，約 ${Math.max(lines.length - 1, 0)} 筆`);
    console.log("  標題列: " + (lines[0] || "").slice(0, 200));
    console.log("  第一筆: " + (lines[1] || "").slice(0, 200));
  } catch (e) {
    console.log("  ❌ 失敗: " + e.message);
  }
}
console.log("\n完成。檔案在 raw\\_incoming\\animal-hospital\\ ，請把上面的輸出貼給我。");