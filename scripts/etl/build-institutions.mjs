import fs from "node:fs";
import path from "node:path";
import { readCsvAuto } from "./read-csv.mjs";
import { parseCity, parseDistrict, formatPhone } from "./normalize.mjs";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "raw");
const OUT_DIR = path.join(ROOT, "data", "institutions");
const PREVIEW_DIR = path.join(OUT_DIR, "_preview");
const DRY_RUN = process.argv.includes("--dry-run");

const ADAPTERS = {
  pharmacy: {
    map: (row) => ({
      name: row["醫事機構名稱"] || row["機構名稱"],
      address: row["地址"] || row["地址全址"],
      phone: row["電話"],
      _rawCity: row["縣市別"] || "",
      _extra: { code: row["醫事機構代碼"] },
    }),
  },

"long-term-care": {
  map: (row) => {
    const r = {};
    for (const k of Object.keys(row)) r[k.trim()] = row[k];
    return {
      name: r["機構名稱"] || r["名稱"] || r["單位名稱"] || r["title"],
      address: r["地址全址"] || r["地址"] || r["長照地址"] || r["address"],
      phone: r["機構電話"] || r["電話"] || r["telephone"],
      _rawCity: r["縣市"] || r["特約縣市"] || r["縣市別"] || "",
      _extra: {
        code: r["機構代碼"] || r["機構代碼 "] || r["編號"],
        type: r["機構種類"] || r["類別"] || r["屬性"],
      },
      _dedupeKey: r["機構代碼"] || r["機構代碼 "] || r["編號"] || null,
    };
  },
},

"smoking-cessation": {
  map: (row) => {
    const r = {};
    for (const k of Object.keys(row)) r[k.trim()] = row[k];
    return {
      name: r["院所名稱"] || r["機構名稱"] || r["醫事機構名稱"],
      address: r["地址"] || r["機構地址"],
      phone: r["電話"] || r["機構電話"] || r["市話"],
      _rawCity: r["縣市"] || r["縣市別"] || "",
      _extra: {
        type: r["醫事機構類別"] || r["機構層級"] || r["層級"],
        code: r["院所代碼"] || r["醫事機構代碼"],
      },
      _dedupeKey: r["院所代碼"] || r["醫事機構代碼"] || null,
    };
  },
},

"medical-device": {
  map: (row) => ({
    name: row["機構名稱"],
    address: row["地址"],
    phone: row["電話"],
    _rawCity: row["縣市"] || "",
    _extra: {
      code: row["機構代碼"],
      type: row["種類"],
      status: row["開業狀態"],
    },
    _dedupeKey: row["機構代碼"],
  }),
  // 只保留营业中或状态为空的记录，过滤掉歇业
  _filter: (r) => {
    const status = (r["開業狀態"] || "").trim();
    return status === "" || status === "開業";
  },
},

  "nursing-home": {
    map: (row) => ({
      name: row["機構名稱"] || row["機構名稱 "] || row["機構名稱"],
      address: row["地址"] || row["地址全址"] || row["地址 "] || row["機構地址"],
      phone: row["機構電話"] || row["電話"] || row["電話 "] || row["連絡電話"],
      _rawCity: row["縣市別"] || row["縣市"] || row["縣市 "] || row["縣市別 "],
      _extra: {
        code: row["機構代碼"] || row["機構代碼 "],
        type: row["機構類別"] || row["機構類型"] || row["類型"] || row["類別"],
      },
      _dedupeKey: row["機構代碼"] || row["機構代碼 "] || null,
    }),
    _filter: (r) => {
      // 容错多种列名
      const type = (r["機構類別"] || r["機構類型"] || r["類型"] || r["類別"] || "").toString().trim();
      if (!type) return false;
      // 一般护理之家才留，排除产后护理（产后单独走 postpartum-care）
      return type.includes("一般護理之家") || type.includes("一般护理之家");
    },
  },

  "postpartum-care": {
    map: (row) => ({
      name: row["機構名稱"] || row["機構名稱 "] || row["機構名稱"],
      address: row["地址"] || row["地址全址"] || row["地址 "] || row["機構地址"],
      phone: row["機構電話"] || row["電話"] || row["電話 "] || row["連絡電話"],
      _rawCity: row["縣市別"] || row["縣市"] || row["縣市 "] || row["縣市別 "],
      _extra: {
        code: row["機構代碼"] || row["機構代碼 "],
        type: row["機構類別"] || row["機構類型"] || row["類型"] || row["類別"],
      },
      _dedupeKey: row["機構代碼"] || row["機構代碼 "] || null,
    }),
    _filter: (r) => {
      const type = (r["機構類別"] || r["機構類型"] || r["類型"] || r["類別"] || "").toString().trim();
      if (!type) return false;
      // 产后护理之家才留
      return type.includes("產後護理") || type.includes("产后护理") || type.includes("產後");
    },
  },
  "animal-hospital": {
    map: (row) => ({
      name: row["機構名稱"] || row["醫院名稱"] || row["Name"],
      address: row["機構地址"] || row["地址"] || row["Address"],
      phone: row["機構電話"] || row["電話"] || row["Phone"],
      _rawCity: row["縣市"] || row["Area"] || "",
      _extra: { license: row["字號"] || row["開業證號"], vet: row["負責獸醫"] },
    }),
  },
  nursery: {
    map: (row) => ({
      name: row["機構名稱"] || row["托嬰中心名稱"] || row["中心名稱"] || row["title"],
      address: row["地址"] || row["機構地址"] || row["address"],
      phone: row["電話"] || row["機構電話"] || row["localcallservice"],
      _rawCity: row["縣市"] || row["county"] || "",
      _extra: { type: row["屬性"], capacity: row["收托人數"] || row["person"] },
    }),
  },
  "health-center": {
    map: (row) => ({
      name: row["機構名稱"] || row["單位名稱"] || row["衛生所名稱"],
      address: row["地址"] || row["機構地址"],
      phone: row["電話"] || row["機構電話"],
      _rawCity: row["市"] || row["縣市"] || "",
      _extra: { code: row["醫事機構代碼"] || row["機構代碼"] },
    }),
  },
  "blood-donation": {
    map: (row) => ({
      name: row["固定捐血點名稱"] || row["名稱"] || row["地點"],
      address: row["地址"],
      phone: row["電話"],
      _rawCity: row["縣市"] || "",
      _extra: { hours: row["作業時間"] },
    }),
  },
};

function processCategory(category, adapter, csvFiles) {
  const all = [];
  let totalRows = 0;
  let skippedFiles = 0;

  for (const file of csvFiles) {
    console.log(`  读取 ${path.basename(file)} …`);
    const stat = fs.statSync(file);
    if (stat.size < 200) {
      console.warn(`    ⚠️ 文件过小（${stat.size} bytes），跳过`);
      skippedFiles++;
      continue;
    }
    let rows;
    try {
      rows = readCsvAuto(file);
    } catch (e) {
      console.error(`    ❌ 解析失败: ${e.message}`);
      skippedFiles++;
      continue;
    }
    if (rows.length === 0) {
      console.warn(`    ⚠️ 0 行数据，跳过`);
      skippedFiles++;
      continue;
    }
    console.log(`    原始行数: ${rows.length}`);
    totalRows += rows.length;

    for (const row of rows) {
      if (adapter._filter && !adapter._filter(row)) continue;
      let mapped;
      try { mapped = adapter.map(row); } catch { continue; }
      if (!mapped.name || !mapped.address) continue;
      const city = parseCity(mapped.address) || parseCity(mapped._rawCity);
      if (!city) continue;
      const district = parseDistrict(mapped.address, city);
      all.push({
        name: mapped.name.trim(),
        address: mapped.address.trim(),
        phone: formatPhone(mapped.phone || ""),
        city,
        district,
        ...(mapped._extra ? { extra: mapped._extra } : {}),
        ...(mapped._dedupeKey ? { _k: mapped._dedupeKey } : {}),
      });
    }
  }

  const seen = new Set();
  const deduped = [];
  for (const item of all) {
    const key = item._k || `${item.name}|${item.address}`;
    if (seen.has(key)) continue;
    seen.add(key);
    delete item._k;
    deduped.push(item);
  }

  const byCity = {};
  for (const item of deduped) byCity[item.city] = (byCity[item.city] || 0) + 1;

  const out = {
    category,
    updatedAt: new Date().toISOString().slice(0, 10),
    count: deduped.length,
    institutions: deduped,
  };

  const targetDir = DRY_RUN ? PREVIEW_DIR : OUT_DIR;
  fs.mkdirSync(targetDir, { recursive: true });
  const outFile = path.join(targetDir, `${category}.json`);
  fs.writeFileSync(outFile, JSON.stringify(out, null, 2), "utf8");

  console.log(
    `  ${DRY_RUN ? "预览" : "✅ 写入"}: ${path.relative(ROOT, outFile)} (${deduped.length} 笔 / 原始 ${totalRows} 行${skippedFiles ? `, 跳过 ${skippedFiles} 个无效文件` : ""})`
  );
  const top = Object.entries(byCity).sort((a, b) => b[1] - a[1]).slice(0, 5);
  if (top.length) console.log(`  县市 Top5: ${top.map(([c, n]) => `${c}(${n})`).join(", ")}`);
  return { count: deduped.length, rawRows: totalRows };
}

const categories = Object.keys(ADAPTERS);
const stats = {};
let grandTotal = 0;

for (const cat of categories) {
  const dir = path.join(RAW_DIR, cat);
  if (!fs.existsSync(dir)) { console.log(`⏭️  ${cat}: 无目录`); continue; }
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".csv")).map((f) => path.join(dir, f));
  if (files.length === 0) { console.log(`⏭️  ${cat}: 无 CSV`); continue; }

  console.log(`\n🔄 ${cat} (${files.length} 个 CSV)`);
  const result = processCategory(cat, ADAPTERS[cat], files);
  stats[cat] = result;
  grandTotal += result.count;
}

console.log(`\n${DRY_RUN ? "🔍 DRY-RUN 完成" : "✅ 全部写入完成"}，合计 ${grandTotal} 笔`);
if (DRY_RUN) console.log(`预览目录: ${path.relative(ROOT, PREVIEW_DIR)}`);

console.log("\n=== 汇总 ===");
for (const [cat, s] of Object.entries(stats)) {
  console.log(`  ${cat.padEnd(20)} ${String(s.count).padStart(6)} 笔  (原始 ${s.rawRows} 行)`);
}