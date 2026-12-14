import fs from "node:fs";
import path from "node:path";
import { formatPhone } from "./normalize.mjs";

const WRITE = process.argv.includes("--write");
const dir = path.join(process.cwd(), "data", "institutions");
let shown = 0, total = 0;

for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  const file = path.join(dir, f);
  const j = JSON.parse(fs.readFileSync(file, "utf8"));
  let n = 0;
  for (const i of j.institutions || []) {
    const p = i.phone || "";
    const d = p.replace(/\D/g, "");
    if (!d.startsWith("0") || d.length < 9 || d.length > 10 || d.startsWith("080") || d.startsWith("09")) continue;
    const next = formatPhone(d);
    if (next !== p) {
      if (shown < 10) { console.log(`${f}: ${p}  ->  ${next}`); shown++; }
      i.phone = next;
      n++;
    }
  }
  total += n;
  console.log(`${f}: 修正 ${n} 筆`);
  if (WRITE && n > 0) fs.writeFileSync(file, JSON.stringify(j, null, 2), "utf8");
}
console.log(WRITE ? `已寫入，共 ${total} 筆` : `預覽模式，共 ${total} 筆（加 --write 才會寫入）`);
