// LEO-SSC Squad Cards Module
// Contains: Squad card rendering, faction mirroring, mini-maps

let currentFaction = 'A';  // 'A' = Imperium, 'B' = Bloodforged, 'C' = Honorbound

// Mirror a node ID to the currently selected faction (e.g. "A30" -> "B30" when faction=B)
function mirrorId(nodeId, faction) {
  if (nodeId === 'S100') return 'S100';
  if (nodeId.length < 2) return nodeId;
  const prefix = nodeId[0];
  if (prefix !== 'A' && prefix !== 'B' && prefix !== 'C') return nodeId;
  
  const factions = ['A', 'B', 'C'];
  const offset = factions.indexOf(faction);
  const originalIdx = factions.indexOf(prefix);
  const newIdx = (originalIdx + offset) % 3;
  
  return factions[newIdx] + nodeId.substring(1);
}

// Mirror all node IDs inside a text string (e.g. "A30 -> B27" becomes "B30 -> C27" when faction=B)
function mirrorText(text, faction) {
  if (!text || faction === 'A') return text;
  const factions = ['A', 'B', 'C'];
  const offset = factions.indexOf(faction);
  
  return text.replace(/\b([ABC])(\d+)\b/g, (match, prefix, num) => {
    const originalIdx = factions.indexOf(prefix);
    const newIdx = (originalIdx + offset) % 3;
    return factions[newIdx] + num;
  });
}

// Mirror a route array of node IDs
function mirrorRoute(route, faction) {
  if (!route) return route;
  if (faction === 'A') return route;
  return route.map(n => mirrorId(n, faction));
}

// Build a squad object with routes + text mirrored to the given faction
function mirrorSquad(sq, faction) {
  if (faction === 'A') return sq;  // no change for Imperium
  const mirrored = { ...sq };
  // Mirror text fields dynamically
  Object.keys(sq).forEach(k => {
    if (typeof sq[k] === 'string' && (k.startsWith('objective_') || k.startsWith('tip_') || k.startsWith('defense_') || k.startsWith('fallback_') || k.startsWith('offense_'))) {
      mirrored[k] = mirrorText(sq[k], faction);
    }
  });
  // Mirror phase_actions (deep clone)
  mirrored.phase_actions = {};
  Object.keys(sq.phase_actions).forEach(k => {
    mirrored.phase_actions[k] = mirrorText(sq.phase_actions[k], faction);
  });
  // Mirror routes
  mirrored.routes = {};
  Object.keys(sq.routes).forEach(k => {
    mirrored.routes[k] = mirrorRoute(sq.routes[k], faction);
  });
  return mirrored;
}

function renderSquadCards() {
  const containers = [
    document.getElementById('squadCardsContainer'),
    document.getElementById('legion2SquadCardsContainer')
  ];

  const lang = document.documentElement.getAttribute('data-lang');

  containers.forEach(container => {
    if (!container) return;
    container.innerHTML = '';
    const isL2 = container.id === 'legion2SquadCardsContainer';

    Object.entries(SQUADS).forEach(([sid, rawSq]) => {
      const sq = mirrorSquad(rawSq, currentFaction);

      const card = document.createElement('div');
      card.className = `squad-mission-card role-${sq.role_color}`;
      card.setAttribute('data-squad', sid);

      // Header
      const header = document.createElement('div');
      header.className = 'header';
      
      const fPrefix = isL2 ? 'fighters_l2_' : 'fighters_';
      const fightersText = sq[fPrefix + lang] || sq[fPrefix + 'en'] || sq['fighters_' + lang] || sq.fighters_en;

      header.innerHTML = `
        <div class="badge-big">${sid}</div>
        <div class="header-text">
          <div class="squad-name">${sq['name_' + lang] || sq.name_en}</div>
          <div class="role-tag">${sq['role_label_' + lang] || sq.role_label_en}</div>
          <div class="fighters">${fightersText}</div>
        </div>
      `;
      card.appendChild(header);

    // Body
    const body = document.createElement('div');
    body.className = 'body';

    // Objective
    const obj = document.createElement('div');
    obj.className = 'objective';
    obj.innerHTML = `
      <span class="label-tag">${{tr: 'Görev', ru: 'Цель', ja: '目標', de: 'Ziel', es: 'Objetivo', fr: 'Objectif', ko: '목표', ar: 'هدف', id: 'Tujuan', th: 'เป้าหมาย', pt: 'Objetivo', en: 'Objective'}[lang] || 'Objective'}</span>
      ${sq['objective_' + lang] || sq.objective_en}
    `;
    body.appendChild(obj);

    // Mini-map
    const mini = document.createElement('div');
    mini.className = 'squad-minimap';
    const miniBg = document.createElement('img');
    miniBg.className = 'mini-bg';
    miniBg.src = MAP_B64;
    mini.appendChild(miniBg);
    const miniSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    miniSvg.setAttribute('class', 'mini-svg');
    miniSvg.setAttribute('viewBox', '0 0 1920 1080');
    miniSvg.setAttribute('preserveAspectRatio', 'none');
    mini.appendChild(miniSvg);
    body.appendChild(mini);
    drawMiniMap(miniSvg, sq);

    // Route legend (which colors mean what phase)
    const legend = buildRouteLegend(sq, lang);
    if (legend) body.appendChild(legend);

    // Phase actions
    const phaseSection = document.createElement('div');
    phaseSection.className = 'squad-phase-actions';
    if (sq.phase_actions.p1_en || sq.phase_actions.p1_tr) {
      phaseSection.appendChild(buildPhaseAction('p1', {tr: 'AŞAMA 1', ru: 'ФАЗА 1', th: 'ระยะ 1', pt: 'FASE 1', en: 'PHASE 1'}[lang] || 'PHASE 1', sq.phase_actions[`p1_${lang}`] || sq.phase_actions.p1_en, sq.routes.p1));
    }
    if (sq.phase_actions.p2_en || sq.phase_actions.p2_tr) {
      phaseSection.appendChild(buildPhaseAction('p2', {tr: 'AŞAMA 2', ru: 'ФАЗА 2', th: 'ระยะ 2', pt: 'FASE 2', en: 'PHASE 2'}[lang] || 'PHASE 2', sq.phase_actions[`p2_${lang}`] || sq.phase_actions.p2_en, sq.routes.p2));
    }
    if (sq.phase_actions.p3_en || sq.phase_actions.p3_tr) {
      phaseSection.appendChild(buildPhaseAction('p3', {tr: 'AŞAMA 3', ru: 'ФАЗА 3', th: 'ระยะ 3', pt: 'FASE 3', en: 'PHASE 3'}[lang] || 'PHASE 3', sq.phase_actions[`p3_${lang}`] || sq.phase_actions.p3_en, sq.routes.p3 || sq.routes.p3_raid1));
    }
    body.appendChild(phaseSection);

    // Defense / Fallback / Offense tactical cards
    if (sq.defense_en || sq.fallback_en || sq.offense_en) {
      const tactics = document.createElement('div');
      tactics.className = 'squad-tactics';
      const defLabel  = {tr: 'SAVUNMA', ru: 'ОБОРОНА', ja: '防衛', de: 'VERTEIDIGEN', es: 'DEFENDER', fr: 'DÉFENDRE', ko: '방어', ar: 'دفاع', id: 'BERTAHAN', th: 'การป้องกัน', pt: 'DEFESA', en: 'DEFENSE'}[lang] || 'DEFENSE';
      const fallLabel = {tr: 'GERİ ÇEKİLME', ru: 'ОТСТУПЛЕНИЕ', ja: '後退', de: 'RÜCKZUG', es: 'RETIRADA', fr: 'REPLI', ko: '후퇴', ar: 'تراجع', id: 'MUNDUR', th: 'การถอยทัพ', pt: 'RECUAR', en: 'FALLBACK'}[lang] || 'FALLBACK';
      const offLabel  = {tr: 'SALDIRI', ru: 'НАБЕГ', ja: '攻撃', de: 'ANGRIFF', es: 'ATAQUE', fr: 'ATTAQUE', ko: '공격', ar: 'هجوم', id: 'SERANGAN', th: 'การโจมตี', pt: 'ATAQUE', en: 'OFFENSE'}[lang] || 'OFFENSE';
      if (sq.defense_en) {
        const d = document.createElement('div');
        d.className = 'tactic-box tactic-defense';
        d.innerHTML = `<div class="tactic-label">🛡 ${defLabel}</div><div class="tactic-text">${sq['defense_' + lang] || sq.defense_en}</div>`;
        tactics.appendChild(d);
      }
      if (sq.fallback_en) {
        const f = document.createElement('div');
        f.className = 'tactic-box tactic-fallback';
        f.innerHTML = `<div class="tactic-label">↩ ${fallLabel}</div><div class="tactic-text">${sq['fallback_' + lang] || sq.fallback_en}</div>`;
        tactics.appendChild(f);
      }
      if (sq.offense_en) {
        const o = document.createElement('div');
        o.className = 'tactic-box tactic-offense';
        o.innerHTML = `<div class="tactic-label">⚔ ${offLabel}</div><div class="tactic-text">${sq['offense_' + lang] || sq.offense_en}</div>`;
        tactics.appendChild(o);
      }
      body.appendChild(tactics);
    }

    // Tip
    const tip = document.createElement('div');
    tip.className = 'squad-tip';
    tip.innerHTML = `<span>${sq['tip_' + lang] || sq.tip_en}</span>`;
    body.appendChild(tip);

    card.appendChild(body);
    container.appendChild(card);
  });
  });
}

function drawMiniMap(svg, sq) {
  // Clear
  svg.innerHTML = '';

  // Build route node sets per phase
  const phaseRoutes = {
    p1:  sq.routes.p1  || null,
    p1b: sq.routes.p1b || null,
    p2:  sq.routes.p2  || null,
    p3:  sq.routes.p3  || null,
  };

  // Collect all nodes that appear in any route
  const routeNodes = new Set();
  Object.values(phaseRoutes).forEach(p => {
    if (p) p.forEach(n => routeNodes.add(n));
  });

  // Create groups
  const roadsG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const routeG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const nodesG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const wpG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  svg.appendChild(roadsG);
  svg.appendChild(routeG);
  svg.appendChild(nodesG);
  svg.appendChild(wpG);

  // Draw all roads (background, dim)
  EDGE_PATHS.forEach(ep => {
    const points = ep.path.map(p => `${p[0]},${p[1]}`).join(' ');
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', points);
    let cls = 'mini-road';
    if (isS100Edge([ep.a, ep.b])) cls += ' gateway';
    poly.setAttribute('class', cls);
    roadsG.appendChild(poly);
  });

  // Draw all nodes (small/dim)
  NODES.forEach(n => {
    const isHit = routeNodes.has(n.id);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', `mini-node ${isHit ? 'route-hit' : ''} ${n.type}`);
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', n.x); c.setAttribute('cy', n.y);
    let r = 7;
    if (n.type === 'helipad') r = 16;
    else if (n.type === 'drilling') r = 22;
    else if (n.type === 'lighthouse') r = 13;
    c.setAttribute('r', r);
    g.appendChild(c);
    // Label only if it's part of route OR is a key building
    if (isHit || ['helipad','drilling','lighthouse'].includes(n.type)) {
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', n.x); t.setAttribute('y', n.y);
      t.textContent = n.id;
      g.appendChild(t);
    }
    nodesG.appendChild(g);
  });

  // Draw route lines (animated polylines following the actual roads)
  function drawRoutePath(path, phaseClass) {
    if (!path || path.length < 2) return;
    // For each consecutive pair, find the edge_path and draw polyline
    const allPoints = [];
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i], b = path[i+1];
      const ep = EDGE_PATHS.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
      if (!ep) continue;
      let pts = ep.path;
      if (ep.a === b) pts = [...pts].reverse();  // reverse to match direction
      pts.forEach((p, idx) => {
        if (allPoints.length === 0 || idx > 0) allPoints.push(p);
      });
    }
    if (allPoints.length < 2) return;
    const points = allPoints.map(p => `${p[0]},${p[1]}`).join(' ');
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', points);
    poly.setAttribute('class', `route-line phase-${phaseClass}`);
    routeG.appendChild(poly);
  }

  if (phaseRoutes.p1)  drawRoutePath(phaseRoutes.p1, '1');
  if (phaseRoutes.p1b) drawRoutePath(phaseRoutes.p1b, '1b');
  if (phaseRoutes.p2)  drawRoutePath(phaseRoutes.p2, '2');
  if (phaseRoutes.p3)  drawRoutePath(phaseRoutes.p3, '3');

  // Draw waypoint number markers at each STOP (the original target list, not the full path)
  // Using each phase's first/last waypoint and key stops
  function addWaypoint(nodeId, num) {
    const n = nodeById[nodeId];
    if (!n) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'waypoint-marker');
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', n.x);
    c.setAttribute('cy', n.y - 26);  // above the node
    c.setAttribute('r', 13);
    g.appendChild(c);
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', n.x);
    t.setAttribute('y', n.y - 26);
    t.textContent = num;
    g.appendChild(t);
    wpG.appendChild(g);
  }

  // Number waypoints in order across all phases (key stops only - first and last of each route)
  let wpNum = 1;
  const seen = new Set();
  ['p1', 'p1b', 'p2', 'p3'].forEach(phase => {
    const route = phaseRoutes[phase];
    if (!route || route.length < 1) return;
    // Add waypoint at endpoint (last node of phase route)
    const endpoint = route[route.length - 1];
    if (!seen.has(endpoint)) {
      // Also add starting waypoint for very first phase
      if (wpNum === 1) {
        const start = route[0];
        addWaypoint(start, wpNum);
        seen.add(start);
        wpNum++;
      }
      addWaypoint(endpoint, wpNum);
      seen.add(endpoint);
      wpNum++;
    }
  });
}

function buildRouteLegend(sq, lang) {
  const items = [];
  const legendLabels = {
    p1: { tr: 'Aşama 1', ru: 'Фаза 1', th: 'ระยะ 1', pt: 'Fase 1', en: 'Phase 1' },
    p1b: { tr: 'Aşama 1 (kol 2)', ru: 'Фаза 1 (ветвь 2)', th: 'ระยะ 1 (แขนที่ 2)', pt: 'Fase 1 (braço 2)', en: 'Phase 1 (arm 2)' },
    p2: { tr: 'Aşama 2', ru: 'Фаза 2', th: 'ระยะ 2', pt: 'Fase 2', en: 'Phase 2' },
    p3: { tr: 'Aşama 3', ru: 'Фаза 3', th: 'ระยะ 3', pt: 'Fase 3', en: 'Phase 3' }
  };
  if (sq.routes.p1)  items.push({ color: '#ffeb40',     label: legendLabels.p1[lang] || legendLabels.p1.en });
  if (sq.routes.p1b) items.push({ color: '#c0d840',     label: legendLabels.p1b[lang] || legendLabels.p1b.en });
  if (sq.routes.p2)  items.push({ color: 'var(--honorbound)', label: legendLabels.p2[lang] || legendLabels.p2.en });
  if (sq.routes.p3)  items.push({ color: '#ff5530',     label: legendLabels.p3[lang] || legendLabels.p3.en });
  if (items.length === 0) return null;
  const legend = document.createElement('div');
  legend.className = 'squad-route-legend';
  items.forEach(it => {
    const el = document.createElement('div');
    el.className = 'item';
    el.innerHTML = `<span class="swatch" style="background:${it.color}"></span>${it.label}`;
    legend.appendChild(el);
  });
  return legend;
}

function buildPhaseAction(phaseClass, phaseLabel, text, route) {
  const div = document.createElement('div');
  div.className = `phase-action ${phaseClass}`;
  let routeText = '';
  if (route && route.length >= 2) {
    routeText = `<br><span class="route-trail">${route.join(' → ')}</span>`;
  }
  div.innerHTML = `
    <div class="phase-num">${phaseLabel}</div>
    <div class="text">${text}${routeText}</div>
  `;
  return div;
}

renderSquadCards();

// Faction selector — swap cards between Imperium/Bloodforged/Honorbound
document.querySelectorAll('.faction-selector .fs-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.faction-selector .fs-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFaction = btn.dataset.faction;
    renderSquadCards();
  });
});

// Re-render squad cards on language switch
document.querySelectorAll('[data-set-lang]').forEach(b => {
  b.addEventListener('click', () => renderSquadCards());
});