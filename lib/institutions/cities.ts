export const CITIES = [
  // ── 西部走廊：由北而南 ──
  "基隆市", "臺北市", "新北市", "桃園市",
  "新竹市", "新竹縣", "苗栗縣",
  "臺中市", "彰化縣", "南投縣", "雲林縣",
  "嘉義市", "嘉義縣", "臺南市", "高雄市", "屏東縣",
  // ── 東部：由北而南 ──
  "宜蘭縣", "花蓮縣", "臺東縣",
  // ── 離島 ──
  "澎湖縣", "金門縣", "連江縣",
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