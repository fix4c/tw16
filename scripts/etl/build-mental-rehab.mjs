import fs from "node:fs";

const CSV = "raw/medical-tech/nhi-contracted.csv";
const OUT_RAW = "raw/medical-tech/mental-rehab.csv";
const OUT_JSON = "data/institutions/mental-rehab.json";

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

function clean(s) { return (s || "").replace(/\s+/g, "").trim(); }

function parseCityDistrict(address) {
  if (!address) return { city: "", district: "" };
  const n = address.replace(/^台/, "臺").trim();
  const m = n.match(/^(.{2,3}[市縣])(.{2,4}[區市鎮鄉])/);
  if (m) return { city: m[1], district: m[2] };
  const c = n.match(/^(.{2,3}[市縣])/);
  return { city: c ? c[1] : "", district: "" };
}

const csv = fs.readFileSync(CSV, "utf8");
const rows = csvToObjects(csv);
console.log("total rows:", rows.length);

const filtered = rows.filter(r => clean(r["特約類別"]) === "7" && !clean(r["終止合約或歇業日期"]));
console.log("filtered (特約類別=7, 未歇業):", filtered.length);

const headers = Object.keys(rows[0]);
const csvOut = [headers.join(",")].concat(
  filtered.map(r => headers.map(h => `"${(r[h] || "").replace(/"/g, '""')}"`).join(","))
).join("\n") + "\n";
fs.writeFileSync(OUT_RAW, csvOut, "utf8");
console.log("wrote raw:", OUT_RAW);

const incoming = [];
for (const r of filtered) {
  const name = clean(r["醫事機構名稱"]);
  const address = clean(r["機構地址"]);
  if (!name || !address) continue;
  const { city, district } = parseCityDistrict(address);
  const phone = clean(r["電話區域號碼"]) + "-" + clean(r["電話號碼"]);
  incoming.push({
    name,
    address,
    phone,
    city,
    district,
    extra: {
      code: clean(r["醫事機構代碼"]),
      group: clean(r["分區業務組別代碼"]),
      contractType: clean(r["特約類別"]),
      rawStart: clean(r["原始合約起始日期"]),
    },
  });
}

const json = {
  category: "mental-rehab",
  updatedAt: new Date().toISOString(),
  count: incoming.length,
  institutions: incoming,
};

fs.writeFileSync(OUT_JSON, JSON.stringify(json, null, 2) + "\n", "utf8");
console.log("wrote json:", OUT_JSON, "count:", json.count);
