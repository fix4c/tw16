// 健保署「固定看診時段」文字 → 21 字元字串（週一到週日 × 上午/下午/晚上；1=看診、0=休診）
const RE = /星期([一二三四五六日])(上午|下午|晚上)(看診|休診)/g;
const DAY = { 一: 0, 二: 1, 三: 2, 四: 3, 五: 4, 六: 5, 日: 6 };
const PART = { 上午: 0, 下午: 1, 晚上: 2 };

export function toHourBits(s) {
  const bits = new Array(21).fill(null);
  for (const m of String(s || "").matchAll(RE)) {
    const i = DAY[m[1]] * 3 + PART[m[2]];
    if (bits[i] === null) bits[i] = m[3] === "看診" ? "1" : "0";
  }
  return bits.includes(null) ? null : bits.join("");
}

// 沒有完整 21 個時段就回傳空物件，避免在 JSON 裡留下 "hours": null
export function hoursExtra(s) {
  const b = toHourBits(s);
  return b ? { hours: b } : {};
}