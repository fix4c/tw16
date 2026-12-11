import fs from "node:fs";

export function readCsvAuto(filePath) {
  const buf = fs.readFileSync(filePath);
  let text;

  if (buf.length >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF) {
    text = new TextDecoder("utf-8").decode(buf.subarray(3));
  } else if (buf.length >= 2 && buf[0] === 0xFF && buf[1] === 0xFE) {
    text = new TextDecoder("utf-16le").decode(buf.subarray(2));
  } else if (buf.length >= 2 && buf[0] === 0xFE && buf[1] === 0xFF) {
    text = new TextDecoder("utf-16be").decode(buf.subarray(2));
  } else {
    const utf8 = new TextDecoder("utf-8", { fatal: false }).decode(buf);
    text = utf8.includes("\uFFFD") ? new TextDecoder("big5").decode(buf) : utf8;
  }
  text = text.replace(/^\uFEFF/, "");

  const trimmed = text.trimStart();
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(text);
      const arr = Array.isArray(parsed)
        ? parsed
        : (parsed.data || parsed.records || parsed.result || [parsed]);
      if (Array.isArray(arr) && arr.length > 0) {
        return arr;
      }
    } catch {
      // JSON 解析失败，退回 CSV 解析
    }
  }

  return parseCsv(text);
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  const NEWLINE = "\n";
  const CARRIAGE = "\r";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { field += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { field += ch; }
    } else {
      if (ch === '"') { inQuotes = true; }
      else if (ch === ',') { row.push(field); field = ""; }
      else if (ch === NEWLINE) { row.push(field); rows.push(row); row = []; field = ""; }
      else if (ch === CARRIAGE && next === NEWLINE) { /* skip, 下一轮处理 \n */ }
      else if (ch === CARRIAGE) { row.push(field); rows.push(row); row = []; field = ""; }
      else { field += ch; }
    }
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }

  if (rows.length === 0) return [];
  const header = rows[0].map(h => h.trim());
  return rows.slice(1)
    .filter(r => r.length === header.length && r.some(c => c.trim() !== ""))
    .map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? "").trim()])));
}
