import fs from "node:fs";
const file = "lib/institutions/categories.ts";
let s = fs.readFileSync(file, "utf8");
if (s.includes('slug: "home-nursing"')) {
  console.log("already exists");
  process.exit(0);
}
const marker = 'slug: "postpartum-care"';
const idx = s.indexOf(marker);
if (idx < 0) { console.error("找不到 postpartum-care 行"); process.exit(1); }
const lineStart = s.lastIndexOf("\n", idx);
const newLine = '\n    { slug: "home-nursing", label: "居家護理", shortLabel: "居家護理", icon: "🏡", description: "全台居家護理所", source: "衛福部照護司" },';
s = s.slice(0, lineStart) + newLine + s.slice(lineStart);
fs.writeFileSync(file, s, "utf8");
console.log("inserted home-nursing before postpartum-care");
