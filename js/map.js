// LEO-SSC Map Rendering Module
// Contains: Main map rendering, tooltips, node interactions


const PHASE_TYPES = {
  '1': ['helipad','wreckage','stranded','vessel','abandoned'],
  '2': ['helipad','wreckage','stranded','vessel','abandoned','lighthouse'],
  '3': ['helipad','wreckage','stranded','vessel','abandoned','lighthouse','drilling'],
  'all': ['helipad','wreckage','stranded','vessel','abandoned','lighthouse','drilling']
};

// === BOOTSTRAP ===
document.getElementById('mapBg').src = MAP_B64;

// Tabs
document.querySelectorAll('.tab-btn').forEach(b => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(x => x.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    document.querySelector(`[data-panel="${b.dataset.tab}"]`).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

// Lang
document.querySelectorAll('[data-set-lang]').forEach(b => {
  b.addEventListener('click', () => {
    const lang = b.dataset.setLang;
    if (window.setLanguage) window.setLanguage(lang);
    pinnedNode = null;
    hideTooltip();
    clearHighlights();
    renderNodes(); // re-render tooltips with new lang
  });
});

// Map setup
const svg = document.getElementById('mapSvg');
svg.addEventListener('click', () => {
  if (pinnedNode) {
    pinnedNode = null;
    hideTooltip();
    clearHighlights();
  }
});
const roadsGroup = document.getElementById('roadsGroup');
const nodesGroup = document.getElementById('nodesGroup');
const tooltip = document.getElementById('tooltip');
let activePhase = 'all';
let pinnedNode = null;
let nodeById = {};
NODES.forEach(n => nodeById[n.id] = n);

// Build adjacency map for highlighting
const adjacency = {};
EDGES.forEach(e => {
  if (!adjacency[e[0]]) adjacency[e[0]] = [];
  if (!adjacency[e[1]]) adjacency[e[1]] = [];
  adjacency[e[0]].push(e[1]);
  adjacency[e[1]].push(e[0]);
});

function isGateway(n) {
  return n.type === 'vessel' && (n.id.endsWith('30') || n.id.endsWith('31'));
}
function isGatewayId(id) {
  const n = nodeById[id];
  return n && isGateway(n);
}
function isS100Edge(e) {
  return e[0] === 'S100' || e[1] === 'S100';
}

function renderRoads() {
  roadsGroup.innerHTML = '';
  EDGE_PATHS.forEach((ep) => {
    const n1 = nodeById[ep.a];
    const n2 = nodeById[ep.b];
    if (!n1 || !n2) return;
    let cls = 'road';
    if (isS100Edge([ep.a, ep.b])) cls += ' gateway';
    else if (n1.faction !== n2.faction && n1.faction !== 'S' && n2.faction !== 'S') {
      cls += ' dashed';
    }
    // Convert path waypoints to polyline points string
    const points = ep.path.map(p => `${p[0]},${p[1]}`).join(' ');
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', points);
    poly.setAttribute('class', cls);
    poly.setAttribute('data-from', ep.a);
    poly.setAttribute('data-to', ep.b);
    roadsGroup.appendChild(poly);
  });
}

function renderNodes() {
  nodesGroup.innerHTML = '';
  const allowedTypes = PHASE_TYPES[activePhase];

  NODES.forEach(n => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', `node faction-${n.faction} type-${n.type} ${isGateway(n) ? 'gateway' : ''}`);
    g.setAttribute('data-id', n.id);

    if (!allowedTypes.includes(n.type)) g.classList.add('dimmed');

    // Aura (for gateways and drilling)
    const aura = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    aura.setAttribute('class', 'aura');
    aura.setAttribute('cx', n.x); aura.setAttribute('cy', n.y); aura.setAttribute('r', 22);
    g.appendChild(aura);

    // Body
    const body = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    body.setAttribute('class', 'body');
    body.setAttribute('cx', n.x); body.setAttribute('cy', n.y);
    let r = 11;
    if (n.type === 'helipad') r = 18;
    else if (n.type === 'drilling') r = 24;
    else if (n.type === 'lighthouse') r = 16;
    else if (n.type === 'wreckage') r = 13;
    else if (isGateway(n)) r = 14;
    body.setAttribute('r', r);
    g.appendChild(body);

    // Hover ring (subtle outline shown only on hover)
    const hover = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    hover.setAttribute('class', 'hover-ring');
    hover.setAttribute('cx', n.x); hover.setAttribute('cy', n.y);
    hover.setAttribute('r', r + 6);
    g.appendChild(hover);

    // Label text
    const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    txt.setAttribute('x', n.x); txt.setAttribute('y', n.y);
    txt.textContent = n.id;
    g.appendChild(txt);

    g.addEventListener('click', (e) => {
      e.stopPropagation(); // prevent svg click from immediately closing it
      if (pinnedNode === n.id) {
        pinnedNode = null;
        hideTooltip();
        clearHighlights();
      } else {
        pinnedNode = null; // force clear if another node was pinned
        hideTooltip();
        clearHighlights();
        pinnedNode = n.id;
        showTooltip(n);
        highlightConnections(n.id);
      }
    });

    nodesGroup.appendChild(g);
  });
}

function highlightConnections(nodeId) {
  // Dim all roads first, then highlight ones touching this node
  roadsGroup.querySelectorAll('.road').forEach(r => {
    if (r.dataset.from === nodeId || r.dataset.to === nodeId) {
      r.classList.add('highlight');
      r.classList.remove('dim');
    } else {
      r.classList.add('dim');
      r.classList.remove('highlight');
    }
  });
  // Mark connected nodes too
  const connected = adjacency[nodeId] || [];
  connected.forEach(connId => {
    const node = nodesGroup.querySelector(`.node[data-id="${connId}"]`);
    if (node) {
      const ring = node.querySelector('.hover-ring');
      if (ring) {
        ring.style.strokeWidth = '2';
        ring.style.stroke = 'rgba(247,238,216,0.7)';
        ring.style.strokeDasharray = '3 2';
      }
    }
  });
}
function clearHighlights() {
  if (pinnedNode) return;
  roadsGroup.querySelectorAll('.road').forEach(r => {
    r.classList.remove('highlight', 'dim');
  });
  nodesGroup.querySelectorAll('.hover-ring').forEach(ring => {
    ring.style.cssText = '';
  });
}

function showTooltip(n) {
  const lang = document.documentElement.getAttribute('data-lang');
  const ti = TYPE_INFO[n.type];
  const fi = FACTION_INFO[n.faction];
  let note = ti.note[lang] || ti.note.en;
  if (n.type === 'vessel' && isGateway(n)) {
    const gw = {
      tr: '⚠ S100\'E DOĞRUDAN BAĞLI — KRİTİK!',
      ru: '⚠ НАПРЯМУЮ К S100 — КРИТИЧЕСКИ!',
      en: '⚠ DIRECTLY CONNECTS TO S100 — CRITICAL!',
      pt: '⚠ CONECTA DIRETAMENTE AO S100 — CRÍTICO!',
      th: '⚠ เชื่อมต่อโดยตรงกับ S100 — สำคัญ!'
    };
    note = note.replace('{gateway}', gw[lang] || gw.en);
  } else {
    note = note.replace(' {gateway}', '').replace('{gateway}', '');
  }
  // Connections list
  const conns = adjacency[n.id] || [];
  const connsLabel = {tr: 'Bağlantılar', ru: 'Связи', ja: '接続', de: 'Verbindungen', es: 'Conexiones', fr: 'Connexions', ko: '연결', ar: 'اتصالات', id: 'Koneksi', en: 'Connections', pt: 'Conexões', th: 'การเชื่อมต่อ'}[lang] || 'Connections';
  const connsHtml = conns.length
    ? `<div class="tt-conn"><div class="tt-conn-lbl">${connsLabel} (${conns.length})</div><div class="tt-conn-list">${conns.map(c => `<span class="tt-conn-chip">${c}</span>`).join('')}</div></div>`
    : '';
  const factionLabel = {tr: 'Faksiyon', ru: 'Фракция', ja: '派閥', de: 'Fraktion', es: 'Facción', fr: 'Faction', ko: '파벌', ar: 'فصيل', id: 'Faksi', en: 'Faction', pt: 'Facção', th: 'ฝ่าย'}[lang] || 'Faction';
  const ptsLabel = {tr: 'Puan/dk', ru: 'Очки/мин', ja: 'ポイント/分', de: 'Punkte/Min', es: 'Puntos/min', fr: 'Points/min', ko: '포인트/분', ar: 'نقاط/دقيقة', id: 'Poin/mnt', en: 'Points/min', pt: 'Pontos/min', th: 'คะแนน/นาที'}[lang] || 'Points/min';
  tooltip.innerHTML = `
    <div class="tt-id">${n.id}</div>
    <div class="tt-type">${ti.name[lang] || ti.name.en}</div>
    <div class="tt-stats">
      <span class="lbl">${factionLabel}</span><span class="val" style="color:${fi.color}">${fi.crest} ${fi.name}</span>
      <span class="lbl">${ptsLabel}</span><span class="val">${ti.pts}</span>
    </div>
    ${note ? `<div class="tt-note">${note}</div>` : ''}
    ${connsHtml}
  `;
  // Position tooltip near node
  const frame = document.getElementById('mapFrame');
  const rect = frame.getBoundingClientRect();
  const px = (n.x / 1920) * rect.width;
  const py = (n.y / 1080) * rect.height;
  // place tooltip; clamp to within frame
  tooltip.style.left = Math.min(rect.width - 290, Math.max(10, px + 20)) + 'px';
  tooltip.style.top  = Math.min(rect.height - 220, Math.max(10, py - 20)) + 'px';
  tooltip.classList.add('show');
}
function hideTooltip() {
  tooltip.classList.remove('show');
}

// Map controls
document.getElementById('tgl-bg').addEventListener('change', e => {
  document.getElementById('mapBg').style.display = e.target.checked ? 'block' : 'none';
});
document.getElementById('tgl-roads').addEventListener('change', e => {
  roadsGroup.style.display = e.target.checked ? 'block' : 'none';
});
document.getElementById('tgl-labels').addEventListener('change', e => {
  nodesGroup.querySelectorAll('.node text').forEach(t => t.style.display = e.target.checked ? 'block' : 'none');
});
document.getElementById('opacity').addEventListener('input', e => {
  document.getElementById('mapBg').style.opacity = e.target.value / 100;
});
document.querySelectorAll('.phase-pill').forEach(p => {
  p.addEventListener('click', () => {
    document.querySelectorAll('.phase-pill').forEach(x => x.classList.remove('active'));
    p.classList.add('active');
    activePhase = p.dataset.phase;
    renderNodes();
  });
});

renderRoads();
renderNodes();
// Initial map opacity
document.getElementById('mapBg').style.opacity = 0.55;

// === BATTLE PLAN (squad-focused) ===
const planBg = document.getElementById('planBg');
const planRoadsGroup = document.getElementById('planRoadsGroup');
const planNodesGroup = document.getElementById('planNodesGroup');
const planRouteGroup = document.getElementById('planRouteGroup');
const planSquadMarkerGroup = document.getElementById('planSquadMarker');
const planSquadButtonsWrap = document.getElementById('planSquadButtons');
const planPhaseTabsWrap = document.getElementById('planPhaseTabs');

planBg.src = MAP_B64;

let planFaction = 'A';  // A = Imperium, B = Bloodforged, C = Honorbound