import fs from "node:fs";

const CSV = "raw/blood-donation/counties/taichung-tour.csv";
const OUT = "data/institutions/blood-donation.json";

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
function normAddr(a) { return (a || "").replace(/\s+/g, "").replace(/^台/g, "臺").trim(); }

function parseCityDistrict(address) {
  if (!address) return { city: "", district: "" };
  const n = address.replace(/^台/, "臺").trim();
  const m = n.match(/^(.{2,3}[市縣])(.{2,4}[區市鎮鄉])/);
  if (m) return { city: m[1], district: m[2] };
  const c = n.match(/^(.{2,3}[市縣])/);
  return { city: c ? c[1] : "", district: "" };
}

const rows = csvToObjects(fs.readFileSync(CSV, "utf8"));
console.log("taichung-tour rows:", rows.length);

const incoming = [];
for (const r of rows) {
  const name = clean(r["巡迴捐血點"]);
  const address = clean(r["地址"]);
  if (!name || !address) continue;
  const { city, district } = parseCityDistrict(address);
  incoming.push({
    name,
    address,
    phone: "",  // 巡迴捐血點無電話
    city,
    district,
    extra: { hours: clean(r["作業時間"]) },
  });
}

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
console.log(`blood-donation: ${before} → ${j.count} (added ${added})`);
