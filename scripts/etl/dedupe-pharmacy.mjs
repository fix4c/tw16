import fs from "node:fs";

const FILE = "data/institutions/pharmacy.json";

function normPhone(p) {
  return (p || "").replace(/\D/g, "");
}

function normAddress(a) {
  let s = (a || "").replace(/\s+/g, "");
  // 全角数字 → 半角
  s = s.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
  // 中文数字 → 阿拉伯（一~九，不含十，避免误伤「十段」等）
  const map = { "一":1,"二":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9 };
  s = s.replace(/[一二三四五六七八九]/g, c => map[c]);
  return s;
}

function mergeExtra(a, b) {
  const out = { ...b, ...a };
  for (const k of Object.keys(out)) {
    if (!out[k]) delete out[k];
  }
  return out;
}

const j = JSON.parse(fs.readFileSync(FILE, "utf8"));
const before = j.institutions.length;

const map = new Map();
for (const x of j.institutions) {
  const phoneKey = normPhone(x.phone);
  const addrKey = normAddress(x.address);
  const key = phoneKey
    ? `${x.name}||P:${phoneKey}`
    : `${x.name}||A:${addrKey}`;
  if (!map.has(key)) {
    map.set(key, x);
  } else {
    const prev = map.get(key);
    // 保留有 code 的记录优先
    const keepNew = (x.extra?.code && !prev.extra?.code) ||
                    (x.extra?.hours && !prev.extra?.hours);
    const base = keepNew ? x : prev;
    const other = keepNew ? prev : x;
    base.extra = mergeExtra(base.extra, other.extra);
    map.set(key, base);
  }
}

j.institutions = [...map.values()];
j.count = j.institutions.length;
j.updatedAt = new Date().toISOString();
fs.writeFileSync(FILE, JSON.stringify(j, null, 2) + "\n", "utf8");
console.log(`pharmacy: ${before} → ${j.count} (removed ${before - j.count})`);
