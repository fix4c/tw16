export const CITY_ALIAS = new Map([
  ["台北市", "臺北市"], ["台北", "臺北市"], ["臺北", "臺北市"],
  ["台中市", "臺中市"], ["台中", "臺中市"], ["臺中", "臺中市"],
  ["台南市", "臺南市"], ["台南", "臺南市"], ["臺南", "臺南市"],
  ["台東縣", "臺東縣"], ["台東", "臺東縣"],
]);

const CITY_LIST = [
  "基隆市", "臺北市", "新北市", "桃園市", "新竹市", "新竹縣", "苗栗縣",
  "臺中市", "彰化縣", "南投縣", "雲林縣", "嘉義市", "嘉義縣",
  "臺南市", "高雄市", "屏東縣", "宜蘭縣", "花蓮縣", "臺東縣",
  "澎湖縣", "金門縣", "連江縣",
];

/** 从地址字符串开头解析县市；兼容 台/臺 */
export function parseCity(address) {
  if (!address) return null;
  const trimmed = address.trim();
  for (const city of CITY_LIST) {
    if (trimmed.startsWith(city)) return city;
    // 台 ↔ 臺 互换尝试
    const alt = city.replace(/臺/g, "台");
    if (trimmed.startsWith(alt)) return city;
  }
  // 模糊：前 3 个字
  const head = trimmed.slice(0, 3);
  return CITY_ALIAS.get(head) ?? null;
}

/** 从地址抽出行政区（县市之后到「区/乡/镇/市」为止） */
export function parseDistrict(address, city) {
  if (!address || !city) return undefined;
  const rest = address.slice(city.length);
  const m = rest.match(/^(.{1,5}?[區鄉鎮市])/);
  if (!m) return undefined;
  let d = m[1];
  if (d.endsWith("市") && rest[d.length] === "區") d += "區";
  return d;
}

/** 台湾电话格式化：(02)2501-3862 / 04-2231-1234 / 0912-345-678 */
export function formatPhone(raw) {
  if (!raw) return "";
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("09") && digits.length === 10) {
    return `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  if (digits.startsWith("0") && digits.length >= 9) {
    const areaLen = getAreaLen(digits);
    const area = digits.slice(0, areaLen);
    const rest = digits.slice(areaLen);
    const mid = rest.length > 4 ? rest.slice(0, rest.length - 4) : rest;
    const tail = rest.length > 4 ? rest.slice(-4) : "";
    return tail ? `(${area})${mid}-${tail}` : `(${area})${mid}`;
  }
  return raw.trim();
}
/** 舊縣名 → 現行縣市（2010、2014 升格前的地址） */
const LEGACY_PREFIX = [
  ["桃園縣", "桃園市"],
  ["臺北縣", "新北市"], ["台北縣", "新北市"],
  ["臺中縣", "臺中市"], ["台中縣", "臺中市"],
  ["臺南縣", "臺南市"], ["台南縣", "臺南市"],
  ["高雄縣", "高雄市"],
];
export function fixLegacyCounty(address) {
  if (!address) return address;
  const a = address.trim().replace(/\u5DFF/g, "市");
  // 地址漏寫「市」字：嘉義西區…、嘉義東區… -> 嘉義市西區…、嘉義市東區…
  if (/^嘉義(東區|西區)/.test(a)) return "嘉義市" + a.slice(2);
  for (const [oldName, newName] of LEGACY_PREFIX) {
    if (a.startsWith(oldName)) return newName + a.slice(oldName.length);
  }
  return a;
}

/** 區碼長度：多數 2 碼；037/049/082/089 為 3 碼；0826/0836 為 4 碼 */
function getAreaLen(d) {
  if (/^0(826|836)/.test(d)) return 4;
  if (/^0(37|49|82|89)/.test(d)) return 3;
  return 2;
}
