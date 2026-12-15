import fs from "node:fs";
import path from "node:path";

const DATA_DIR = "data/institutions";
const RAW_BD = "raw/blood-donation";
const RAW_NU = "raw/nursery";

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

function csvToObjects(file) {
  if (!fs.existsSync(file)) throw new Error("文件不存在: " + file);
  const rows = parseCsv(fs.readFileSync(file, "utf8"));
  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.trim());
  return rows.slice(1).map(r => {
    const o = {};
    headers.forEach((h, i) => o[h] = (r[i] || "").trim());
    return o;
  });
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

// ---------- 捐血 ----------
function processBlood() {
  const json = loadJson(path.join(DATA_DIR, "blood-donation.json"));
  const incoming = [];

  // 台中
  try {
    const rows = csvToObjects(path.join(RAW_BD, "taichung.csv"));
    for (const r of rows) {
      const addr = clean(r["地址"]);
      const { city, district } = parseCityDistrict(addr);
      incoming.push({
        name: clean(r["固定捐血點"]),
        address: addr,
        phone: clean(r["電話"]),
        city, district,
        extra: { countyCode: r["縣市別代碼"] || "" },
      });
    }
    console.log("台中捐血:", rows.length, "筆");
  } catch (e) { console.error("台中捐血失败:", e.message); }

  // 台南
  try {
    const rows = csvToObjects(path.join(RAW_BD, "tainan.csv"));
    for (const r of rows) {
      const addr = clean(r["地址"]);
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
    console.log("台南捐血:", rows.length, "筆");
  } catch (e) { console.error("台南捐血失败:", e.message); }

  if (!incoming.length) return console.log("捐血无新增");
  const { institutions, added } = merge(json.institutions, incoming);
  json.institutions = institutions;
  json.count = institutions.length;
  json.updatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(DATA_DIR, "blood-donation.json"), JSON.stringify(json, null, 2) + "\n", "utf8");
  console.log(`捐血完成：新增 ${added}，总计 ${json.count}`);
}

// ---------- 托婴 ----------
function processNursery() {
  const json = loadJson(path.join(DATA_DIR, "nursery.json"));
  const incoming = [];

  // 新竹县
  try {
    const rows = csvToObjects(path.join(RAW_NU, "hsinchu-county.csv"));
    for (const r of rows) {
      const addr = clean(r["地址"]);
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
          hours: r["收托時間"] || "",
        },
      });
    }
    console.log("新竹县托婴:", rows.length, "筆");
  } catch (e) { console.error("新竹县托婴失败:", e.message); }

  // 嘉义市
  try {
    const rows = csvToObjects(path.join(RAW_NU, "chiayi-city.csv"));
    for (const r of rows) {
      const addr = clean(r["地址"]);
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
    console.log("嘉义市托婴:", rows.length, "筆");
  } catch (e) { console.error("嘉义市托婴失败:", e.message); }

  // 嘉义县
  try {
    const rows = csvToObjects(path.join(RAW_NU, "chiayi-county.csv"));
    for (const r of rows) {
      const addr = clean(r["地址"]);
      const { city, district } = parseCityDistrict(addr);
      incoming.push({
        name: clean(r["托嬰中心名稱"]),
        address: addr,
        phone: clean(r["電話"]),
        city, district,
        extra: { capacity: r["核定收托人數"] || "" },
      });
    }
    console.log("嘉义县托婴:", rows.length, "筆");
  } catch (e) { console.error("嘉义县托婴失败:", e.message); }

  // 台南市
  try {
    const rows = csvToObjects(path.join(RAW_NU, "tainan.csv"));
    for (const r of rows) {
      const addr = clean(r["地址"]);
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
          registrationFee: r["每學期註冊/教材費"] || r["每學期註冊費"] || "",
        },
      });
    }
    console.log("台南市托婴:", rows.length, "筆");
  } catch (e) { console.error("台南市托婴失败:", e.message); }

  if (!incoming.length) return console.log("托婴无新增");
  const { institutions, added } = merge(json.institutions, incoming);
  json.institutions = institutions;
  json.count = institutions.length;
  json.updatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(DATA_DIR, "nursery.json"), JSON.stringify(json, null, 2) + "\n", "utf8");
  console.log(`托婴完成：新增 ${added}，总计 ${json.count}`);
}

processBlood();
processNursery();
