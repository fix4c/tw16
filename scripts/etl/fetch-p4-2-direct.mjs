import fs from "node:fs";
import path from "node:path";

const DATA_DIR = "data/institutions";

// 复用之前的CSV解析、地址解析和合并函数 (略，保持与之前脚本一致)
function parseCsv(text) {
  text = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const rows = [];
  let row = [], field = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ",") { row.push(field); field = ""; }
      else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
      else field += ch;
    }
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function csvToObjects(text) {
  const rows = parseCsv(text);
  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.trim());
  return rows.slice(1).map(r => {
    const o = {};
    headers.forEach((h, i) => o[h] = (r[i] || "").trim());
    return o;
  });
}

async function fetchText(url) {
  const res = await fetch(url, { redirect: "follow", headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.text();
}

function parseCityDistrict(address) {
  if (!address) return { city: "", district: "" };
  const n = address.replace(/^台/, "臺").trim();
  const m = n.match(/^(.{2,3}[市縣])(.{2,4}[區市鎮鄉])/);
  if (m) return { city: m[1], district: m[2] };
  const c = n.match(/^(.{2,3}[市縣])/);
  return { city: c ? c[1] : "", district: "" };
}

function clean(s) { return (s || "").replace(/\s+/g, "").trim(); }
function loadJson(file) { return JSON.parse(fs.readFileSync(file, "utf8")); }
function merge(existing, incoming) {
  const map = new Map();
  for (const x of existing) map.set(`${x.name}||${x.address}`, x);
  let added = 0;
  for (const x of incoming) {
    const k = `${x.name}||${x.address}`;
    if (!map.has(k)) { map.set(k, x); added++; }
  }
  return { institutions: [...map.values()], added };
}

// 已知的直接下载链接映射
const DIRECT_LINKS = {
  // 捐血
  "tainan-blood": "http://data.tainan.gov.tw/dataset/186306ba-04dd-4272-8a13-b1a5fad45c33/resource/099a40a6-5396-4484-a9db-f080edb9745b/download/ccc.csv",
  // 托婴
  "chiayi-city-nursery": "http://data.chiayi.gov.tw/opendata/api/getResource?oid=7c85b71c-1fb7-4b38-998a-b1026883d5cd&rid=e54f7e2d-9e82-4711-a5a7-ce1587800375",
  // 其他请从对应页面获取后填入，或保持为空让脚本报告
  "taichung-blood": "", 
  "hsinchu-county-nursery": "",
  "tainan-nursery": "" // 之前fetch成功但新增0，字段映射可能需调整，暂时留空
};

// ---------- 捐血 ----------
async function processBlood() {
  const json = loadJson(path.join(DATA_DIR, "blood-donation.json"));
  const incoming = [];

  // 台南捐血 (直接链接)
  try {
    console.log("→ 台南捐血 (直接链接)...");
    const csv = await fetchText(DIRECT_LINKS["tainan-blood"]);
    const rows = csvToObjects(csv);
    console.log("  原始数据行数:", rows.length);
    // 注意：根据搜索结果，字段可能为 Seq, 名稱, 作業時間, 地址, 電話, 分機, 備註
    // 但之前脚本用"地址"成功，这里保留并增加字段检查
    for (const r of rows) {
      const addr = clean(r["地址"]);
      if (!addr) { console.warn("  跳过无地址行:", JSON.stringify(r)); continue; }
      const { city, district } = parseCityDistrict(addr);
      const phone = clean(r["電話"]) + (r["分機"] ? "#" + clean(r["分機"]) : "");
      incoming.push({
        name: clean(r["名稱"]),
        address: addr,
        phone,
        city, district,
        extra: {
          hours: r["作業時間"] || "",
          note: r["備註"] || "",
          ...(r["緯度"] && { lat: r["緯度"] }),
          ...(r["經度"] && { lng: r["經度"] }),
        },
      });
    }
    console.log("  台南解析:", rows.length, "筆");
  } catch (e) { console.error("台南捐血失败:", e.message); }

  // 台中捐血 (尝试从ODPortal或data.gov.tw获取，此处需手动填入链接或留空)
  if (DIRECT_LINKS["taichung-blood"]) {
    try {
      console.log("→ 台中捐血 (直接链接)...");
      const csv = await fetchText(DIRECT_LINKS["taichung-blood"]);
      const rows = csvToObjects(csv);
      for (const r of rows) {
        const addr = clean(r["地址"]);
        if (!addr) continue;
        const { city, district } = parseCityDistrict(addr);
        incoming.push({
          name: clean(r["固定捐血點"]),
          address: addr,
          phone: clean(r["電話"]),
          city, district,
          extra: { countyCode: r["縣市別代碼"] || "" },
        });
      }
      console.log("  台中解析:", rows.length, "筆");
    } catch (e) { console.error("台中捐血失败:", e.message); }
  } else {
    console.log("→ 台中捐血: 跳过 (未提供直接链接)");
  }

  if (!incoming.length) return console.log("捐血无新增");
  const { institutions, added } = merge(json.institutions, incoming);
  json.institutions = institutions;
  json.count = institutions.length;
  json.updatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(DATA_DIR, "blood-donation.json"), JSON.stringify(json, null, 2) + "\n", "utf8");
  console.log(`捐血完成：新增 ${added}，总计 ${json.count}`);
}

// ---------- 托婴 ----------
async function processNursery() {
  const json = loadJson(path.join(DATA_DIR, "nursery.json"));
  const incoming = [];

  // 嘉义市托婴 (直接API链接)
  try {
    console.log("→ 嘉义市托婴 (直接链接)...");
    const csv = await fetchText(DIRECT_LINKS["chiayi-city-nursery"]);
    const rows = csvToObjects(csv);
    console.log("  原始数据行数:", rows.length);
    for (const r of rows) {
      const addr = clean(r["地址"]);
      if (!addr) continue;
      const { city, district } = parseCityDistrict(addr);
      incoming.push({
        name: clean(r["機構名稱"]),
        address: addr,
        phone: clean(r["電話"]),
        city, district,
        extra: {
          capacity: r["核定收托人數"] || "",
          type: r["機構類型"] || "",
          ...(r["經度"] && { lng: r["經度"] }),
          ...(r["緯度"] && { lat: r["緯度"] }),
        },
      });
    }
    console.log("  嘉义市解析:", rows.length, "筆");
  } catch (e) { console.error("嘉义市托婴失败:", e.message); }

  // 新竹县托婴 (尝试从ODPortal获取，需手动填入链接或留空)
  if (DIRECT_LINKS["hsinchu-county-nursery"]) {
    try {
      console.log("→ 新竹县托婴 (直接链接)...");
      const csv = await fetchText(DIRECT_LINKS["hsinchu-county-nursery"]);
      const rows = csvToObjects(csv);
      for (const r of rows) {
        const addr = clean(r["地址"] || r["所址"]);
        if (!addr) continue;
        const { city, district } = parseCityDistrict(addr);
        incoming.push({
          name: clean(r["機構名稱"]),
          address: addr,
          phone: clean(r["電話"]),
          city, district,
          extra: {
            capacity: r["核准托嬰人數"] || "",
            type: r["設立別"] || "",
            quasiPublic: r["加入準公共化"] || "",
            hours: r["收托時間"] || r["日間托育收托時間"] || "",
          },
        });
      }
      console.log("  新竹县解析:", rows.length, "筆");
    } catch (e) { console.error("新竹县托婴失败:", e.message); }
  } else {
    console.log("→ 新竹县托婴: 跳过 (未提供直接链接)");
  }

  // 台南市托婴 (之前fetch成功但新增0，字段映射可能需调整，暂时留空)
  if (DIRECT_LINKS["tainan-nursery"]) {
    try {
      console.log("→ 台南市托婴 (直接链接)...");
      const csv = await fetchText(DIRECT_LINKS["tainan-nursery"]);
      const rows = csvToObjects(csv);
      for (const r of rows) {
        const addr = clean(r["地址"]);
        if (!addr) continue;
        const { city, district } = parseCityDistrict(addr);
        incoming.push({
          name: clean(r["中心名稱"]),
          address: addr,
          phone: clean(r["電話"]),
          city, district,
          extra: {
            capacity: r["核准收托人數"] || "",
            quasiPublic: r["準公共化單位"] || "",
            monthlyFee: r["月費"] || "",
            registrationFee: r["每學期註冊費"] || "",
          },
        });
      }
      console.log("  台南市解析:", rows.length, "筆");
    } catch (e) { console.error("台南市托婴失败:", e.message); }
  } else {
    console.log("→ 台南市托婴: 跳过 (未提供直接链接)");
  }

  if (!incoming.length) return console.log("托婴无新增");
  const { institutions, added } = merge(json.institutions, incoming);
  json.institutions = institutions;
  json.count = institutions.length;
  json.updatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(DATA_DIR, "nursery.json"), JSON.stringify(json, null, 2) + "\n", "utf8");
  console.log(`托婴完成：新增 ${added}，总计 ${json.count}`);
}

await processBlood();
await processNursery();
