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
  console.log(`已更新 data/clinics.json，共 ${cleaned.length} 家`);
}

main().catch((err) => {
  console.error("抓取失败：", err);
  process.exit(1);
});