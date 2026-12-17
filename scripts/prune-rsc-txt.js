// scripts/prune-rsc-txt.js
// 移除 Next.js 靜態導出時生成的 RSC Payload .txt 檔案
// 依「內容特徵」判斷，避免誤刪 robots.txt / ads.txt 等靜態資產

const fs = require('fs');
const path = require('path');

const outDir = path.resolve(__dirname, '..', 'out');

if (!fs.existsSync(outDir)) {
  console.log('out/ 目錄不存在，跳過清理。');
  process.exit(0);
}

const NAME_WHITELIST = new Set([
  'robots.txt',
  'ads.txt',
  'humans.txt',
  'security.txt',
  'llms.txt',
]);

// RSC payload 檔案開頭第一個非空白字元通常是數字 + 冒號（如 "1:"、"2:"、"3:"）
// 或包含 "$Sreact.fragment" 字串
function isRscPayload(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(512);
    const n = fs.readSync(fd, buf, 0, 512, 0);
    fs.closeSync(fd);
    const head = buf.slice(0, n).toString('utf8');
    // RSC payload 特徵：包含 "$Sreact.fragment" 或開頭是數字冒號（如 "1:" "2:" "3:"）
    if (head.includes('$Sreact.fragment')) return true;
    if (/^\s*\d+:/.test(head)) return true;
    return false;
  } catch (e) {
    // 無法讀取時保守處理：不刪
    return false;
  }
}

let removed = 0;
let kept = 0;
let keptSample = [];
let failed = 0;
const failedSamples = [];

function walk(dir) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (e) {
    console.error(`無法讀取目錄：${dir} - ${e.message}`);
    return;
  }
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
    } else if (entry.name.endsWith('.txt')) {
      // 白名單直接保留
      if (NAME_WHITELIST.has(entry.name)) {
        kept++;
        continue;
      }
      // .well-known 路徑一律保留
      if (fullPath.includes('.well-known')) {
        kept++;
        continue;
      }
      // 依內容特徵判斷
      if (!isRscPayload(fullPath)) {
        kept++;
        if (keptSample.length < 10) keptSample.push(fullPath);
        continue;
      }
      try {
        fs.unlinkSync(fullPath);
        removed++;
      } catch (e) {
        failed++;
        if (failedSamples.length < 5) {
          failedSamples.push({ path: fullPath, error: e.message });
        }
      }
    }
  }
}

walk(outDir);

console.log(`已移除 ${removed} 個 RSC payload .txt（失敗 ${failed} 個），保留 ${kept} 個非 RSC .txt。`);
if (keptSample.length > 0) {
  console.log('保留樣本：');
  keptSample.forEach(p => console.log(`  ${p}`));
}
if (failedSamples.length > 0) {
  console.log('失敗樣本：');
  failedSamples.forEach(s => console.log(`  ${s.path} → ${s.error}`));
}
