import fs from "node:fs";

const CSV = "raw/nursery/nationwide/165355.csv";
const OUT = "data/institutions/nursery.json";

function parseCsv(text) {
  text = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const rows = []; let row = [], field = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') { if (text[i+1] === '"') { field += '"'; i++; } else inQuotes = false; }
      else field += ch;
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
  const h = rows[0].map(x => x.trim());
  return rows.slice(1).map(r => { const o = {}; h.forEach((k, i) => o[k] = (r[i]||"").trim()); return o; });
}

function clean(s) { return (s || "").replace(/\s+/g, "").trim(); }

// 移除「臺北市大安區臺北市大安區...」的重复前缀
function cleanAddress(addr) {
  let s = clean(addr);
  const m = s.match(/^(.{2,3}[市縣])(.{2,4}[區市鎮鄉])/);
  if (m) {
    const prefix = m[0];
    if (s.slice(prefix.length).startsWith(prefix)) {
      s = prefix + s.slice(prefix.length * 2);
    }
  }
  return s.replace(/^台/, "臺");
}

function parseCityDistrict(address) {
  if (!address) return { city: "", district: "" };
  const n = address.replace(/^台/, "臺").trim();
  const m = n.match(/^(.{2,3}[市縣])(.{2,4}[區市鎮鄉])/);
  if (m) return { city: m[1], district: m[2] };
  const c = n.match(/^(.{2,3}[市縣])/);
  return { city: c ? c[1] : "", district: "" };
}

function normAddr(a) { return cleanAddress(a); }

const rows = csvToObjects(fs.readFileSync(CSV, "utf8"));
console.log("165355 total:", rows.length);

const filtered = rows.filter(r => r["次類別"] === "T0701" && r["許可狀態"] === "C04");
console.log("T0701 + C04:", filtered.length);

const incoming = [];
for (const r of filtered) {
  const name = clean(r["機構名稱"]);
  const address = cleanAddress(r["地址"]);
  if (!name || !address) continue;
  const { city, district } = parseCityDistrict(address);
  incoming.push({
    name,
    address,
    phone: "",
    city,
    district,
    extra: {
      code: clean(r["社福機構代碼"]),
      unifiedId: clean(r["機構統一編號"]),
      ...(r["緯度"] && { lat: clean(r["緯度"]) }),
      ...(r["經度"] && { lng: clean(r["經度"]) }),
    },
  });
}
console.log("incoming:", incoming.length);

const j = JSON.parse(fs.readFileSync(OUT, "utf8"));
const before = j.institutions.length;

const map = new Map();
for (const x of j.institutions) map.set(`${x.name}||${normAddr(x.address)}`, x);
let added = 0;
for (const x of incoming) {
  const k = `${x.name}||${normAddr(x.address)}`;
  if (!map.has(k)) { map.set(k, x); added++; }
}

j.institutions = [...map.values()];
j.count = j.institutions.length;
j.updatedAt = new Date().toISOString();
fs.writeFileSync(OUT, JSON.stringify(j, null, 2) + "\n", "utf8");
console.log(`nursery: ${before} → ${j.count} (added ${added})`);
