import fs from "node:fs";
import { StringDecoder } from "node:string_decoder";

/**
 * 自动检测并解码 CSV（UTF-8 BOM / UTF-8 / UTF-16LE / BIG5）
 * BIG5 交给 Node 的 TextDecoder('big5')，Node 18+ 内置
 */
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
    // 先试 UTF-8，出现替换符 U+FFFD 再退回 BIG5
    const utf8 = new TextDecoder("utf-8", { fatal: false }).decode(buf);
    text = utf8.includes("\uFFFD") ? new TextDecoder("big5").decode(buf) : utf8;
  }
  text = text.replace(/^\uFEFF/, "");
  return parseCsv(text);
}

/** 简易 CSV 解析：支持双引号转义、字段内逗号、CRLF/LF */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { field += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { field += ch; }
    } else {
      if (ch === '"') { inQuotes = true; }
      else if (ch === ",") { row.push(field); field = ""; }
      else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
      else if (ch === "\r" && next === "\n") { /* 忽略，等 \n */ }
      else { field += ch; }
    }
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }

  if (rows.length === 0) return [];
  const header = rows[0].map((h) => h.trim());
  return rows.slice(1)
    .filter((r) => r.length === header.length && r.some((c) => c.trim() !== ""))
    .map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? "").trim()])));
}