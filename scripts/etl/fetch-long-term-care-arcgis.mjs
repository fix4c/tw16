import fs from "node:fs";
import path from "node:path";

const DATA_DIR = "data/institutions";
const BASE = "https://services4.arcgis.com/qxKrACmhWOm9bbby/ArcGIS/rest/services/30426長照abc據點/FeatureServer/0/query";

function parseCityDistrict(address) {
  if (!address) return { city: "", district: "" };
  const n = address.replace(/^台/, "臺").trim();
  const m = n.match(/^(.{2,3}[市縣])(.{2,4}[區市鎮鄉])/);
  if (m) return { city: m[1], district: m[2] };
  const c = n.match(/^(.{2,3}[市縣])/);
  return { city: c ? c[1] : "", district: "" };
}

async function fetchPage(offset) {
  const url = `${BASE}?where=1%3D1&outFields=*&returnGeometry=false&f=json&resultOffset=${offset}&resultRecordCount=1000`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

async function main() {
  const all = [];
  let offset = 0;
  while (true) {
    process.stdout.write(`fetching offset=${offset}... `);
    const page = await fetchPage(offset);
    const features = page.features || [];
    console.log(`got ${features.length}`);
    if (features.length === 0) break;
    all.push(...features.map(f => f.attributes));
    offset += features.length;
    if (features.length < 1000) break;
  }
  console.log(`total raw features: ${all.length}`);

  // 按機構代碼聚合，服务项目合并成数组
  const byCode = new Map();
  for (const a of all) {
    const code = a["機構代碼"] || "";
    const name = (a["機構名稱"] || "").trim();
    const address = (a["地址全址"] || "").trim();
    if (!name && !address) continue;
    const serviceItem = (a["特約服務項目"] || "").trim();
    const key = code || `${name}||${address}`;
    if (!byCode.has(key)) {
      const { city, district } = parseCityDistrict(address);
      byCode.set(key, {
        name,
        address,
        phone: (a["機構電話"] || "").trim(),
        city,
        district,
        extra: {
          code,
          oabc: a["O_ABC"] || "",
          type: a["機構種類"] || "",
          serviceItems: [],
          owner: a["機構負責人姓名"] || "",
          ...(a["經度"] && { lng: String(a["經度"]) }),
          ...(a["緯度"] && { lat: String(a["緯度"]) }),
          ...(a["最後異動時間"] && { lastModified: a["最後異動時間"] }),
        },
      });
    }
    const rec = byCode.get(key);
    if (serviceItem && !rec.extra.serviceItems.includes(serviceItem)) {
      rec.extra.serviceItems.push(serviceItem);
    }
  }

  const incoming = [...byCode.values()];
  console.log(`aggregated institutions: ${incoming.length}`);

  const file = path.join(DATA_DIR, "long-term-care.json");
  let json;
  if (fs.existsSync(file)) {
    json = JSON.parse(fs.readFileSync(file, "utf8"));
  } else {
    json = { category: "long-term-care", updatedAt: "", count: 0, institutions: [] };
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
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + "\n", "utf8");
  console.log(`long-term-care: added ${added}, total ${json.count}`);
}

main().catch(e => { console.error(e); process.exit(1); });
