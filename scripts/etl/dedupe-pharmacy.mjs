import fs from "node:fs";

const FILE = "data/institutions/pharmacy.json";

function normAddress(a) {
  let s = (a || "").replace(/\s+/g, "");
  s = s.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
  const m = { "一":1,"二":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9 };
  s = s.replace(/[一二三四五六七八九]/g, c => m[c]);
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
  const addrKey = normAddress(x.address);
  const key = `${x.name}||A:${addrKey}`;
  if (!map.has(key)) {
    map.set(key, x);
  } else {
    const prev = map.get(key);
    const keepNew = (x.extra?.code && !prev.extra?.code) ||
                    (x.extra?.hours && !prev.extra?.hours) ||
                    (x.phone && !prev.phone);
    const base = keepNew ? x : prev;
    const other = keepNew ? prev : x;
    base.extra = mergeExtra(base.extra, other.extra);
    if (!base.phone && other.phone) base.phone = other.phone;
    map.set(key, base);
  }
}

j.institutions = [...map.values()];
j.count = j.institutions.length;
j.updatedAt = new Date().toISOString();
fs.writeFileSync(FILE, JSON.stringify(j, null, 2) + "\n", "utf8");
console.log(`pharmacy: ${before} → ${j.count} (removed ${before - j.count})`);
