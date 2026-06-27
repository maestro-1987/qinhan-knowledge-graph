/* =========================================================================
   程序化印章风画像生成器
   Procedural seal-style SVG portraits — fully offline, deterministic per id.
   Each figure/event gets a unique geometric portrait in classical palette.
   ========================================================================= */

/* 简易确定性哈希 → 0..1 序列 */
function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}
function rng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* 古典色谱（人物按 group 取主色，避免过于花哨） */
const PALETTES = {
  emperor:  [["#b23b2e","#e8c06a","#fbeed1"], ["#9c2a2a","#dba248","#fbeed1"]],
  general:  [["#2f5d3a","#b08838","#e9dcb8"], ["#234a2e","#9c7a2e","#e3d2a8"]],
  minister: [["#34495e","#bfa35c","#eadfaf"], ["#2c3e50","#a98d4a","#e3d8b0"]],
  scholar:  [["#3d4a6b","#b9a05a","#ede0bb"], ["#4a3c5e","#a99455","#e6d8ad"]],
  consort:  [["#7d2e4a","#caa060","#f0ddb6"], ["#6e2b56","#bd9450","#ecd2a6"]],
  other:    [["#5a4632","#b08a48","#e6d4ab"], ["#3a4a3a","#9c8048","#dfd0a2"]],
  rebel:    [["#5c2a1e","#b07a3a","#e6d2a8"], ["#4a2418","#9c6a32","#d8c498"]],
  // 事件按 category
  political: [["#7d2222","#d4a44a","#f3e2b6"]],
  military:  [["#5c2a1e","#b08838","#e9dcb8"]],
  cultural:  [["#3d4a6b","#b9a05a","#ede0bb"]],
  economic:  [["#3a4a3a","#9c8048","#dfd0a2"]],
  religious: [["#5a3a6b","#a98d4a","#e3d8b0"]],
  diplomatic:[["#34495e","#bfa35c","#eadfaf"]]
};

function getPalette(node) {
  const key = node.type === "event" ? node.category : (node.group || "other");
  const arr = PALETTES[key] || PALETTES.other;
  // 每组又含多个变体，按 id 稳定选一个，使画像更丰富
  const seed = hashSeed(node.id || node.name);
  const variant = arr[seed % arr.length];
  return variant;
}

/* 中心汉字（姓或关键字） */
function centerChar(node) {
  const n = node.name || "";
  // 取名字中较有辨识度的字
  if (node.type === "event") {
    // 事件取前2字做装饰，中心用一个图示符号
    return null;
  }
  // 人物：优先姓氏（首字），除非是单名
  return n.charAt(0);
}

/* 选择装饰图样类型 */
function pickPattern(r, node) {
  if (node.type === "event") return "event";
  const opts = ["clouds","mountains","scroll","rays","grid","circles"];
  return opts[Math.floor(r() * opts.length)];
}

/**
 * 生成一个画像 SVG 字符串（外框 100x100，印章风格）
 * 返回 inner SVG 内容（不含 <svg> 包裹），便于嵌入 <g>
 */
function makePortraitInner(node, size = 100) {
  const seed = hashSeed(node.id || node.name);
  const r = rng(seed);
  const pal = getPalette(node);
  const [bg, accent, light] = pal;
  const S = size;

  let parts = [];

  // 背景渐变（每个 id 唯一 id 避免冲突，使用 node.id）
  const gid = "bg_" + (node.id || hashSeed(node.name).toString(36));
  parts.push(`<defs>
    <radialGradient id="${gid}" cx="50%" cy="38%" r="75%">
      <stop offset="0%" stop-color="${light}"/>
      <stop offset="55%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="${bg}"/>
    </radialGradient>
    <linearGradient id="${gid}_frame" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="${bg}"/>
    </linearGradient>
  </defs>`);

  // 外圆角矩形底（印章边）
  parts.push(`<rect x="2" y="2" width="${S-4}" height="${S-4}" rx="8" ry="8"
    fill="url(#${gid})" stroke="${bg}" stroke-width="2"/>`);

  // 内边框装饰
  parts.push(`<rect x="7" y="7" width="${S-14}" height="${S-14}" rx="4" ry="4"
    fill="none" stroke="${light}" stroke-width="0.6" opacity="0.5"/>`);

  // 背景纹样
  parts.push(makePattern(pickPattern(r, node), bg, accent, light, S, r));

  // 中心主体：人物=汉字，事件=符号+年号
  if (node.type === "event") {
    parts.push(makeEventSymbol(node, bg, light, S, r));
  } else {
    const ch = centerChar(node);
    if (ch) {
      // 姓名章效果
      parts.push(`<rect x="${S*0.28}" y="${S*0.28}" width="${S*0.44}" height="${S*0.44}" rx="3"
        fill="${bg}" opacity="0.92"/>`);
      parts.push(`<text x="${S/2}" y="${S*0.5}" text-anchor="middle" dominant-baseline="central"
        font-family="'STKaiti','KaiTi','楷体',serif" font-size="${S*0.34}" font-weight="700"
        fill="${light}">${escapeXML(ch)}</text>`);
    }
  }

  // 角落小印章点
  parts.push(`<circle cx="${S*0.13}" cy="${S*0.13}" r="2" fill="${bg}" opacity="0.6"/>`);
  parts.push(`<circle cx="${S*0.87}" cy="${S*0.13}" r="2" fill="${bg}" opacity="0.6"/>`);
  parts.push(`<circle cx="${S*0.13}" cy="${S*0.87}" r="2" fill="${bg}" opacity="0.6"/>`);
  parts.push(`<circle cx="${S*0.87}" cy="${S*0.87}" r="2" fill="${bg}" opacity="0.6"/>`);

  return parts.join("");
}

/* 背景纹样 */
function makePattern(kind, bg, accent, light, S, r) {
  let p = "";
  const o = 0.18; // opacity for pattern
  switch (kind) {
    case "clouds":
      for (let i = 0; i < 5; i++) {
        const cx = 15 + r() * (S - 30), cy = 15 + r() * (S - 30);
        const rad = 6 + r() * 8;
        p += `<path d="M ${cx-rad} ${cy} a ${rad} ${rad*0.7} 0 0 1 ${rad*2} 0" fill="none" stroke="${bg}" stroke-width="1.2" opacity="${o}"/>`;
      }
      break;
    case "mountains":
      p += `<path d="M 10 ${S*0.78} L ${S*0.3} ${S*0.5} L ${S*0.45} ${S*0.66} L ${S*0.62} ${S*0.42} L ${S*0.8} ${S*0.62} L ${S-10} ${S*0.5} L ${S-10} ${S*0.85} L 10 ${S*0.85} Z" fill="${bg}" opacity="${o*0.8}"/>`;
      break;
    case "scroll":
      for (let i = 0; i < 4; i++) {
        const y = S * (0.25 + i * 0.16);
        p += `<line x1="${S*0.12}" y1="${y}" x2="${S*0.88}" y2="${y}" stroke="${bg}" stroke-width="1" opacity="${o}"/>`;
      }
      break;
    case "rays":
      const cx = S/2, cy = S/2;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        p += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a)*S*0.42}" y2="${cy + Math.sin(a)*S*0.42}" stroke="${bg}" stroke-width="0.8" opacity="${o*0.7}"/>`;
      }
      break;
    case "grid":
      for (let i = 1; i < 5; i++) {
        p += `<line x1="${i*S/5}" y1="10" x2="${i*S/5}" y2="${S-10}" stroke="${bg}" stroke-width="0.6" opacity="${o*0.7}"/>`;
        p += `<line x1="10" y1="${i*S/5}" x2="${S-10}" y2="${i*S/5}" stroke="${bg}" stroke-width="0.6" opacity="${o*0.7}"/>`;
      }
      break;
    case "circles":
      for (let i = 0; i < 4; i++) {
        const cx = 18 + r() * (S - 36), cy = 18 + r() * (S - 36);
        p += `<circle cx="${cx}" cy="${cy}" r="${3 + r()*6}" fill="none" stroke="${bg}" stroke-width="1" opacity="${o}"/>`;
      }
      break;
    case "event":
      // 同心圆 + 放射线，象征"事件/时刻"
      const ex = S/2, ey = S*0.42;
      p += `<circle cx="${ex}" cy="${ey}" r="${S*0.30}" fill="none" stroke="${bg}" stroke-width="1" opacity="${o}"/>`;
      p += `<circle cx="${ex}" cy="${ey}" r="${S*0.20}" fill="none" stroke="${bg}" stroke-width="0.8" opacity="${o*0.8}"/>`;
      break;
  }
  return p;
}

/* 事件符号：用古字/图标表示类别 */
function makeEventSymbol(node, bg, light, S, r) {
  const cat = node.category;
  const symbols = {
    political: "玺", military: "戈", cultural: "书", economic: "泉",
    religious: "卍", diplomatic: "节", other: "事"
  };
  const sym = symbols[cat] || "事";
  // 取事件名第一个有意义的字作为主字
  const main = (node.name || "").charAt(0);
  let p = "";
  p += `<circle cx="${S/2}" cy="${S*0.42}" r="${S*0.30}" fill="${bg}" opacity="0.9"/>`;
  p += `<circle cx="${S/2}" cy="${S*0.42}" r="${S*0.30}" fill="none" stroke="${light}" stroke-width="1" opacity="0.5"/>`;
  p += `<text x="${S/2}" y="${S*0.42}" text-anchor="middle" dominant-baseline="central"
    font-family="'STKaiti','KaiTi','楷体',serif" font-size="${S*0.26}" font-weight="700"
    fill="${light}">${escapeXML(main)}</text>`;
  // 类别小符（角落）
  p += `<text x="${S*0.84}" y="${S*0.84}" text-anchor="middle" dominant-baseline="central"
    font-family="'STKaiti','KaiTi','楷体',serif" font-size="${S*0.13}" fill="${light}" opacity="0.85">${escapeXML(sym)}</text>`;
  return p;
}

function escapeXML(s) {
  return String(s).replace(/[<>&'"]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]));
}

/* 生成完整 <svg> 字符串（用于详情面板、缩略图等需要独立 svg 的地方） */
function makePortraitSVG(node, size = 100) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100" class="portrait-art">
    ${makePortraitInner(node, 100)}
  </svg>`;
}
