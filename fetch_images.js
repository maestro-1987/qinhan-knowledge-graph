/* =========================================================================
   fetch_images.js — 从百度图片搜索下载人物头像（高清优先），存入 images/
   用法： node fetch_images.js
   - 对 data.js 中每个人物用一组查询词搜索，取前若干候选
   - 下载为 images/<id>.jpg，失败自动尝试下一个候选 / 下一个查询词
   - 全部失败则跳过（网站会用 SVG 印章画像兜底）
   ========================================================================= */
"use strict";
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const DATA = require(path.join(__dirname, 'data.js'));
// data.js 用 const 声明，在 CommonJS require 下取不到导出 → 用 Function 沙箱读取
const dataSrc = fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8');
const FIGURES = new Function(dataSrc + '; return FIGURES;')();

const OUT_DIR = path.join(__dirname, 'images');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

/* ---- HTTP GET (follow redirects), returns Buffer ---- */
function getBuf(url, headers = {}, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 6) return reject(new Error('too many redirects'));
    const lib = url.startsWith('http://') ? http : https;
    const req = lib.get(url, {
      headers: Object.assign(
        { 'User-Agent': UA, 'Accept': '*/*', 'Referer': 'https://image.baidu.com/' },
        headers
      ),
      timeout: 15000
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        let loc = res.headers.location;
        if (loc.startsWith('//')) loc = 'https:' + loc;
        return resolve(getBuf(loc, headers, redirects + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('HTTP ' + res.statusCode)); }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    });
    req.on('error', reject);
    req.on('timeout', () => req.destroy(new Error('timeout')));
  });
}

/* ---- Baidu image search → list of image URLs ---- */
async function searchImages(query, count = 12) {
  const kw = encodeURIComponent(query);
  const url = `https://image.baidu.com/search/acjson?tn=resultjson_com&ipn=rj&ct=201326592&fp=result&cl=2&lm=-1&ie=utf-8&oe=utf-8&st=-1&face=0&nc=1&pn=0&rn=${count}&word=${kw}&queryWord=${kw}`;
  const buf = await getBuf(url, {
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'zh-CN,zh;q=0.9',
    'Referer': `https://image.baidu.com/search/index?tn=baiduimage&word=${kw}`,
    'Cookie': 'BAIDUID=0000000000:FG=1'
  });
  let json;
  try { json = JSON.parse(buf.toString('utf8')); }
  catch (e) { return []; }
  const out = [];
  for (const d of (json.data || [])) {
    // 优先高清原图 objURL（多为加密/失效），其次 middleURL / thumbURL
    const cand = [d.objURL, d.middleURL, d.thumbURL, d.hoverURL].filter(Boolean);
    for (const c of cand) { if (!out.includes(c)) out.push(c); }
  }
  return out;
}

/* ---- 验证 buffer 是否为可用图片（魔数 + 大小） ---- */
function isValidImage(buf) {
  if (!buf || buf.length < 2500) return false; // 太小多为占位图
  // JPEG / PNG / WEBP / GIF 魔数
  if (buf[0] === 0xFF && buf[1] === 0xD8) return true;
  if (buf[0] === 0x89 && buf[1] === 0x50) return true;
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46) return true; // RIFF (webp)
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) return true; // GIF
  return false;
}
function extOf(buf) {
  if (buf[0] === 0xFF && buf[1] === 0xD8) return '.jpg';
  if (buf[0] === 0x89 && buf[1] === 0x50) return '.png';
  if (buf[0] === 0x52 && buf[1] === 0x49) return '.webp';
  if (buf[0] === 0x47 && buf[1] === 0x49) return '.gif';
  return '.jpg';
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---- 每个人物的查询词（姓名 + 谥号/别号 + "画像/古画"） ---- */
function queriesFor(fig) {
  const name = fig.name;
  // alt 形如 "秦始皇 · 始皇帝"，取所有别名片段
  const alts = (fig.alt || '')
    .split(/[·•\s、,，]/).map(s => s.trim()).filter(s => s && s !== name);
  const qs = [];
  const tryAdd = (...arr) => arr.forEach(x => { if (x && !qs.includes(x)) qs.push(x); });

  // 1) 别名优先（帝王常以谥号/庙号更知名，如"秦始皇"远胜"嬴政"）
  for (const a of alts) tryAdd(`${a} 画像`, `${a} 古画`);
  // 2) 本名
  tryAdd(`${name} 画像`, `${name} 古画`);
  // 3) 泛化词
  for (const a of alts) tryAdd(`${a} 历史人物`, `${a} 人物图`);
  tryAdd(`${name} 历史人物`, `${name} 人物图`, `${name} 肖像`);
  return qs;
}

/* ---- 校验 URL 形式（objURL 常为加密串，需剔除） ---- */
function isHttpUrl(u) {
  return typeof u === 'string' && /^https?:\/\//i.test(u) && !/\s/.test(u);
}

/* ---- 下载单个人物：依次尝试查询词与候选 URL ---- */
async function fetchOne(fig) {
  const id = fig.id;
  // 已存在则跳过
  const exist = fs.readdirSync(OUT_DIR).find(f => f.startsWith(id + '.'));
  if (exist) { console.log(`  ✓ ${id} 已存在 (${exist})，跳过`); return 'skip'; }

  const queries = queriesFor(fig);
  for (const q of queries) {
    let urls = [];
    try { urls = await searchImages(q, 10); } catch (e) { /* 继续下一个查询 */ }
    for (const u of urls) {
      if (!isHttpUrl(u)) continue; // 跳过加密 objURL
      try {
        const buf = await getBuf(u);
        if (isValidImage(buf)) {
          const ext = extOf(buf);
          fs.writeFileSync(path.join(OUT_DIR, id + ext), buf);
          console.log(`  ✓ ${id} ← "${q}" (${(buf.length / 1024).toFixed(0)}KB${ext})`);
          return 'ok';
        }
      } catch (e) { /* 候选失效，继续 */ }
      await sleep(60);
    }
    await sleep(120);
  }
  console.log(`  ✗ ${id} (${fig.name}) 未获取到可用图片`);
  return 'fail';
}

/* ---- 主流程：限制并发，串行以避免被限流 ---- */
(async () => {
  console.log(`开始下载 ${FIGURES.length} 位人物头像 → images/`);
  let ok = 0, skip = 0, fail = 0;
  const failed = [];
  for (const fig of FIGURES) {
    process.stdout.write(`[${fig.name}] `);
    const r = await fetchOne(fig);
    if (r === 'ok') ok++;
    else if (r === 'skip') skip++;
    else { fail++; failed.push(`${fig.name} (${fig.id})`); }
    await sleep(200);
  }
  console.log('\n==== 完成 ====');
  console.log(`成功 ${ok} · 跳过 ${skip} · 失败 ${fail}`);
  if (failed.length) console.log('失败列表:\n  ' + failed.join('\n  '));
  // 输出清单供前端读取
  const manifest = {};
  for (const f of fs.readdirSync(OUT_DIR)) {
    const id = f.replace(/\.[^.]+$/, '');
    manifest[id] = 'images/' + f;
  }
  fs.writeFileSync(path.join(OUT_DIR, '_manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`已写入 images/_manifest.json (${Object.keys(manifest).length} 项)`);
})();
