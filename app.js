/* =========================================================================
   剑桥中国秦汉史 · 知识图谱 — 应用逻辑
   依赖：data.js, portraits.js, d3.js (v7, CDN)
   ========================================================================= */
"use strict";

/* ---------- 数据预处理 ---------- */
const ALL_NODES = [...FIGURES, ...EVENTS].map(n => {
  const period = PERIODS[n.period] || PERIODS.pre;
  return Object.assign({}, n, {
    _periodColor: period.color,
    _periodName: period.full,
    _imgUrl: null          // 稍后由 manifest 填充
  });
});
const NODE_BY_ID = new Map(ALL_NODES.map(n => [n.id, n]));

// 过滤掉自环 / 指向不存在节点的边，并合并重复
const LINK_DEDUP = new Set();
const ALL_LINKS = LINKS
  .filter(l => l[0] !== l[1] && NODE_BY_ID.has(l[0]) && NODE_BY_ID.has(l[1]))
  .filter(l => {
    const key = [l[0], l[1]].sort().join("|") + "::" + l[2];
    if (LINK_DEDUP.has(key)) return false;
    LINK_DEDUP.add(key);
    return true;
  })
  .map(l => ({ source: l[0], target: l[1], rel: l[2] }));

// 每个节点的度（用于排序/字号）
const DEGREE = new Map(ALL_NODES.map(n => [n.id, 0]));
ALL_LINKS.forEach(l => {
  DEGREE.set(l.source, (DEGREE.get(l.source) || 0) + 1);
  DEGREE.set(l.target, (DEGREE.get(l.target) || 0) + 1);
});

/* ---------- 状态 ---------- */
const STATE = {
  activePeriods: new Set(Object.keys(PERIODS)),
  showFigures: true,
  showEvents: true,
  selectedId: null,
  hoveredId: null,
  yearMin: -260,
  yearMax: 220,
  yearLo: -260,
  yearHi: 220
};

/* ---------- D3 初始化 ---------- */
const W = () => window.innerWidth;
const H = () => window.innerHeight;

const svg = d3.select("#graph");
const rootG = svg.append("g").attr("class", "root-g");
const linkG = rootG.append("g").attr("class", "links-g");
const nodeG = rootG.append("g").attr("class", "nodes-g");

// 缩放
const zoom = d3.zoom()
  .scaleExtent([0.3, 3.5])
  .on("zoom", ev => rootG.attr("transform", ev.transform));
svg.call(zoom).on("dblclick.zoom", null);

// 力导向
const NODE_RADIUS = 30;            // 画像半径基准
const sim = d3.forceSimulation(ALL_NODES)
  .force("charge", d3.forceManyBody().strength(-340))
  .force("centerX", d3.forceX(W() / 2).strength(0.04))
  .force("centerY", d3.forceY(H() / 2).strength(0.04))
  .force("collide", d3.forceCollide().radius(d => nodeRadius(d) + 14).iterations(2))
  .force("link", d3.forceLink(ALL_LINKS).id(d => d.id)
    .distance(l => {
      // 人物-人物近些，跨类型远些
      const sf = NODE_BY_ID.get(typeof l.source === 'object' ? l.source.id : l.source);
      const tf = NODE_BY_ID.get(typeof l.target === 'object' ? l.target.id : l.target);
      if (sf && tf && sf.type === tf.type) return 70;
      return 95;
    })
    .strength(0.5))
  .alphaDecay(0.025)
  .on("tick", ticked);

function nodeRadius(d) {
  if (d.type === "event") {
    return 22 + (d.importance || 3) * 2.2;
  }
  const deg = DEGREE.get(d.id) || 1;
  return NODE_RADIUS - 6 + Math.min(deg * 1.6, 14);
}

/* ---------- 渲染：连线 ---------- */
let linkSel = linkG.selectAll("g.link-wrap");
let linkPathSel, linkLabelSel;

function renderLinks() {
  const wrap = linkG.selectAll("g.link-wrap").data(ALL_LINKS, d => key(d));
  wrap.exit().remove();
  const enter = wrap.enter().append("g").attr("class", "link-wrap");
  enter.append("path").attr("class", "link");
  enter.append("text").attr("class", "link-label");

  linkSel = linkG.selectAll("g.link-wrap");
  linkPathSel = linkSel.select("path.link");
  linkLabelSel = linkSel.select("text.link-label");
}
function key(d) {
  const s = typeof d.source === 'object' ? d.source.id : d.source;
  const t = typeof d.target === 'object' ? d.target.id : d.target;
  return s + ">" + t + "::" + d.rel;
}

/* ---------- 渲染：节点 ---------- */
let nodeSel;

function renderNodes() {
  const wrap = nodeG.selectAll("g.node").data(ALL_NODES, d => d.id);
  wrap.exit().remove();
  const enter = wrap.enter().append("g").attr("class", "node");

  // 事件节点：圆环 + 符号
  const evEnter = enter.filter(d => d.type === "event");
  evEnter.append("circle").attr("class", "event-ring")
    .attr("r", d => nodeRadius(d));
  evEnter.append("text").attr("class", "event-mark")
    .html(d => eventGlyph(d));

  // 人物节点：真实照片（clipPath 圆形裁剪）+ SVG 印章兜底
  enter.filter(d => d.type === "figure")
    .each(function (d) {
      const g = d3.select(this);
      const rad = nodeRadius(d);
      const uid = "clip_" + d.id;   // 唯一 clipPath id
      const ns = "http://www.w3.org/2000/svg";
      const svgEl = g.node().ownerSVGElement || g.node().closest("svg");

      // 定义 clipPath
      g.append("defs")
        .append("clipPath").attr("id", uid)
        .append("circle").attr("cx", 0).attr("cy", 0).attr("r", rad);

      // 画一个底圆（border + 背景）
      g.append("circle")
        .attr("cx", 0).attr("cy", 0).attr("r", rad)
        .attr("fill", d._periodColor).attr("opacity", 0.35);
      g.append("circle")
        .attr("cx", 0).attr("cy", 0).attr("r", rad)
        .attr("fill", "none")
        .attr("stroke", d._periodColor).attr("stroke-width", 2).attr("opacity", 0.6);

      if (d._imgUrl) {
        // 有真实图片 → 用 clipPath + image；加载失败则回退 SVG 印章
        const imgEl = g.append("image")
          .attr("class", "node-portrait")
          .attr("href", d._imgUrl)
          .attr("x", -rad).attr("y", -rad)
          .attr("width", rad * 2).attr("height", rad * 2)
          .attr("clip-path", `url(#${uid})`)
          .attr("preserveAspectRatio", "xMidYMid slice");
        // onerror 兜底：图片损坏/404 时替换为印章画像
        imgEl.node().addEventListener("error", () => {
          d3.select(imgEl.node()).remove();
          g.append("g").attr("class", "node-portrait")
            .html(() => {
              const inner = makePortraitInner(d, 100);
              return `<g transform="translate(${-rad},${-rad}) scale(${(rad * 2) / 100})">${inner}</g>`;
            });
        });
      } else {
        // 无图片 → SVG 印章兜底
        g.append("g").attr("class", "node-portrait")
          .html(() => {
            const inner = makePortraitInner(d, 100);
            return `<g transform="translate(${-rad},${-rad}) scale(${(rad * 2) / 100})">${inner}</g>`;
          });
      }
    });

  // 标签
  enter.append("text").attr("class", "node-label")
    .attr("y", d => nodeRadius(d) + 14)
    .text(d => d.name);
  enter.append("text").attr("class", "node-sublabel")
    .attr("y", d => nodeRadius(d) + 26)
    .text(d => sublabel(d));

  nodeSel = nodeG.selectAll("g.node");
  nodeSel.style("--node-glow", d => d._periodColor);

  // 拖拽重排
  nodeSel.call(d3.drag()
    .on("start", (ev, d) => {
      if (!ev.active) sim.alphaTarget(0.25).restart();
      d.fx = d.x; d.fy = d.y;
      d._dragged = false;
    })
    .on("drag", (ev, d) => {
      d._dragged = true;
      d.fx = ev.x; d.fy = ev.y;
    })
    .on("end", (ev, d) => {
      if (!ev.active) sim.alphaTarget(0);
      // 松开后让节点回归自由布局（保留位置感）
      d.fx = null; d.fy = null;
    }));

  // 交互
  nodeSel
    .on("mouseenter", (ev, d) => {
      STATE.hoveredId = d.id;
      updateHoverState();
      showTooltip(ev, d);
    })
    .on("mousemove", moveTooltip)
    .on("mouseleave", () => {
      STATE.hoveredId = null;
      updateHoverState();
      hideTooltip();
    })
    .on("click", (ev, d) => {
      ev.stopPropagation();
      // 拖动结束的 mouseup 不算点击
      if (d._dragged) { d._dragged = false; return; }
      selectNode(d.id);
    });
}

function eventGlyph(d) {
  // 重要度越高用更醒目的符号
  const map = { political: "◆", military: "⚔", cultural: "卷", economic: "帛",
    religious: "卍", diplomatic: "节", other: "●" };
  return map[d.category] || "●";
}
function sublabel(d) {
  if (d.type === "event") return fmtYear(d.year);
  // 人物生卒
  if (d.birth && d.death) return `${fmtYear(d.birth)}–${fmtYear(d.death)}`;
  if (d.death) return `卒 ${fmtYear(d.death)}`;
  return d.alt ? d.alt.split("·")[0] : "";
}
function fmtYear(y) {
  if (y === 0 || !y) return "—";
  return y < 0 ? `前${-y}` : `${y}`;
}

/* ---------- tick ---------- */
function ticked() {
  if (linkPathSel) {
    linkPathSel.attr("d", d => {
      const s = d.source, t = d.target;
      // 略微弯曲，避开节点
      const dx = t.x - s.x, dy = t.y - s.y;
      const dr = Math.sqrt(dx * dx + dy * dy) * 1.6;
      return `M${s.x},${s.y}A${dr},${dr} 0 0,1 ${t.x},${t.y}`;
    });
  }
  if (linkLabelSel) {
    linkLabelSel
      .attr("x", d => (d.source.x + d.target.x) / 2)
      .attr("y", d => (d.source.y + d.target.y) / 2)
      .text(d => d.rel);
  }
  if (nodeSel) nodeSel.attr("transform", d => `translate(${d.x},${d.y})`);
}

/* ---------- 筛选 / 高亮 ---------- */
function nodeVisible(d) {
  if (!STATE.activePeriods.has(d.period)) return false;
  if (d.type === "figure" && !STATE.showFigures) return false;
  if (d.type === "event" && !STATE.showEvents) return false;
  // 年代过滤
  const y = nodeYear(d);
  if (y != null && (y < STATE.yearLo || y > STATE.yearHi)) return false;
  return true;
}
function nodeYear(d) {
  if (d.type === "event") return d.year;
  // 人物取生平中点（无则 null）
  if (d.birth && d.death) return Math.round((d.birth + d.death) / 2);
  if (d.birth) return d.birth;
  if (d.death) return d.death;
  return null;
}

function neighborIds(id) {
  const out = new Set([id]);
  ALL_LINKS.forEach(l => {
    const s = typeof l.source === 'object' ? l.source.id : l.source;
    const t = typeof l.target === 'object' ? l.target.id : l.target;
    if (s === id) out.add(t);
    if (t === id) out.add(s);
  });
  return out;
}

function applyFilters() {
  nodeSel.attr("display", d => nodeVisible(d) ? null : "none");
  nodeSel.classed("dimmed", d => {
    if (!nodeVisible(d)) return false;
    if (STATE.selectedId) {
      const nb = neighborIds(STATE.selectedId);
      return !nb.has(d.id);
    }
    return false;
  });
  nodeSel.classed("selected", d => d.id === STATE.selectedId);

  linkSel.attr("display", d => {
    const s = typeof d.source === 'object' ? d.source : NODE_BY_ID.get(d.source);
    const t = typeof d.target === 'object' ? d.target : NODE_BY_ID.get(d.target);
    const sv = s && nodeVisible(s), tv = t && nodeVisible(t);
    return (sv && tv) ? null : "none";
  });
}

function updateHoverState() {
  const id = STATE.hoveredId;
  if (!id) {
    linkPathSel.classed("highlight", false).classed("dimmed", false);
    linkLabelSel.classed("show", false);
    return;
  }
  const nb = neighborIds(id);
  linkPathSel
    .classed("highlight", d => isInLink(d, id))
    .classed("dimmed", d => !isInLink(d, id));
  linkLabelSel.classed("show", d => isInLink(d, id));
  nodeSel.classed("dimmed", d => !nb.has(d.id) && nodeVisible(d));
}
function isInLink(l, id) {
  const s = typeof l.source === 'object' ? l.source.id : l.source;
  const t = typeof l.target === 'object' ? l.target.id : l.target;
  return s === id || t === id;
}

/* ---------- 选中 / 详情面板 ---------- */
function selectNode(id) {
  STATE.selectedId = id;
  applyFilters();
  renderDetail(id);
  // 居中并放大该节点
  const n = NODE_BY_ID.get(id);
  if (n && n.x != null) {
    const t = d3.zoomIdentity.translate(W() / 2 - n.x * 1.1, H() / 2 - n.y * 1.1).scale(1.1);
    svg.transition().duration(600).call(zoom.transform, t);
  }
  document.getElementById("detail").classList.add("open");
  hideIntroHint();
}

function deselect() {
  STATE.selectedId = null;
  applyFilters();
  document.getElementById("detail").classList.remove("open");
}

/* ---------- 图片放大灯箱 ---------- */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCap = document.getElementById("lightbox-cap");

function openLightbox(d) {
  if (!d._imgUrl) return;
  lightboxImg.src = d._imgUrl;
  lightboxCap.textContent = `${d.name}${d.alt ? " · " + d.alt : ""}`;
  lightbox.classList.add("open");
}
function closeLightbox() {
  lightbox.classList.remove("open");
  lightboxImg.src = "";
}
// 点击遮罩空白处关闭（点击图片本身不关）
lightbox.addEventListener("click", ev => {
  if (ev.target === lightbox || ev.target === lightboxCap) closeLightbox();
});
// Esc 关闭
document.addEventListener("keydown", ev => {
  if (ev.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
});

function renderDetail(id) {
  const d = NODE_BY_ID.get(id);
  if (!d) return;
  const head = document.querySelector("#detail .detail-head");
  const body = document.querySelector("#detail .detail-body");
  const nameEl = head.querySelector(".detail-name");
  const altEl = head.querySelector(".detail-alt");
  const metaEl = head.querySelector(".detail-meta");
  const portraitEl = head.querySelector(".detail-portrait");

  nameEl.textContent = d.name;
  altEl.textContent = d.alt || "";
  portraitEl.innerHTML = "";
  if (d._imgUrl) {
    portraitEl.innerHTML = `<img src="${d._imgUrl}" class="detail-photo" title="点击查看原图" onerror="this.outerHTML='${makePortraitSVG(d, 76).replace(/'/g, "\\'").replace(/\n/g, "")}'">`;
    portraitEl.querySelector("img").addEventListener("click", () => openLightbox(d));
  } else {
    portraitEl.innerHTML = makePortraitSVG(d, 76);
  }

  metaEl.innerHTML = "";
  const period = PERIODS[d.period];
  metaEl.appendChild(tag(period.full + " · " + period.range, "period-tag", period.color));
  if (d.type === "figure") {
    metaEl.appendChild(tag(GROUP_LABEL[d.group] || "人物"));
    if (d.birth && d.death) metaEl.appendChild(tag(`${fmtYear(d.birth)}–${fmtYear(d.death)}`));
    else if (d.death) metaEl.appendChild(tag(`卒 ${fmtYear(d.death)}`));
  } else {
    metaEl.appendChild(tag(CATEGORY_LABEL[d.category] || "事件"));
    metaEl.appendChild(tag(fmtYear(d.year)));
    metaEl.appendChild(tag("重要度 " + "★".repeat(d.importance || 3)));
  }

  // 描述
  let html = "";
  html += `<div class="section-h">简介</div><div class="desc-text">${d.desc}</div>`;

  // 关系列表
  const rels = ALL_LINKS.filter(l => {
    const s = typeof l.source === 'object' ? l.source.id : l.source;
    const t = typeof l.target === 'object' ? l.target.id : l.target;
    return s === id || t === id;
  }).map(l => {
    const s = typeof l.source === 'object' ? l.source.id : l.source;
    const t = typeof l.target === 'object' ? l.target.id : l.target;
    const otherId = s === id ? t : s;
    return { other: NODE_BY_ID.get(otherId), rel: l.rel };
  }).filter(r => r.other);

  if (rels.length) {
    html += `<div class="section-h">关联 (${rels.length})</div><div class="rel-list">`;
    rels.forEach(r => {
      html += `<div class="rel-item" data-id="${r.other.id}">
        <span class="rel-name">${r.other.name}</span>
        <span class="rel-arrow">›</span>
        <span class="rel-type">${r.rel}</span>
      </div>`;
    });
    html += `</div>`;
  }

  body.innerHTML = html;
  body.querySelectorAll(".rel-item").forEach(el => {
    el.addEventListener("click", () => selectNode(el.dataset.id));
  });
}

function tag(text, cls, color) {
  const el = document.createElement("span");
  el.className = "meta-tag" + (cls ? " " + cls : "");
  el.textContent = text;
  if (color) {
    el.style.background = color;
    el.style.borderColor = "transparent";
  }
  return el;
}

/* ---------- Tooltip ---------- */
const tooltip = document.getElementById("tooltip");
function showTooltip(ev, d) {
  let html = `<div class="tt-name">${d.name}</div>`;
  if (d.alt) html += `<div class="tt-meta">${d.alt}</div>`;
  if (d.type === "event") html += `<div class="tt-meta">${fmtYear(d.year)} · ${CATEGORY_LABEL[d.category]}</div>`;
  else html += `<div class="tt-meta">${GROUP_LABEL[d.group]} · ${PERIODS[d.period].full}</div>`;
  tooltip.innerHTML = html;
  tooltip.classList.add("show");
  moveTooltip(ev);
}
function moveTooltip(ev) {
  const pad = 14;
  let x = ev.clientX + pad, y = ev.clientY + pad;
  const r = tooltip.getBoundingClientRect();
  if (x + r.width > W() - 8) x = ev.clientX - r.width - pad;
  if (y + r.height > H() - 8) y = ev.clientY - r.height - pad;
  tooltip.style.left = x + "px";
  tooltip.style.top = y + "px";
}
function hideTooltip() { tooltip.classList.remove("show"); }

/* ---------- 搜索 ---------- */
const searchInput = document.getElementById("search");
const searchBox = searchInput.parentElement;
searchInput.addEventListener("input", () => doSearch(searchInput.value.trim()));
function doSearch(q) {
  if (!q) { clearSearchHL(); return; }
  const ql = q.toLowerCase();
  const matches = ALL_NODES.filter(n =>
    n.name.includes(q) || (n.alt && n.alt.includes(q)) ||
    (n.desc && n.desc.includes(q)) || n.id.toLowerCase().includes(ql)
  ).map(n => n.id);
  const set = new Set(matches);
  nodeSel.classed("dimmed", d => nodeVisible(d) && !set.has(d.id));
  STATE._searchSet = set;
}
function clearSearchHL() {
  STATE._searchSet = null;
  applyFilters();
}

/* ---------- 控制面板交互 ---------- */
function bindControls() {
  // 时期 chips
  const chipBox = document.getElementById("period-chips");
  Object.values(PERIODS).forEach(p => {
    const c = document.createElement("div");
    c.className = "chip active";
    c.style.setProperty("--chip-color", p.color);
    c.textContent = p.name;
    c.dataset.pid = p.id;
    c.title = p.full + " · " + p.range;
    c.addEventListener("click", () => {
      if (STATE.activePeriods.has(p.id)) STATE.activePeriods.delete(p.id);
      else STATE.activePeriods.add(p.id);
      c.classList.toggle("active");
      applyFilters();
      // 关闭详情若被隐藏
      if (STATE.selectedId && !nodeVisible(NODE_BY_ID.get(STATE.selectedId))) deselect();
    });
    chipBox.appendChild(c);
  });

  // 类型切换
  const figChk = document.getElementById("chk-figures");
  const evChk = document.getElementById("chk-events");
  figChk.addEventListener("click", () => {
    STATE.showFigures = !STATE.showFigures;
    figChk.classList.toggle("on", STATE.showFigures);
    applyFilters();
  });
  evChk.addEventListener("click", () => {
    STATE.showEvents = !STATE.showEvents;
    evChk.classList.toggle("on", STATE.showEvents);
    applyFilters();
  });

  // 重置
  document.getElementById("btn-reset").addEventListener("click", () => {
    Object.keys(PERIODS).forEach(k => STATE.activePeriods.add(k));
    document.querySelectorAll("#period-chips .chip").forEach(c => c.classList.add("active"));
    STATE.showFigures = STATE.showEvents = true;
    figChk.classList.add("on"); evChk.classList.add("on");
    STATE.yearLo = STATE.yearMin; STATE.yearHi = STATE.yearMax;
    updateTimelineHandle();
    STATE.selectedId = null;
    searchInput.value = ""; clearSearchHL();
    document.getElementById("detail").classList.remove("open");
    applyFilters();
    svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity);
    sim.alpha(0.8).restart();
  });

  // 居中
  document.getElementById("btn-center").addEventListener("click", () => {
    svg.transition().duration(500).call(zoom.transform, d3.zoomIdentity);
    sim.alpha(0.6).restart();
  });

  // 详情关闭
  document.querySelector(".detail-close").addEventListener("click", deselect);

  // 点击空白取消
  svg.on("click", () => { deselect(); });
  d3.select("#detail").on("click", ev => ev.stopPropagation());
  document.querySelector(".controls").addEventListener("click", ev => ev.stopPropagation());
}

/* ---------- 底部时间轴 ---------- */
const tlSvg = document.getElementById("timeline");
const TL_MARGIN = { l: 8, r: 8 };
let tlScale;

function renderTimeline() {
  const box = tlSvg.getBoundingClientRect();
  const tw = box.width, th = box.height;
  tlSvg.innerHTML = "";
  const SCALE_PX = Math.max(tw - TL_MARGIN.l - TL_MARGIN.r, 100);
  tlScale = d3.scaleLinear()
    .domain([STATE.yearMin, STATE.yearMax])
    .range([TL_MARGIN.l, TL_MARGIN.l + SCALE_PX]);

  const g = d3.select(tlSvg);

  // 朝代背景条
  const bandY = th - 22, bandH = 16;
  const periodSpans = [
    { id: "pre",     lo: -260, hi: -206, label: "战国末" },
    { id: "qin",     lo: -221, hi: -206, label: "秦" },
    { id: "westhan", lo: -202, hi: 9,    label: "西汉" },
    { id: "xin",     lo: 9,    hi: 23,   label: "新" },
    { id: "easthan", lo: 25,   hi: 220,  label: "东汉" }
  ];
  periodSpans.forEach(p => {
    const x0 = tlScale(Math.max(p.lo, STATE.yearMin));
    const x1 = tlScale(Math.min(p.hi, STATE.yearMax));
    const col = PERIODS[p.id] ? PERIODS[p.id].color : "#555";
    g.append("rect").attr("x", x0).attr("y", bandY)
      .attr("width", Math.max(x1 - x0, 1)).attr("height", bandH)
      .attr("rx", 2).attr("fill", col).attr("opacity", 0.55);
    if (x1 - x0 > 26) {
      g.append("text").attr("x", (x0 + x1) / 2).attr("y", bandY + bandH / 2 + 3)
        .attr("text-anchor", "middle").attr("font-size", 9)
        .attr("fill", "#fbeed1").attr("opacity", 0.85).text(p.label);
    }
  });

  // 刻度
  const ticks = [-250, -200, -150, -100, -50, 0, 50, 100, 150, 200];
  ticks.forEach(t => {
    if (t < STATE.yearMin || t > STATE.yearMax) return;
    const x = tlScale(t);
    g.append("line").attr("x1", x).attr("x2", x).attr("y1", 6).attr("y2", bandY - 2)
      .attr("stroke", "rgba(201,165,90,0.18)").attr("stroke-width", 1);
    g.append("text").attr("x", x).attr("y", 4).attr("text-anchor", "middle")
      .attr("font-size", 8.5).attr("fill", "#6e6759").text(fmtYear(t));
  });

  // 事件点（在朝代条上方）
  EVENTS.forEach(e => {
    if (e.year < STATE.yearMin || e.year > STATE.yearMax) return;
    const x = tlScale(e.year);
    const r = 2 + (e.importance || 3) * 0.6;
    g.append("circle").attr("class", "tl-event")
      .attr("cx", x).attr("cy", bandY - 6).attr("r", r)
      .attr("fill", PERIODS[e.period] ? PERIODS[e.period].color : "#c9a55a")
      .attr("stroke", "rgba(255,255,255,0.25)").attr("stroke-width", 0.5)
      .style("cursor", "pointer")
      .append("title").text(`${e.name} (${fmtYear(e.year)})`);
  });
  // 事件点的点击区域（透明 hit-rect，基于坐标，避免 d3 data 绑定复杂度）
  EVENTS.forEach(e => {
    if (e.year < STATE.yearMin || e.year > STATE.yearMax) return;
    const x = tlScale(e.year);
    g.append("rect").attr("x", x - 7).attr("y", bandY - 14).attr("width", 14).attr("height", 16)
      .attr("fill", "transparent").style("cursor", "pointer")
      .on("click", () => selectNode(e.id))
      .append("title").text(`${e.name}`);
  });

  // 选择区间（brush）
  drawRange();
}

let rangeRect;
function drawRange() {
  const box = tlSvg.getBoundingClientRect();
  const bandY = box.height - 22;
  const leftLimit = TL_MARGIN.l;
  const rightLimit = Math.max(box.width - TL_MARGIN.r, 0);
  let sel = tlSvg.querySelector("#tl-range-g");
  if (!sel) {
    sel = document.createElementNS("http://www.w3.org/2000/svg", "g");
    sel.setAttribute("id", "tl-range-g");
    tlSvg.appendChild(sel);
  }
  sel.innerHTML = "";
  const x0 = tlScale(STATE.yearLo), x1 = tlScale(STATE.yearHi);
  // 夹紧手柄像素位置，防止超出画布边缘
  const handleL = Math.min(Math.max(x0 - 4, 0), box.width - 8);
  const handleR = Math.min(Math.max(x1 - 4, 0), box.width - 8);
  sel.insertAdjacentHTML("beforeend",
    `<rect x="${x0}" y="0" width="${Math.max(x1 - x0, 0)}" height="${box.height}" fill="rgba(201,165,90,0.10)"/>
     <line x1="${x0}" y1="0" x2="${x0}" y2="${box.height}" stroke="#e6c478" stroke-width="1.5"/>
     <line x1="${x1}" y1="0" x2="${x1}" y2="${box.height}" stroke="#e6c478" stroke-width="1.5"/>
     <rect class="tl-handle" data-side="lo" x="${handleL}" y="${bandY-4}" width="8" height="20" rx="2" fill="#e6c478" style="cursor:ew-resize"/>
     <rect class="tl-handle" data-side="hi" x="${handleR}" y="${bandY-4}" width="8" height="20" rx="2" fill="#e6c478" style="cursor:ew-resize"/>`);
}

// 使用事件委托：整个 tlSvg 上只绑定一次监听器，动态匹配 .tl-handle
let dragState = null; // { type: 'lo'|'hi'|'mid', startX, lo0, hi0 }
tlSvg.addEventListener("mousedown", ev => {
  const rect = tlSvg.getBoundingClientRect();
  const px = ev.clientX - rect.left;
  const x0 = tlScale(STATE.yearLo), x1 = tlScale(STATE.yearHi);

  if (ev.target.classList.contains("tl-handle")) {
    // 拖拽手柄
    const side = ev.target.dataset.side;
    dragState = { type: side, startX: ev.clientX };
    ev.preventDefault();
  } else if (px > x0 && px < x1) {
    // 拖拽中间区域平移
    dragState = { type: "mid", startX: ev.clientX, lo0: STATE.yearLo, hi0: STATE.yearHi };
    ev.preventDefault();
  }
});
tlSvg.addEventListener("touchstart", ev => {
  const rect = tlSvg.getBoundingClientRect();
  const px = ev.touches[0].clientX - rect.left;
  const x0 = tlScale(STATE.yearLo), x1 = tlScale(STATE.yearHi);
  const target = document.elementFromPoint(ev.touches[0].clientX, ev.touches[0].clientY);
  if (target && target.classList.contains("tl-handle")) {
    dragState = { type: target.dataset.side, startX: ev.touches[0].clientX };
    ev.preventDefault();
  } else if (px > x0 && px < x1) {
    dragState = { type: "mid", startX: ev.touches[0].clientX, lo0: STATE.yearLo, hi0: STATE.yearHi };
    ev.preventDefault();
  }
}, { passive: false });

// 全局移动和释放
const handleMove = e => {
  if (!dragState) return;
  const cx = e.touches ? e.touches[0].clientX : e.clientX;
  const rect = tlSvg.getBoundingClientRect();
  const px = cx - rect.left;
  let y = tlScale.invert(px);
  y = Math.round(y);
  if (dragState.type === "lo") {
    STATE.yearLo = Math.min(y, STATE.yearHi - 4);
  } else if (dragState.type === "hi") {
    STATE.yearHi = Math.max(y, STATE.yearLo + 4);
  } else if (dragState.type === "mid") {
    const dx = cx - dragState.startX;
    const dy = tlScale.invert(tlScale(dragState.lo0) + dx) - dragState.lo0;
    const span = dragState.hi0 - dragState.lo0;
    let lo = dragState.lo0 + dy, hi = dragState.hi0 + dy;
    if (lo < STATE.yearMin) { lo = STATE.yearMin; hi = lo + span; }
    if (hi > STATE.yearMax) { hi = STATE.yearMax; lo = hi - span; }
    STATE.yearLo = Math.round(lo); STATE.yearHi = Math.round(hi);
  }
  drawRange(); updateYearInfo(); applyFilters();
};
const handleUp = () => { dragState = null; };
window.addEventListener("mousemove", handleMove);
window.addEventListener("mouseup", handleUp);
window.addEventListener("touchmove", handleMove, { passive: false });
window.addEventListener("touchend", handleUp);

function updateTimelineHandle() { drawRange(); updateYearInfo(); }
function updateYearInfo() {
  document.getElementById("year-range").textContent =
    `${fmtYear(STATE.yearLo)} — ${fmtYear(STATE.yearHi)}`;
}

/* ---------- intro hint ---------- */
let introHidden = false;
function hideIntroHint() {
  if (introHidden) return;
  introHidden = true;
  const el = document.getElementById("intro-hint");
  if (el) { el.classList.add("gone"); setTimeout(() => el.remove(), 500); }
}

/* ---------- 启动 ---------- */
async function start() {
  // 图片清单由 images_manifest.js 以全局变量 IMAGE_MANIFEST 同步注入
  // （script 标签在 file:// 下不受 CORS 限制，最可靠）
  if (typeof IMAGE_MANIFEST === "object" && IMAGE_MANIFEST) {
    ALL_NODES.forEach(n => {
      if (IMAGE_MANIFEST[n.id]) n._imgUrl = IMAGE_MANIFEST[n.id];
    });
    console.log("已加载", Object.keys(IMAGE_MANIFEST).length, "张人物头像");
  } else {
    console.warn("未找到 IMAGE_MANIFEST，人物将使用 SVG 印章兜底");
  }

  renderLinks();
  renderNodes();
  applyFilters();
  bindControls();
  renderTimeline();
  updateYearInfo();
  window.addEventListener("resize", onResize);
  // 隐藏 loader
  setTimeout(() => {
    const l = document.getElementById("loader");
    if (l) l.classList.add("hide");
  }, 300);
}
function onResize() {
  sim.force("centerX", d3.forceX(W() / 2).strength(0.04));
  sim.force("centerY", d3.forceY(H() / 2).strength(0.04));
  sim.alpha(0.3).restart();
  renderTimeline();
  updateYearInfo();
}

// 等待 DOM
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start);
} else {
  start();
}
