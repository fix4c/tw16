import type { Institution } from "./types";

const cache = new WeakMap<Institution, string | null>();

// 桃園市 2014 升格前的舊 district 對照表
const TAOYUAN_OLD_TO_NEW: Record<string, string> = {
  "中壢市": "中壢區", "八德市": "八德區", "大園鄉": "大園區",
  "大溪鎮": "大溪區", "平鎮市": "平鎮區", "新屋鄉": "新屋區",
  "楊梅市": "楊梅區", "楊梅鎮": "楊梅區", "蘆竹鄉": "蘆竹區",
  "龍潭鄉": "龍潭區", "龜山鄉": "龜山區", "復興鄉": "復興區",
  "觀音鄉": "觀音區",
};

function parseFromAddress(address: string, city: string): string | null {
  const a = (address ?? "")
    .trim()
    .replace(/^\d{3,5}[_\s-]+/, "")
    .replace(/^(.{2,3}[市縣])/, (m) => m.replace(/台/g, "臺"));
  if (!a.startsWith(city)) return null;
  const rest = a.slice(city.length);
  const restClean = rest.startsWith(city) ? rest.slice(city.length) : rest;
  if (city === "桃園市" && rest.startsWith("桃園市")) return "桃園區";
  if (city === "嘉義市" && rest.startsWith("嘉義西區")) return "西區";
  if (city === "南投縣" && rest.startsWith("埔里區")) return "埔里鎮";
  if (city === "嘉義縣" && rest.startsWith("中山區")) {
    const rest2 = rest.slice(3);
    const m2 = rest2.match(/^(.{1,4}?[區鄉鎮市])/);
    if (m2) return m2[1].replace(/台/g, "臺");
  }
  if (city === "基隆市" && restClean.startsWith("仁一路")) return "仁愛區";
  const m = restClean.match(/^(.{1,4}?[區鄉鎮市])/);
  if (!m) return null;
  let d = m[1];
  if ((d.endsWith("市") || d.endsWith("鎮") || d.endsWith("鄉")) && restClean[d.length] === "區") d += "區";
  if (TAOYUAN_OLD_TO_NEW[d]) return TAOYUAN_OLD_TO_NEW[d];
  return d.replace(/台/g, "臺");
}

/** 由地址解析行政區（臺／台統一為臺） */
export function resolveDistrict(i: Institution): string | null {
  if (cache.has(i)) return cache.get(i) ?? null;
  let d = parseFromAddress(i.address, i.city);
  if (d === i.city) d = null;
  if (!d) {
    const raw = (i as { district?: string }).district;
    d = raw ? raw.replace(/^[\d_]+/, "").replace(/台/g, "臺") : null;
    if (d === i.city) d = null;
  }
  cache.set(i, d);
  return d;
}

export function filterByDistrict(list: Institution[], district: string): Institution[] {
  return list.filter((i) => resolveDistrict(i) === district);
}

/** 回傳 [行政區, 筆數]，依中文筆畫排序 */
export function districtCounts(list: Institution[]): [string, number][] {
  const m = new Map<string, number>();
  for (const i of list) {
    const d = resolveDistrict(i);
    if (d) m.set(d, (m.get(d) ?? 0) + 1);
  }
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], "zh-Hant-TW"));
}

/**
 * 判斷某個行政區是否應該有獨立頁面。
 * - 一般類別：≥3 筆才有獨立頁（避免薄頁）
 * - 衛生所（health-center）：≥1 筆就保留（每區通常只有 1-2 間，若套用 ≥3 會全部消失）
 */
export function shouldHaveDistrictPage(category: string, count: number): boolean {
  if (category === "health-center") return count >= 1;
  return count >= 3;
}
