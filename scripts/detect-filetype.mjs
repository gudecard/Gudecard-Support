#!/usr/bin/env node
/**
 * 文件类型识别：按文件头魔数（magic number）判定真实格式
 * 飞书原文不带扩展名，必须靠魔数判定，否则会出现 .bin 之类的无意义后缀
 */
import fs from 'node:fs';

const SIGS = [
  { ext: 'png',  mime: 'image/png',       bytes: [0x89, 0x50, 0x4E, 0x47] },
  { ext: 'jpg',  mime: 'image/jpeg',      bytes: [0xFF, 0xD8, 0xFF] },
  { ext: 'gif',  mime: 'image/gif',       bytes: [0x47, 0x49, 0x46, 0x38] },
  { ext: 'webp', mime: 'image/webp',      bytes: [0x52, 0x49, 0x46, 0x46] },
  { ext: 'bmp',  mime: 'image/bmp',       bytes: [0x42, 0x4D] },
  { ext: 'pdf',  mime: 'application/pdf', bytes: [0x25, 0x50, 0x44, 0x46] },
  { ext: 'zip',  mime: 'application/zip', bytes: [0x50, 0x4B, 0x03, 0x04] },
  { ext: 'mp4',  mime: 'video/mp4',       bytes: [0x00, 0x00, 0x00, 0x18], offset: 4 },
  { ext: 'mp4',  mime: 'video/mp4',       bytes: [0x00, 0x00, 0x00, 0x20], offset: 4 },
  { ext: 'webm', mime: 'video/webm',      bytes: [0x1A, 0x45, 0xDF, 0xA3] },
  { ext: 'mov',  mime: 'video/quicktime', bytes: [0x00, 0x00, 0x00, 0x14], offset: 4 },
  { ext: 'exe',  mime: 'application/vnd.microsoft.portable-executable', bytes: [0x4D, 0x5A] },
  { ext: 'rar',  mime: 'application/vnd.rar', bytes: [0x52, 0x61, 0x72, 0x21] },
  { ext: '7z',   mime: 'application/x-7z-compressed', bytes: [0x37, 0x7A, 0xBC, 0xAF] },
];

export function detectType(filePath) {
  let fd;
  try {
    fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(16);
    fs.readSync(fd, buf, 0, 16, 0);
    for (const s of SIGS) {
      const off = s.offset || 0;
      let match = true;
      for (let i = 0; i < s.bytes.length; i++) {
        if (buf[off + i] !== s.bytes[i]) { match = false; break; }
      }
      if (match) return { ext: s.ext, mime: s.mime };
    }
    // MP4 变体：ftyp 在偏移 4
    const ftyp = buf.slice(4, 8).toString('latin1');
    if (ftyp === 'ftyp') return { ext: 'mp4', mime: 'video/mp4' };
    // 文本类兜底
    const head = buf.slice(0, 16).toString('utf8');
    if (/^[\x20-\x7E\s]+$/.test(head)) return { ext: 'txt', mime: 'text/plain' };
    return { ext: 'bin', mime: 'application/octet-stream' };
  } catch {
    return { ext: 'bin', mime: 'application/octet-stream' };
  } finally {
    if (fd !== undefined) try { fs.closeSync(fd); } catch { /* ignore */ }
  }
}

// 直接执行时打印识别结果
const invokedDirectly = process.argv[1]
  && import.meta.url === new URL(`file:///${process.argv[1].replace(/\\/g, '/')}`).href;
if (invokedDirectly || process.argv[1]?.endsWith('detect-filetype.mjs')) {
  for (const p of process.argv.slice(2)) {
    const t = detectType(p);
    console.log(`${p}\t${t.ext}\t${t.mime}`);
  }
}
