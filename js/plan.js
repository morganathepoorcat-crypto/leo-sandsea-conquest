// LEO-SSC Battle Plan Module
// Contains: Plan rendering, squad buttons, phase tabs

let planSquad = 'A';    // current selected squad
let planPhase = 'p1';   // current selected phase: p1, p2, p3

// Squad metadata for the selector buttons
const SQUAD_META = {
  'A': { name_en: 'Gateway Alpha', name_tr: 'Geçit Alfa', name_ru: 'Врата Альфа', name_th: 'ประตูอัลฟ่า', name_pt: 'Portal Alfa', role_en: 'CRITICAL', role_tr: 'KRİTİK', role_ru: 'КРИТИЧЕСКИЙ', ja: 'クリティカル', de: 'KRITISCH', es: 'CRÍTICO', fr: 'CRITIQUE', ko: '크리티컬', ar: 'حرج', id: 'KRITIS', role_th: 'สำคัญ', role_pt: 'CRÍTICO' },
  'B': { name_en: 'Gateway Bravo', name_tr: 'Geçit Bravo', name_ru: 'Врата Браво', name_th: 'ประตูบราโว่', name_pt: 'Portal Bravo', role_en: 'CRITICAL', role_tr: 'KRİTİK', role_ru: 'КРИТИЧЕСКИЙ', role_th: 'สำคัญ', role_pt: 'CRÍTICO' },
  'C': { name_en: 'Lighthouse', name_tr: 'Deniz Feneri', name_ru: 'Маяк', name_th: 'ผู้ขัดขวางประภาคาร', name_pt: 'Farol', role_en: 'DEFEND+RAID', role_tr: 'SAVUN+BASKIN', role_ru: 'ОБОРОНА+НАБЕГ', ja: '防衛+レイド', de: 'VERTEIDIGUNG+RAID', es: 'DEFENSA+RAID', fr: 'DÉFENSE+RAID', ko: '방어+레이드', ar: 'دفاع+غارة', id: 'BERTAHAN+RAID', role_th: 'ป้องกัน+บุก', role_pt: 'DEFESA+RAID' },
  'D': { name_en: 'Raider', name_tr: 'Baskıncı', name_ru: 'Рейдер', name_th: 'กองกำลังจู่โจมทิศใต้', name_pt: 'Incursor', role_en: 'RAIDER', role_tr: 'BASKINCI', role_ru: 'РЕЙДЕР', ja: 'レイダー', de: 'RAIDER', es: 'RAIDER', fr: 'RAIDER', ko: '레이더', ar: 'مهاجم', id: 'RAIDER', role_th: 'ผู้บุกรุก', role_pt: 'INCURSOR' },
  'E': { name_en: 'Wreckages', name_tr: 'Enkazlar', name_ru: 'Обломки', name_th: 'สมอเรือน้ำลึก', name_pt: 'Destroços', role_en: 'FUEL FOCUS', role_tr: 'YAKIT ODAK', role_ru: 'ФОКУС ТОПЛИВА', ja: '燃料フォーカス', de: 'BRENNSTOFF-FOKUS', es: 'FOCO DE COMBUSTIBLE', fr: 'FOCUS CARBURANT', ko: '연료 집중', ar: 'تركيز الوقود', id: 'FOKUS BAHAN BAKAR', role_th: 'โฟกัสเชื้อเพลิง', role_pt: 'FOCO EM COMBUSTÍVEL' },
  'F': { name_en: 'Reinforcer', name_tr: 'Takviyeci', name_ru: 'Подкрепление', name_th: 'กองระวังหน้าทิศเหนือ', name_pt: 'Reforço', role_en: 'FLEX', role_tr: 'ESNEK', role_ru: 'ГИБКИЙ', ja: 'フレックス', de: 'FLEX', es: 'FLEX', fr: 'FLEX', ko: '플렉스', ar: 'مرن', id: 'FLEX', role_th: 'ยืดหยุ่น', role_pt: 'FLEX' },
};

// Render static plan roads (background)
function renderPlanRoads() {
  planRoadsGroup.innerHTML = '';
  EDGE_PATHS.forEach(ep => {
    const n1 = nodeById[ep.a], n2 = nodeById[ep.b];
    if (!n1 || !n2) return;
    let cls = 'plan-road';
    if (isS100Edge([ep.a, ep.b])) cls += ' gateway';
    else if (n1.faction !== n2.faction && n1.faction !== 'S' && n2.faction !== 'S') cls += ' dashed';
    const points = ep.path.map(p => `${p[0]},${p[1]}`).join(' ');
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', points);
    poly.setAttribute('class', cls);
    planRoadsGroup.appendChild(poly);
  });
}

// Render base nodes (dim background)
function renderPlanBaseNodes() {
  planNodesGroup.innerHTML = '';
  NODES.forEach(n => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', `plan-node type-${n.type}`);
    let r = 7;
    if (n.type === 'helipad') r = 14;
    else if (n.type === 'drilling') r = 20;
    else if (n.type === 'lighthouse') r = 12;
    else if (n.type === 'wreckage') r = 9;
    else if (n.type === 'vessel' && (n.id.endsWith('30') || n.id.endsWith('31'))) r = 10;
    const body = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    body.setAttribute('class', 'body');
    body.setAttribute('cx', n.x); body.setAttribute('cy', n.y); body.setAttribute('r', r);
    g.appendChild(body);
    if (['helipad','drilling','lighthouse','wreckage'].includes(n.type) ||
        (n.type === 'vessel' && (n.id.endsWith('30') || n.id.endsWith('31')))) {
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', n.x); t.setAttribute('y', n.y);
      t.textContent = n.id;
      g.appendChild(t);
    }
    planNodesGroup.appendChild(g);
  });
}

// Build a polyline of [x,y] points following road paths through a sequence of nodes
function buildFullRoutePoints(nodeRoute) {
  if (!nodeRoute || nodeRoute.length < 2) return [];
  const all = [];
  for (let i = 0; i < nodeRoute.length - 1; i++) {
    const a = nodeRoute[i], b = nodeRoute[i+1];
    const ep = EDGE_PATHS.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
    if (!ep) continue;
    let pts = ep.path;
    if (ep.a === b) pts = [...pts].reverse();
    pts.forEach((p, idx) => {
      if (all.length === 0 || idx > 0) all.push(p);
    });
  }
  return all;
}

// Render the squad selector buttons
function renderPlanSquadButtons() {
  planSquadButtonsWrap.innerHTML = '';
  const lang = document.documentElement.getAttribute('data-lang');
  ['A','B','C','D','E','F'].forEach(sid => {
    const meta = SQUAD_META[sid];
    const btn = document.createElement('button');
    btn.className = 'ss-btn' + (sid === planSquad ? ' active' : '');
    btn.setAttribute('data-squad', sid);
    btn.innerHTML = `
      <div class="ss-badge">${sid}</div>
      <div class="ss-info">
        <div class="ss-name">${meta['name_' + lang] || meta.name_en}</div>
        <div class="ss-role">${meta['role_' + lang] || meta.role_en}</div>
      </div>
    `;
    btn.addEventListener('click', () => {
      planSquad = sid;
      renderPlanSquadButtons();
      renderPlanPhaseTabs();
      renderPlanMap();
    });
    planSquadButtonsWrap.appendChild(btn);
  });
}

// Get the squad with routes mirrored to the selected faction
function getFactionSquad() {
  return mirrorSquad(SQUADS[planSquad], planFaction);
}

// Get the current phase's route + goal text
function getCurrentPhaseData(sq) {
  const lang = document.documentElement.getAttribute('data-lang');
  if (planPhase === 'p1') {
    return {
      route: sq.routes.p1,
      routeB: sq.routes.p1b,  // optional second arm (Squad F)
      text: sq.phase_actions[`p1_${lang}`] || sq.phase_actions.p1_en || '',
    };
  } else if (planPhase === 'p2') {
    return {
      route: sq.routes.p2,
      text: sq.phase_actions[`p2_${lang}`] || sq.phase_actions.p2_en || '',
    };
  } else if (planPhase === 'p3') {
    // Squad D has two P3 raid routes; show first (primary)
    const r = sq.routes.p3 || sq.routes.p3_raid1;
    return {
      route: r,
      routeB: sq.routes.p3_raid2,
      text: sq.phase_actions[`p3_${lang}`] || sq.phase_actions.p3_en || '',
    };
  }
  return { route: [], text: '' };
}

// Render phase tabs (show only phases that exist for this squad)
function renderPlanPhaseTabs() {
  const sq = getFactionSquad();
  planPhaseTabsWrap.innerHTML = '';
  const lang = document.documentElement.getAttribute('data-lang');
  const labels = {
    p1: { en: 'PHASE 1', tr: 'AŞAMA 1', ru: 'ФАЗА 1', th: 'ระยะ 1', sub_en: 'CAPTURE', sub_tr: 'ELE GEÇİR', sub_ru: 'ЗАХВАТ', ja: '占領', de: 'EROBERN', es: 'CAPTURAR', fr: 'CAPTURE', ko: '점령', ar: 'احتلال', id: 'REBUT', sub_th: 'ยึดครอง', pt: 'FASE 1', sub_pt: 'CAPTURAR' },
    p2: { en: 'PHASE 2', tr: 'AŞAMA 2', ru: 'ФАЗА 2', th: 'ระยะ 2', sub_en: 'DEFEND',  sub_tr: 'SAVUN', sub_ru: 'ОБОРОНА', ja: '防衛', de: 'VERTEIDIGEN', es: 'DEFENDER', fr: 'DÉFENDRE', ko: '방어', ar: 'دفاع', id: 'BERTAHAN', sub_th: 'ป้องกัน', pt: 'FASE 2', sub_pt: 'DEFENDER' },
    p3: { en: 'PHASE 3', tr: 'AŞAMA 3', ru: 'ФАЗА 3', th: 'ระยะ 3', sub_en: 'PUSH/RAID', sub_tr: 'İLERLE/BASKIN', sub_ru: 'РЫВОК/НАБЕГ', ja: '進軍/レイド', de: 'VORSTOSS/RAID', es: 'AVANZAR/RAID', fr: 'POUSSER/RAID', ko: '진군/레이드', ar: 'هجوم/غارة', id: 'SERANG/RAID', sub_th: 'ดัน/บุก', pt: 'FASE 3', sub_pt: 'AVANÇAR/RAID' },
  };
  const phases = [
    { key: 'p1', num: 1, has: !!(sq.phase_actions.p1_en || sq.phase_actions.p1_tr) },
    { key: 'p2', num: 2, has: !!(sq.phase_actions.p2_en || sq.phase_actions.p2_tr) },
    { key: 'p3', num: 3, has: !!(sq.phase_actions.p3_en || sq.phase_actions.p3_tr) },
  ];
  // If current phase doesn't exist for this squad, jump to first available
  if (!phases.find(p => p.key === planPhase && p.has)) {
    const first = phases.find(p => p.has);
    if (first) planPhase = first.key;
  }
  phases.forEach(ph => {
    const t = document.createElement('button');
    t.className = 'phase-tab ph-' + ph.num;
    if (!ph.has) t.classList.add('disabled');
    if (planPhase === ph.key) t.classList.add('active');
    const lbl = labels[ph.key];
    t.innerHTML = `${lbl[lang] || lbl.en}<span class="tab-tag">${lbl['sub_' + lang] || lbl.sub_en}</span>`;
    if (ph.has) {
      t.addEventListener('click', () => {
        planPhase = ph.key;
        renderPlanPhaseTabs();
        renderPlanMap();
      });
    }
    planPhaseTabsWrap.appendChild(t);
  });
}

// Render the main map: route line + waypoints + squad marker at current target
function renderPlanMap() {
  const sq = getFactionSquad();
  const phaseData = getCurrentPhaseData(sq);
  planRouteGroup.innerHTML = '';
  planSquadMarkerGroup.innerHTML = '';

  function drawRoute(route) {
    if (!route || route.length < 2) return;
    const pts = buildFullRoutePoints(route);
    if (pts.length < 2) return;
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', pts.map(p => `${p[0]},${p[1]}`).join(' '));
    poly.setAttribute('class', `plan-route-line squad-${planSquad}`);
    planRouteGroup.appendChild(poly);
    return { start: route[0], end: route[route.length - 1] };
  }

  const primary = drawRoute(phaseData.route);
  const secondary = drawRoute(phaseData.routeB);

  // Waypoint markers (start = green, end = red pulsing if "hold")
  function addWaypoint(nodeId, kind, label) {
    const n = nodeById[nodeId];
    if (!n) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', `plan-waypoint ${kind}`);
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', n.x); c.setAttribute('cy', n.y);
    c.setAttribute('r', 18);
    g.appendChild(c);
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', n.x); t.setAttribute('y', n.y);
    t.textContent = label;
    g.appendChild(t);
    planSquadMarkerGroup.appendChild(g);
  }

  if (primary) {
    addWaypoint(primary.start, 'start', 'S');
    addWaypoint(primary.end, 'end hold', planSquad);
  }
  if (secondary) {
    addWaypoint(secondary.start, 'start', 'S');
    addWaypoint(secondary.end, 'end hold', planSquad);
  }

  // Update goal panel
  updateGoalPanel(sq, phaseData);
}

function updateGoalPanel(sq, phaseData) {
  const lang = document.documentElement.getAttribute('data-lang');
  const goalBox = document.getElementById('planGoalBox');
  goalBox.setAttribute('data-squad', planSquad);
  document.getElementById('planGoalBadge').textContent = planSquad;
  document.getElementById('planGoalSquadName').textContent = sq['name_' + lang] || sq.name_en;
  const phaseLabels = {
    p1: { en: 'PHASE 1 GOAL · CAPTURE',       tr: 'AŞAMA 1 HEDEFİ · ELE GEÇİR',     ru: 'ЦЕЛЬ ФАЗЫ 1 · ЗАХВАТ', ja: 'フェーズ1の目標 · 占領', de: 'PHASE 1 ZIEL · EROBERN', es: 'OBJETIVO FASE 1 · CAPTURAR', fr: 'OBJECTIF PHASE 1 · CAPTURE', ko: '1단계 목표 · 점령', ar: 'هدف مرحلة 1 · احتلال', id: 'TUJUAN FASE 1 · REBUT', th: 'เป้าหมายระยะที่ 1 · ยึดครอง', pt: 'OBJETIVO FASE 1 · CAPTURAR' },
    p2: { en: 'PHASE 2 GOAL · DEFEND',        tr: 'AŞAMA 2 HEDEFİ · SAVUN',         ru: 'ЦЕЛЬ ФАЗЫ 2 · ОБОРОНА', ja: 'フェーズ2の目標 · 防衛', de: 'PHASE 2 ZIEL · VERTEIDIGEN', es: 'OBJETIVO FASE 2 · DEFENDER', fr: 'OBJECTIF PHASE 2 · DÉFENDRE', ko: '2단계 목표 · 방어', ar: 'هدف مرحلة 2 · دفاع', id: 'TUJUAN FASE 2 · BERTAHAN', th: 'เป้าหมายระยะที่ 2 · ป้องกัน', pt: 'OBJETIVO FASE 2 · DEFENDER' },
    p3: { en: 'PHASE 3 GOAL · PUSH / RAID',   tr: 'AŞAMA 3 HEDEFİ · İLERLE / BASKIN', ru: 'ЦЕЛЬ ФАЗЫ 3 · РЫВОК / НАБЕГ', ja: 'フェーズ3の目標 · 進軍 / レイド', de: 'PHASE 3 ZIEL · VORSTOSS / RAID', es: 'OBJETIVO FASE 3 · AVANZAR / RAID', fr: 'OBJECTIF PHASE 3 · POUSSER / RAID', ko: '3단계 목표 · 진군 / 레이드', ar: 'هدف مرحلة 3 · هجوم / غارة', id: 'TUJUAN FASE 3 · SERANG / RAID', th: 'เป้าหมายระยะที่ 3 · ดัน / บุก', pt: 'OBJETIVO FASE 3 · AVANÇAR / RAID' },
  };
  const plabel = phaseLabels[planPhase][lang] || phaseLabels[planPhase].en;
  document.getElementById('planGoalPhaseLabel').textContent = plabel;
  
  const noActionText = {
    tr: 'Bu aşamada bu takım için özel eylem yok.',
    ru: 'В этой фазе для этого отряда нет особых действий.',
    th: 'ไม่มีการกระทำเฉพาะสำหรับทีมนี้ในระยะนี้',
    pt: 'Nenhuma ação específica para este esquadrão nesta fase.',
    en: 'No specific action for this squad in this phase.'
  };
  document.getElementById('planGoalText').textContent = phaseData.text || noActionText[lang] || noActionText.en;
  
  const routeBox = document.getElementById('planGoalRoute');
  if (phaseData.route && phaseData.route.length >= 2) {
    const routeLabel = {tr: 'Rota', ru: 'Маршрут', ja: 'ルート', de: 'Route', es: 'Ruta', fr: 'Route', ko: '경로', ar: 'مسار', id: 'Rute', th: 'เส้นทาง', pt: 'Rota', en: 'Route'}[lang] || 'Route';
    let routeHtml = `<span class="goal-route-label">${routeLabel}</span>${phaseData.route.join(' → ')}`;
    if (phaseData.routeB && phaseData.routeB.length >= 2) {
      const routeLabel2 = {tr: '· 2. Rota', ru: '· Маршрут 2', ja: '· ルート 2', de: '· Route 2', es: '· Ruta 2', fr: '· Route 2', ko: '· 경로 2', ar: '· مسار 2', id: '· Rute 2', th: '· เส้นทางที่ 2', pt: '· Rota 2', en: '· Route 2'}[lang] || '· Route 2';
      routeHtml += `<br><span class="goal-route-label">${routeLabel2}</span>${phaseData.routeB.join(' → ')}`;
    }
    routeBox.innerHTML = routeHtml;
    routeBox.style.display = 'block';
  } else {
    routeBox.style.display = 'none';
  }
}

// Faction selector wiring (plan tab only, scoped to #planFactionSelector)
document.querySelectorAll('#planFactionSelector .fs-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#planFactionSelector .fs-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    planFaction = btn.dataset.faction;
    renderPlanMap();
  });
});

// Re-render on language change
document.querySelectorAll('[data-set-lang]').forEach(b => {
  b.addEventListener('click', () => {
    const lang = b.dataset.setLang;
    if (window.setLanguage) window.setLanguage(lang);
    renderPlanSquadButtons();
    renderPlanPhaseTabs();
    renderPlanMap();
  });
});

// Initialize
renderPlanRoads();
renderPlanBaseNodes();
renderPlanSquadButtons();
renderPlanPhaseTabs();
renderPlanMap();

// === ONBOARDING OVERLAY ===