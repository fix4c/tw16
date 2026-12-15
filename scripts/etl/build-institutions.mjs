import fs from "node:fs";
import path from "node:path";
import { readCsvAuto } from "./read-csv.mjs";
import { parseCity, parseDistrict, formatPhone, fixLegacyCounty } from "./normalize.mjs";
import { hoursExtra } from "./hours.mjs";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "raw");
const OUT_DIR = path.join(ROOT, "data", "institutions");
const PREVIEW_DIR = path.join(OUT_DIR, "_preview");
const DRY_RUN = process.argv.includes("--dry-run");

// 台灣時區今天（YYYYMMDD）：用於過濾已歇業的機構
const TODAY_TW = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10).replace(/-/g, "");

// 健保署看診時段對照表（由 fetch-clinics.mjs 生成），只在 build 時讀，不進前端
let HOURS = {};
try {
  HOURS = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "clinic-hours.json"), "utf8")).hours || {};
} catch { /* 沒有這個檔就不查 */ }
const HOURS_COUNT = HOURS ? Object.keys(HOURS).length : 0;

// 依「機構名稱|縣市」建反向索引，只用於「同縣市同名唯一」的 fallback
const HOURS_BY_CITY_NAME = new Map();
for (const k of Object.keys(HOURS)) {
  const i = k.indexOf("|");
  if (i < 0) continue;
  const name = k.slice(0, i);
  const addr = k.slice(i + 1);
  const cm = addr.match(/^(.{2,3}[市縣])/);
  if (!cm) continue;
  const city = cm[1].replace(/台/g, "臺");
  const ck = name + "|" + city;
  const arr = HOURS_BY_CITY_NAME.get(ck) || [];
  arr.push(k);
  HOURS_BY_CITY_NAME.set(ck, arr);
}

function findHours(name, fixedAddr, city) {
  if (!name || !fixedAddr) return null;
  const exact = HOURS[name + "|" + fixedAddr];
  if (exact) return exact;
  if (!city) return null;
  const arr = HOURS_BY_CITY_NAME.get(name + "|" + city.replace(/台/g, "臺"));
  if (arr && arr.length === 1) return HOURS[arr[0]];
  return null;
}

function hoursIfFound(name, address, rawCity) {
  if (!address || HOURS_COUNT === 0) return {};
  const fixedAddr = fixLegacyCounty(address);
  const city = parseCity(fixedAddr) || parseCity(rawCity);
  const h = findHours(name, fixedAddr, city);
  return h ? { hours: h } : {};
}

const ADAPTERS = {
  pharmacy: {
    map: (row) => ({
      name: row["醫事機構名稱"] || row["機構名稱"],
      address: row["地址"] || row["地址全址"],
      phone: row["電話"],
      _rawCity: row["縣市別"] || "",
      _extra: { code: row["醫事機構代碼"], ...hoursExtra(row["固定看診時段"]) },
    }),
    _filter: (r) => {
      const d = (r["終止合約或歇業日期"] || "").trim();
      if (!/^\d{8}$/.test(d)) return true;
      return d >= TODAY_TW;
    },
  },

  "long-term-care": {
    map: (row) => {
      const r = {};
      for (const k of Object.keys(row)) r[k.trim()] = row[k];
      return {
        name: r["機構名稱"] || r["名稱"] || r["單位名稱"] || r["title"],
        address: r["地址全址"] || r["地址"] || r["長照地址"] || r["address"],
        phone: r["機構電話"] || r["電話"] || r["聯絡電話"] || r["telephone"],
        _rawCity: r["縣市"] || r["特約縣市"] || r["縣市別"] || "",
        _extra: {
          code: r["機構代碼"] || r["機構代碼 "] || r["編號"],
          type: r["機構種類"] || r["類別"] || r["屬性"],
          target: r["收容對象"],
          beds: r["核定總床位數量"],
        },
        _dedupeKey: r["機構代碼"] || r["機構代碼 "] || r["編號"] || null,
      };
    },
  },

  "smoking-cessation": {
    map: (row) => {
      const r = {};
      for (const k of Object.keys(row)) r[k.trim()] = row[k];
      const _name = r["院所名稱"] || r["機構名稱"] || r["醫事機構名稱"];
      const _addr = r["地址"] || r["機構地址"];
      const _city = r["縣市"] || r["縣市別"] || "";
      // 給藥/衛教原始值為 "V" 或空字串，轉為 "1"/""
      const v1 = (v) => (String(v || "").trim().toUpperCase() === "V" ? "1" : "");
      return {
        name: _name,
        address: _addr,
        phone: r["電話"] || r["機構電話"] || r["市話"],
        _rawCity: _city,
        _extra: {
          type: r["醫事機構類別"] || r["機構層級"] || r["層級"],
          code: r["院所代碼"] || r["醫事機構代碼"],
          medication: v1(r["給藥"]),
          education: v1(r["衛教"]),
          ...hoursIfFound(_name, _addr, _city),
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
        beds: row["一般護理之家-開放床數"],
        eval: row["評鑑結果"],
        valid: row["合格效期"],
        lat: row["WGS84緯度"],
        lng: row["WGS84經度"],
      },
      _dedupeKey: row["機構代碼"] || row["機構代碼 "] || null,
    }),
    _filter: (r) => {
      const type = (r["機構類別"] || r["機構類型"] || r["類型"] || r["類別"] || "").toString().trim();
      if (!type) return false;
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
        beds: row["產後護理床-開放床數"],
        eval: row["評鑑結果"],
        valid: row["合格效期"],
        lat: row["WGS84緯度"],
        lng: row["WGS84經度"],
      },
      _dedupeKey: row["機構代碼"] || row["機構代碼 "] || null,
    }),
    _filter: (r) => {
      const type = (r["機構類別"] || r["機構類型"] || r["類型"] || r["類別"] || "").toString().trim();
      if (!type) return false;
      return type.includes("產後護理") || type.includes("产后护理") || type.includes("產後");
    },
  },

  "animal-hospital": {
    map: (row) => {
      const r = {};
      for (const k of Object.keys(row)) r[k.trim()] = row[k];

      // 1. cityHint 初始值（桃园用「地區」）
      let cityHint = r["縣市"] || r["地區"] || r["Area"] || "";

      // 2. 桃园：地區是纯区名 → 映射到桃园市
      const districtToCity = {
        "桃園區": "桃園市", "中壢區": "桃園市", "大溪區": "桃園市",
        "楊梅區": "桃園市", "蘆竹區": "桃園市", "大園區": "桃園市",
        "龜山區": "桃園市", "八德區": "桃園市", "龍潭區": "桃園市",
        "平鎮區": "桃園市", "新屋區": "桃園市", "觀音區": "桃園市",
        "復興區": "桃園市",
      };
      if (cityHint && districtToCity[cityHint]) {
        cityHint = districtToCity[cityHint];
      }

      // 3. 用代码映射（台中 縣市別代碼、台南 CountyCode）
      if (!cityHint) {
        const codeToCity = {
          "63000": "臺北市", "64000": "高雄市", "65000": "新北市",
          "66000": "臺中市", "67000": "臺南市", "68000": "桃園市",
          "10001": "基隆市", "10002": "新竹市", "10004": "新竹縣",
          "10005": "苗栗縣", "10007": "彰化縣", "10008": "南投縣",
          "10009": "雲林縣", "10010": "嘉義縣", "10013": "屏東縣",
          "10015": "宜蘭縣", "10016": "花蓮縣", "10017": "臺東縣",
          "10018": "澎湖縣", "10020": "嘉義市",
          "09007": "金門縣", "09020": "連江縣",
        };
        const rawCode = String(r["縣市別代碼"] || r["CountyCode"] || "").trim();
        if (rawCode && codeToCity[rawCode]) cityHint = codeToCity[rawCode];
      }

      // 4. 构建地址
      let address = r["地址"] || r["機構地址"] || r["Address"] || r["地址-街路門牌"] || r["address"];
      if (!address) {
        const village = r["Village"] || "";
        const street = r["StreetDoorPlate"] || "";
        if (village || street) address = `${village}${street}`.trim();
      }

      // 5. 若地址缺县市前缀则补
      if (cityHint && address) {
        const hasCity = address.includes(cityHint) || address.includes(cityHint.replace(/臺/g, "台"));
        if (!hasCity) address = cityHint + address;
      }

      return {
        name: r["動物醫院名稱"] || r["醫院名稱"] || r["機構名稱"] || r["名稱"] || r["Name"] || r["診療機構名稱"] || r["name"],
        address,
        phone: ((p) => { const d = String(p || "").replace(/\D/g, ""); return d.length === 8 && !d.startsWith("0") && String(address || "").startsWith("新北市") ? "02" + d : p; })(r["電話"] || r["機構電話"] || r["Phone"] || r["tel"]),
        _rawCity: cityHint,
        _extra: {
          license: r["開業證號"] || r["字號"] || r["執照類別"] || r["animal_hospital_license"],
          vet: r["負責獸醫"] || r["負責人"] || r["administrator"],
          services: r["業務類別"],
          hours: r["營業時間"],
          note: r["備註"],
        },
        _dedupeKey: r["開業證號"] || r["字號"] || null,
      };
    },
  },

  nursery: {
    map: (row) => {
      const r = {};
      for (const k of Object.keys(row)) r[k.trim()] = row[k];
      return {
        name: r["機構名稱"] || r["托嬰中心名稱"] || r["中心名稱"] || r["title"],
        address: r["地址"] || r["機構地址"] || r["住址"] || r["address"],
        phone: r["電話"] || r["機構電話"] || r["電話01"] || r["localcallservice"],
        _rawCity: r["縣市"] || r["county"] || "",
        _extra: {
          type: r["機構類型"] || r["屬性"],
          capacity: r["核定收托人數"] || r["可收托人數"] || r["person"] || r["收托人數"],
          actual: r["實際收托人數"],
          eval: r["評鑑結果"],
        },
        _dedupeKey: r["機構名稱"] || r["title"] || null,
      };
    },
  },

  "health-center": {
    map: (row) => {
      const r = {};
      for (const k of Object.keys(row)) r[k.trim()] = row[k];
      // 地址可能是完整地址，也可能拆成 Village + StreetDoorPlate
      let address = r["地址"] || r["機構地址"];
      if (!address && r["Village"] && r["StreetDoorPlate"]) {
        address = `${r["Village"]}${r["StreetDoorPlate"]}`;
      }
      // 若是 StreetDoorPlate 但缺 Village，直接用 StreetDoorPlate
      if (!address && r["StreetDoorPlate"]) {
        address = r["StreetDoorPlate"];
      }
      const _name = r["機構名稱"] || r["單位名稱"] || r["衛生所名稱"];
      const _city = r["市"] || r["縣市"] || "";
      return {
        name: _name,
        address,
        phone: r["電話"] || r["機構電話"],
        _rawCity: _city,
        _extra: { code: r["醫事機構代碼"] || r["機構代碼"], ...hoursIfFound(_name, address, _city) },
        _dedupeKey: r["醫事機構代碼"] || r["機構名稱"] || r["單位名稱"] || null,
      };
    },
  },

  "blood-donation": {
    map: (row) => {
      const r = {};
      for (const k of Object.keys(row)) r[k.trim()] = row[k];
      return {
        name: r["固定捐血點名稱"] || r["捐血室名稱"] || r["名稱"] || r["地點"],
        address: r["地址"] || r["設站地址"],
        phone: r["電話"],
        _rawCity: r["縣市"] || "",
        _extra: { hours: r["作業時間"] },
      };
    },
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
      mapped.address = fixLegacyCounty(mapped.address);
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