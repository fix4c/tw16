import fs from "fs";

const API_BASE = "https://info.nhi.gov.tw/api/iode0010/v1/rest/datastore/A21030000I-D21004-009";
const PAGE_SIZE = 1000;

// 2014 年升格前的舊地址：桃園縣XX市/鎮/鄉 -> 桃園市XX區
function fixLegacyAddress(a) {
  return (a || "").trim().replace(/^桃園縣(.{1,3}?)[市鎮鄉]/, "桃園市$1區");
}

// 終止合約或歇業日期（CLOSESHOP）早於今天（台灣時間）者，視為已終止特約或歇業，不列入
const TODAY_TW = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10).replace(/-/g, "");
function isActive(r) {
  const d = String(r["CLOSESHOP"] || "").trim();
  return !/^\d{8}$/.test(d) || d >= TODAY_TW;
}

const HOUR_RE = /星期([一二三四五六日])(上午|下午|晚上)(看診|休診)/g;
const DAY_IDX = { 一: 0, 二: 1, 三: 2, 四: 3, 五: 4, 六: 5, 日: 6 };
const PART_IDX = { 上午: 0, 下午: 1, 晚上: 2 };
// 21 個時段（週一到週日 × 上午/下午/晚上）→ 21 字元字串，1=看診 0=休診；資料不完整則回傳 null
function toHourBits(s) {
  const bits = new Array(21).fill(null);
  for (const m of String(s || "").matchAll(HOUR_RE)) {
    const i = DAY_IDX[m[1]] * 3 + PART_IDX[m[2]];
    if (bits[i] === null) bits[i] = m[3] === "看診" ? "1" : "0";
  }
  return bits.includes(null) ? null : bits.join("");
}
const hoursMap = {};

const fetchOpts = () => ({
  headers: {
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    accept: "application/json",
  },
  signal: AbortSignal.timeout(60000),
});

async function fetchPage(offset) {
  const MAX = 6;
  for (let attempt = 1; attempt <= MAX; attempt++) {
    try {
      return await fetchPageOnce(offset);
    } catch (e) {
      if (attempt === MAX) throw e;
      const wait = attempt * 5000;
      console.log(`  offset ${offset} 失敗 (${(e.cause && e.cause.code) || e.message})，${wait / 1000} 秒後重試 (${attempt}/${MAX})`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

async function fetchPageOnce(offset) {
  const url = `${API_BASE}?limit=${PAGE_SIZE}&offset=${offset}`;
  const res = await fetch(url, fetchOpts());
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  let body = await res.json();
  if (typeof body === "string") body = JSON.parse(body);
  return body;
}

async function main() {
  console.log("开始抓取健保特约机构数据...");
  let all = [];
  let offset = 0;
  let hasMore = true;

  while (hasMore) {
    const data = await fetchPage(offset);
    const records = data.result?.records || (Array.isArray(data) ? data : []);
    if (records.length === 0) {
      if (offset === 0) throw new Error("first page returned 0 records; typeof=" + typeof data + ", preview=" + String(JSON.stringify(data)).slice(0, 150));
      break;
    }

    const mapped = records.filter(isActive).map((r) => ({
      name: r["HOSP_NAME"] || "",
      type: r["HOSP_CODE_CNAME"] || "",
      address: fixLegacyAddress(r["ADDRESS"]),
      phone: r["TEL"] || "",
      specialty: (r["FUNCTYPE_CNAME"] || "") + " " + (r["HOSP_CODE_CNAME"] || ""), // 👈 把機構類型也加進科別裡
    }));

    for (const r of records.filter(isActive)) {
      const bits = toHourBits(r["HOLIDAYDUTY_CNAME"]);
      if (bits) hoursMap[`${r["HOSP_NAME"] || ""}|${fixLegacyAddress(r["ADDRESS"])}`] = bits;
    }
    all.push(...mapped);
    console.log(`  已抓取 ${all.length} 家 (offset: ${offset})`);

    offset += PAGE_SIZE;
    hasMore = records.length === PAGE_SIZE;
  }

  const cleaned = all.filter((c) => c.name && c.address);

let prevTotal = 0;
try { prevTotal = JSON.parse(fs.readFileSync("data/clinics.json", "utf8")).total || 0; } catch {}
if (cleaned.length < 1000 || (prevTotal > 0 && cleaned.length < prevTotal * 0.8)) {
  throw new Error(`abort: fetched ${cleaned.length} clinics but previous file has ${prevTotal}; keeping old data`);
}

  const output = {
    lastUpdated: new Date().toISOString(),
    total: cleaned.length,
    clinics: cleaned,
  };

  fs.writeFileSync("data/clinics.json", JSON.stringify(output, null, 2), "utf8");

  // 看診時段：另存成獨立檔案（只供伺服器端建置讀取，不放進前端會載入的 clinics.json）
  const validKeys = new Set(cleaned.map((c) => `${c.name}|${c.address}`));
  const hours = {};
  for (const k of Object.keys(hoursMap)) if (validKeys.has(k)) hours[k] = hoursMap[k];
  const hoursCount = Object.keys(hours).length;
  let prevHours = 0;
  try { prevHours = JSON.parse(fs.readFileSync("data/clinic-hours.json", "utf8")).total || 0; } catch {}
  if (hoursCount >= 1000 && !(prevHours > 0 && hoursCount < prevHours * 0.8)) {
    fs.writeFileSync("data/clinic-hours.json", JSON.stringify({ lastUpdated: output.lastUpdated, total: hoursCount, hours }), "utf8");
    console.log(`已更新 data/clinic-hours.json，共 ${hoursCount} 家有看診時段`);
  } else {
    console.warn(`警告：看診時段只有 ${hoursCount} 筆（舊檔 ${prevHours} 筆），保留舊檔不覆蓋`);
  }
  console.log(`已更新 data/clinics.json，共 ${cleaned.length} 家`);
}

main().catch((err) => {
  console.error("抓取失败：", err);
  process.exit(1);
});