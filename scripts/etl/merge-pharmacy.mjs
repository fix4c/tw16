import fs from "node:fs";

const CSV = "raw/pharmacy/pharmacy-35_2.csv";
const OUT = "data/institutions/pharmacy.json";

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

const csv = fs.readFileSync(CSV, "utf8");
const rows = csvToObjects(csv);
console.log("raw rows:", rows.length);

const incoming = [];
for (const r of rows) {
  const name = clean(r["機構名稱"]);
  const city = clean(r["地址縣市別"]);
  const district = clean(r["地址鄉鎮市區"]);
  const street = clean(r["地址街道巷弄號"]);
  if (!name || !city) continue;
  const address = `${city}${district}${street}`.trim();
  incoming.push({
    name,
    address,
    phone: clean(r["電話"]),
    city,
    district,
    extra: {
      status: r["機構狀態"] || "",
      owner: r["負責人姓名"] || "",
      ownerGender: r["負責人性別"] || "",
      nhiContract: r["是否為健保特約藥局"] || "",
    },
  });
}
console.log("mapped:", incoming.length);

let json;
if (fs.existsSync(OUT)) {
  json = JSON.parse(fs.readFileSync(OUT, "utf8"));
} else {
  json = { category: "pharmacy", updatedAt: "", count: 0, institutions: [] };
}

const map = new Map();
for (const x of json.institutions) map.set(`${x.name}||${x.address}`, x);
let added = 0;
for (const x of incoming) {
  const k = `${x.name}||${x.address}`;
  if (!map.has(k)) { map.set(k, x); added++; }
}

json.institutions = [...map.values()];
json.count = json.institutions.length;
json.updatedAt = new Date().toISOString();
fs.writeFileSync(OUT, JSON.stringify(json, null, 2) + "\n", "utf8");
console.log(`pharmacy: added ${added}, total ${json.count}`);
