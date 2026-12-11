import fs from "node:fs";
const dir = process.argv[2] || "data/institutions";
for (const f of fs.readdirSync(dir).filter(x => x.endsWith(".json"))) {
  const j = JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8"));
  const a = Array.isArray(j) ? j : (j.items || j.data || Object.values(j).find(Array.isArray) || []);
  const c = {};
  for (const r of a) { const k = r.city || r.county || "?"; c[k] = (c[k] || 0) + 1; }
  console.log(`\n== ${f}: ${a.length} 筆, ${Object.keys(c).length} 縣市`);
  console.log(JSON.stringify(c));
  if (a[0]) console.log("欄位:", Object.keys(a[0]).join(", "));
}

