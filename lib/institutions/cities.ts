export const CITIES = [
  "臺北市", "新北市", "桃園市", "臺中市", "臺南市", "高雄市",
  "基隆市", "新竹市", "嘉義市",
  "新竹縣", "苗栗縣", "彰化縣", "南投縣", "雲林縣", "嘉義縣",
  "屏東縣", "宜蘭縣", "花蓮縣", "臺東縣", "澎湖縣", "金門縣", "連江縣",
] as const;

export type City = (typeof CITIES)[number];

export function normalizeCity(raw: string): string {
  return raw.replace(/台/g, "臺");
}

export function parseCityFromAddress(address: string): string | null {
  if (!address) return null;
  const m = address.match(/^(.{2,3}[市縣])/);
  if (!m) return null;
  const c = normalizeCity(m[1]);
  return (CITIES as readonly string[]).includes(c) ? c : null;
}
