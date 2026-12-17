import fs from "node:fs";
const file = "lib/institutions/categories.ts";
let s = fs.readFileSync(file, "utf8");
if (s.includes('slug: "medical-lab"')) {
  console.log("already exists");
  process.exit(0);
}
const marker = 'slug: "postpartum-care"';
const idx = s.indexOf(marker);
if (idx < 0) { console.error("找不到 postpartum-care 行"); process.exit(1); }
const lineStart = s.lastIndexOf("\n", idx);
const newLine = '\n    { slug: "medical-lab", label: "醫事檢驗所", shortLabel: "醫檢所", icon: "🔬", description: "全台健保特約醫事檢驗所", source: "健保署" },';
s = s.slice(0, lineStart) + newLine + s.slice(lineStart);
fs.writeFileSync(file, s, "utf8");
console.log("inserted medical-lab before postpartum-care");
