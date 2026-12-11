import fs from "node:fs";
import path from "node:path";
import { readCsvAuto } from "./read-csv.mjs";
import { parseCity, parseDistrict, formatPhone } from "./normalize.mjs";

const ROOT = process.cwd();
const INPUT = path.join(ROOT, "raw", "health-center", "clinics-all.csv");
const OUTPUT = path.join(ROOT, "raw", "health-center", "all.csv");

if (!fs.existsSync(INPUT)) {
  console.error(`❌ 找不到 ${INPUT}，请先运行第一步下载`);
  process.exit(1);
}

console.log(`读取 ${path.basename(INPUT)} …`);
const rows = readCsvAuto(INPUT);
console.log(`  总行数: ${rows.length}`);

// 筛选：机构名称包含「衛生所」或「卫生所」
const healthCenters = rows.filter((r) => {
  const name = r["醫事機構名稱"] || r["機構名稱"] || "";
  return name.includes("衛生所") || name.includes("卫生所");
});

console.log(`  筛选出卫生所: ${healthCenters.length} 笔`);

if (healthCenters.length === 0) {
  console.error("❌ 0 笔，请检查列名是否为「醫事機構名稱」");
  process.exit(1);
}

// 转换成 build-institutions.mjs 的 health-center 适配器能识别的列名
const normalized = healthCenters.map((r) => {
  const name = r["醫事機構名稱"] || r["機構名稱"] || "";
  const address = r["地址"] || r["機構地址"] || "";
  const phone = r["電話"] || r["機構電話"] || "";
  const code = r["醫事機構代碼"] || r["機構代碼"] || "";

  const city = parseCity(address) || parseCity(r["縣市別"] || "");
  const district = parseDistrict(address, city) || "";

  return {
    "機構名稱": name,
    "地址": address,
    "電話": phone,
    "醫事機構代碼": code,
    "縣市": city,
    "行政區": district,
  };
});

// 写出 CSV（用逗号分隔，UTF-8 BOM 让 Excel 正常打开）
const header = Object.keys(normalized[0]);
const lines = [
  header.join(","),
  ...normalized.map((row) =>
    header.map((k) => `"${String(row[k]).replace(/"/g, '""')}"`).join(",")
  ),
];
fs.writeFileSync(OUTPUT, "\uFEFF" + lines.join("\n"), "utf8");

// 统计县市覆盖
const byCity = {};
for (const r of normalized) byCity[r["縣市"]] = (byCity[r["縣市"]] || 0) + 1;
const cityCount = Object.keys(byCity).length;

console.log(`✅ 已输出: ${path.relative(ROOT, OUTPUT)}`);
console.log(`   卫生所笔数: ${normalized.length}`);
console.log(`   覆盖县市数: ${cityCount} / 22`);
console.log(`   县市分布:`);
Object.entries(byCity)
  .sort((a, b) => b[1] - a[1])
  .forEach(([city, n]) => console.log(`     ${city}: ${n} 笔`));