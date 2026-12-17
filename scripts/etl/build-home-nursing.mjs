import fs from "node:fs";

const CSV = "raw/nursing-home/nursing.csv";
const OUT = "data/institutions/home-nursing.json";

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

function parseDistrict(address, city) {
  if (!address || !city) return "";
  const rest = address.startsWith(city) ? address.slice(city.length) : address;
  const m = rest.match(/^(.{2,4}[區市鎮鄉])/);
  return m ? m[1] : "";
}

const csv = fs.readFileSync(CSV, "utf8");
const rows = csvToObjects(csv);
console.log("raw rows:", rows.length);

const incoming = [];
for (const r of rows) {
  if (clean(r["機構類別"]) !== "居家護理所") continue;
  const name = clean(r["機構名稱"]);
  const city = clean(r["縣市別"]);
  const address = clean(r["地址"]);
  if (!name || !city) continue;
  const district = parseDistrict(address, city);
  incoming.push({
    name,
    address,
    phone: clean(r["機構電話"]),
    city,
    district,
    extra: {
      code: clean(r["機構代碼"]),
      type: clean(r["機構類別"]),
      eval: clean(r["評鑑結果"]),
      valid: clean(r["合格效期"]),
      lat: clean(r["WGS84緯度"]),
      lng: clean(r["WGS84經度"]),
    },
  });
}

console.log("home-nursing mapped:", incoming.length);

const json = {
  category: "home-nursing",
  updatedAt: new Date().toISOString(),
  count: incoming.length,
  institutions: incoming,
};

fs.writeFileSync(OUT, JSON.stringify(json, null, 2) + "\n", "utf8");
console.log("wrote:", OUT, "count:", json.count);
