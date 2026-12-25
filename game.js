(() => {
  'use strict';
  const { DEMO_CODE, ORG_DOMAINS, COMMON_PASSWORDS, PERSON_RECORDS, EVENTS, APPLICATIONS, CHAPTER_TITLES, CREATE_ACCOUNT_GOAL, STATUS_TEXT, ROLE_LABEL, ROLE_COLOR, MEDAL_ROLES, ITEMS, TIPS, WANDERER_TIP_VISIBLE_MS, WANDERER_TIP_PAUSE_MS } = window.TRAINING_DATA;


  // ============================================================
  // 1. CONFIGURATION (fictional data only)
  // ============================================================
  const STORAGE_KEY = 'jwhub-applications-training-v4';
  const SESSION_PASSWORD_KEY = 'jwhub-applications-training-session-password';
  const SOUND_KEY = 'jwhub-applications-training-sound';
  const PORTRAIT_KEY = 'jwhub-applications-training-portrait';
  const LANGUAGE_KEY = 'jwhub-applications-training-language';
  const CHARACTER_KEY = 'jwhub-applications-training-character';
  let language = 'en';
  let selectedCharacter = 'pedrinho';
  const playerName = () => selectedCharacter === 'sofia'
    ? (language === 'pt-BR' ? 'Sofia' : 'Sophia')
    : (language === 'pt-BR' ? 'Pedrinho' : 'Caleb');
  const translate = value => window.JWHubI18n.translate(value);
  function translateStaticText() { window.JWHubI18n.translateStaticText(); }
  // ============================================================
  // 2. VILLAGE MAP & PORTRAIT / LANDSCAPE GEOMETRY
  // ============================================================
  const T = 40;
  const COLS = 30;
  const ROWS = 18;
  const W = COLS * T;
  const H = ROWS * T;
  const TOP_BAR_H = 60;
  // Compact RPG-style status and objective header above the playfield.
  const HUD_H = 116;

  let portraitMode = window.matchMedia('(max-width: 768px)').matches;
  try {
    const savedPortrait = localStorage.getItem(PORTRAIT_KEY);
    if (savedPortrait === 'on') portraitMode = true;
    else if (savedPortrait === 'off') portraitMode = false;
  } catch (e) {}

  function getViewportSize() {
    if (portraitMode) {
      return { vw: 360, vh: 540 };
    }
    return { vw: 800, vh: 480 };
  }

  let { vw: VW, vh: VH } = getViewportSize();
  let CANVAS_H = HUD_H + VH;

  const GRID = (() => {
    const g = Array.from({ length: ROWS }, () => Array(COLS).fill('#'));
    const fill = (c1, r1, c2, r2, ch) => {
      for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) g[r][c] = ch;
    };

    // Open grass clearings around a central fountain square.
    fill(1, 1, 28, 16, '.');

    // Four straight roads approach the fountain from the cardinal directions.
    fill(14, 1, 15, 7, '=');
    fill(14, 10, 15, 12, '=');
    fill(1, 8, 12, 9, '=');
    fill(17, 8, 28, 9, '=');

    // A short paved ring lets players walk around the fountain basin.
    fill(12, 7, 17, 7, '=');
    fill(12, 10, 17, 10, '=');
    fill(12, 7, 12, 10, '=');
    fill(17, 7, 17, 10, '=');

    // Diagonal roads connect the northeast, southeast and southwest stations.
    for (let i = 0; i < 7; i++) {
      fill(17 + i, 7 - i, 18 + i, 8 - i, '=');
      fill(17 + i, 10 + i, 18 + i, 11 + i, '=');
      fill(11 - i, 10 + i, 12 - i, 11 + i, '=');
    }

    // Short connecting streets carry the radial roads all the way to nearby stations.
    // Home Page branches north from the west road to the publisher services.
    fill(5, 4, 5, 8, '=');
    fill(5, 5, 8, 5, '=');
    fill(7, 5, 8, 8, '=');

    // The southwest spoke branches toward the notice board and telephone.
    fill(3, 13, 8, 13, '=');
    // Small access lane to the relocated Home Page access station.
    fill(2, 11, 2, 13, '=');

    // The southeast spoke continues to the computer and Bethel Help Desk.
    fill(22, 13, 23, 15, '=');

    // The entrance apron continues south from the gate to the edge of the map.
    fill(11, 15, 17, 17, '.');
    fill(13, 15, 16, 17, '=');

    // The fountain's stone surround is centered on the exact middle of the map.
    fill(13, 8, 16, 9, 'F');

    // Station footprints are solid so the player cannot walk through buildings.
    const stationPads = [
      [3, 3, 4, 4], [2, 10, 3, 11], [2, 14, 3, 15], [19, 14, 20, 15],
      [12, 2, 13, 3], [16, 2, 17, 3], [25, 2, 26, 3],
      [24, 13, 28, 14], [24, 13, 24, 13], [7, 12, 7, 12],
      [3, 12, 3, 12], [17, 12, 17, 12],
      [11, 14, 11, 15], [14, 13, 15, 14]
    ];
    for (const [c1, r1, c2, r2] of stationPads) fill(c1, r1, c2, r2, 'B');

    // Trees are placed as separate obstacles in the outer lawns.
    // A fixed coordinate hash keeps their scatter stable between redraws.
    const treeLawns = [
      [1, 1, 2, 7], [9, 1, 10, 7], [19, 1, 23, 5], [27, 1, 28, 7],
      [1, 10, 2, 16], [9, 11, 10, 16], [19, 11, 21, 16], [27, 11, 28, 16]
    ];
    for (const [c1, r1, c2, r2] of treeLawns) {
      for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) {
        if (g[r][c] !== '.') continue;
        const seed = (((r * 73856093) ^ (c * 19349663)) >>> 0);
        if (seed % 7 !== 0) continue;
        let crowded = false;
        for (let dr = -1; dr <= 1 && !crowded; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && g[nr][nc] === 'T') {
              crowded = true;
              break;
            }
          }
        }
        if (!crowded) g[r][c] = 'T';
      }
    }

    // A continuous tree line clearly separates the western Home Page sector
    // from Elders' Square; the main east-west road remains open below it.
    for (let r = 1; r <= 7; r++) g[r][10] = 'T';
    return g;
  })();
  const FOUNTAIN = { x: 13.5 * T, y: 8 * T, w: 3 * T, h: 2 * T };

  // The southern apron is the exterior sidewalk in front of the main gate.
  // It is accessible only after the scripted gate transition changes insideHome.
  const GATE_FRONT_APRON = { c1: 11, c2: 17, r1: 15, r2: 17 };
  // Before the gate the player may also walk east along the sidewalk to the Donate house.
  const PRE_GATE_WALK = { c1: 11, c2: 21, r1: 15, r2: 17 };
  const isGateFrontApron = (x, y) =>
    Number.isFinite(x) && Number.isFinite(y) &&
    x >= GATE_FRONT_APRON.c1 * T && x < (GATE_FRONT_APRON.c2 + 1) * T &&
    y >= GATE_FRONT_APRON.r1 * T && y < (GATE_FRONT_APRON.r2 + 1) * T;

  const HOME_PLAZA_BLOCKERS = [];

  const STATIONS = {
    // Home Page: account access and publisher-facing services, west of the fountain.
    signup:       { label: 'Account Registration Desk', kind: 'desk', roof: '#b5543c', building: { c1: 11, r1: 14, c2: 11, r2: 15 } },
    login:        { label: 'Entrance Gate', kind: 'gate', roof: '#c9772e', building: { c1: 14, r1: 13, c2: 15, r2: 14 } },
    access:       { label: 'Request More Access', roof: '#a8473f', building: { c1: 2, r1: 10, c2: 3, r2: 11 } },
    profile:      { label: 'My Profile', roof: '#4f6fb0', building: { c1: 2, r1: 14, c2: 3, r2: 15 } },
    applications: { label: 'Create Application', roof: '#8c5a2b', building: { c1: 3, r1: 3, c2: 4, r2: 4 } },
    donate:       { label: 'Donate', kind: 'donate', roof: '#54866a', building: { c1: 19, r1: 14, c2: 20, r2: 15 } },

    // Elders' Square is north of the fountain; CO review is at CO's corner in the northeast.
    accessreq:    { label: 'Access Requests (Congregation)', roof: '#2f6fb0', building: { c1: 12, r1: 2, c2: 13, r2: 3 } },
    secreview:    { label: 'Review Applications (Congregation)', roof: '#3b82c4', building: { c1: 16, r1: 2, c2: 17, r2: 3 } },
    coreview:     { label: 'Review Applications (Circuit overseer)', roof: '#6b3fa0', building: { c1: 25, r1: 2, c2: 26, r2: 3 } },

    // Bethel Support and its computer occupy the southeast sector.
    helpdesk:     { label: 'Bethel Help Desk', kind: 'bethel', building: { c1: 24, r1: 13, c2: 28, r2: 14 } },
    helpdeskPhone:{ label: 'Help Desk', kind: 'computer', building: { c1: 24, r1: 13, c2: 24, r2: 13 } },

    // Information moves to the marked western spot; the notice board and telephone stay southwest.
    info:         { label: 'Information', kind: 'info', building: { c1: 17, r1: 12, c2: 17, r2: 12 } },
    board:        { label: 'Notice Board', kind: 'board', building: { c1: 3, r1: 12, c2: 3, r2: 12 } },
    phone:        { label: 'Telephone', kind: 'phone', building: { c1: 7, r1: 12, c2: 7, r2: 12 } }
  };
  for (const s of Object.values(STATIONS)) {
    const b = s.building;
    s.rect = { x: b.c1 * T, y: b.r1 * T, w: (b.c2 - b.c1 + 1) * T, h: (b.r2 - b.r1 + 1) * T };
  }

  // Ground plaque sits immediately left of the registration desk.
  // Its bounds are also used by movement and pathfinding as a solid obstacle.
  const REGISTRATION_PLAQUE = {
    x: STATIONS.signup.rect.x - 127,
    y: STATIONS.signup.rect.y + STATIONS.signup.rect.h - 36,
    w: 118,
    h: 32
  };

  function stationVisible(id) {
    if (id === 'login') return true;
    if (id === 'donate') return true;
    if (!state.insideHome) return id === 'signup';
    if (id === 'signup') return false;
    if (['helpdesk', 'helpdeskPhone', 'phone', 'info', 'board'].includes(id)) return true;
    if (id === 'access') return true;
    if (id === 'profile') return !!state.accessLinked;
    if (!state.done.requestAccess) return false;
    const currentId = currentStepId();
    const step = currentId ? STEPS[currentId] : null;
    if (step && (id === step.hotspot || id === step.alt || (step.viaPhone && ['phone', 'helpdesk', 'helpdeskPhone'].includes(id)))) return true;
    if (id === 'accessreq') return true;
    if (id === 'applications') return !!state.accessLinked;
    return !!state.done.accessReview;
  }

  function entryOf(stationId) {
    const s = STATIONS[stationId];
    return { x: s.rect.x + s.rect.w / 2, y: s.rect.y + s.rect.h + 14 };
  }

  // Start at the entrance road; entering the gate moves the player to My Account.
  const START = { x: 15 * T, y: 16 * T + T / 2 };
  const ACCOUNT_START = { x: 15 * T, y: 12 * T + T / 2 };
  const PREVIOUS_START = entryOf('signup');
  const AREA_PLAQUES = [
    { x: 330, y: 630, title: 'My Account Boulevard', style: 'modern', solid: true },
    { x: 320, y: 280, title: 'Home Page\nPark', style: 'home', requiresAccess: true, solid: true },
    { x: 680, y: 230, title: 'Elders’ Square', style: 'modern', solid: true },
    { x: 1040, y: 205, title: 'CO’s corner', style: 'travel' }
  ];

  function plaqueBounds(plaque) {
    const boulevard = plaque.title === 'My Account Boulevard';
    const width = boulevard ? 70 : 56;
    return {
      left: plaque.x - width,
      right: plaque.x + width,
      top: plaque.y - 18,
      bottom: plaque.y + (boulevard ? 60 : 51)
    };
  }

  function plaqueCollisionRects(plaque) {
    // The raised Home Page sign is overhead: only its two support legs collide.
    // The open middle remains a walk-through gap for players and NPCs.
    if (plaque.style === 'home') {
      return [
        { left: plaque.x - 46, right: plaque.x - 34, top: plaque.y + 4, bottom: plaque.y + 62 },
        { left: plaque.x + 34, right: plaque.x + 46, top: plaque.y + 4, bottom: plaque.y + 62 }
      ];
    }
    return [plaqueBounds(plaque)];
  }

  const WANDERER_DEFS = [
    { name: 'Anna', role: 'villager1', c: 10, r: 7 },
    { name: 'Paul', role: 'villager2', c: 20, r: 11 },
    { name: 'Rita', role: 'villager3', c: 14, r: 12 }
  ];

  const PLAYER_RADIUS = 10;
  const PUBLICATION_CART_BOUNDS = { left: 500, right: 540, top: 194, bottom: 280 };
  const SPEED = 3.0;
  const CUTSCENE_SPEED = 1.4;
  const WANDER_SPEED = 1.1;
  const INTERACT_RANGE = 36;
  const TALK_RANGE = 36;

  // ============================================================
  // 3. SMALL HELPERS
  // ============================================================
  const $ = sel => document.querySelector(sel);
  const clamp = (v, lo, hi) => (hi < lo ? lo : Math.min(hi, Math.max(lo, v)));

  const h = (tag, props = {}, ...children) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'checked' || k === 'disabled') el[k] = true;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : (['title', 'aria-label', 'placeholder', 'alt'].includes(k) ? translate(v) : v));
    }
    for (const c of children.flat(Infinity)) {
      if (c === null || c === undefined || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(translate(String(c)))));
    }
    return el;
  };

  function toast(msg, ms = 2800) {
    const t = $('#toast');
    t.textContent = translate(msg);
    t.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove('show'), ms);
  }

  // Rewards earned at the same moment (XP, level, item, medal) share one toast, one line each.
  const rewardLines = [];
  let rewardTimer = null;
  function queueReward(text, order) {
    rewardLines.push({ text, order });
    clearTimeout(rewardTimer);
    rewardTimer = setTimeout(() => {
      const lines = rewardLines.splice(0).sort((a, b) => a.order - b.order).map(r => translate(r.text));
      toast(lines.join(String.fromCharCode(10)), 2400 + lines.length * 900);
    }, 0);
  }

  function hotColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--hot').trim() || '#e0a100';
  }

  function whyBox(text) {
    return h('div', { class: 'card why-box' },
      h('strong', {}, 'Why this matters'),
      h('span', {}, text)
    );
  }

  // ============================================================
  // 4. SOUND
  // ============================================================
  let soundOn = true;
  try { soundOn = localStorage.getItem(SOUND_KEY) !== 'off'; } catch (e) {}
  let audioCtx = null;

  function ensureAudio() {
    if (!soundOn) return null;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) { return null; }
    return audioCtx;
  }

  function tone(freq, dur, { type = 'sine', vol = 0.08, delay = 0, slideTo = null } = {}) {
    const ac = ensureAudio();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.linearRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  const SFX = {
    step: () => tone(160, 0.04, { type: 'triangle', vol: 0.025 }),
    door: () => { tone(320, 0.08, { type: 'square', vol: 0.03 }); tone(220, 0.1, { type: 'square', vol: 0.03, delay: 0.08 }); },
    ring: () => {
      for (let i = 0; i < 4; i++) {
        tone(880, 0.07, { vol: 0.05, delay: i * 0.14 });
        tone(1100, 0.07, { vol: 0.04, delay: i * 0.14 + 0.07 });
      }
    },
    success: () => [523, 659, 784].forEach((f, i) => tone(f, 0.16, { type: 'triangle', vol: 0.07, delay: i * 0.09 })),
    gate: () => {
      [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, { type: 'triangle', vol: 0.08, delay: i * 0.17 }));
      tone(196, 0.8, { type: 'sine', vol: 0.1, delay: 0.18, slideTo: 392 });
    },
    error: () => tone(150, 0.2, { type: 'sawtooth', vol: 0.04, slideTo: 110 }),
    coin: () => { tone(988, 0.07, { type: 'square', vol: 0.035 }); tone(1319, 0.12, { type: 'square', vol: 0.035, delay: 0.07 }); },
    medal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, { type: 'triangle', vol: 0.07, delay: i * 0.12 })),
    tick: () => tone(1400, 0.02, { type: 'square', vol: 0.02 })
  };

  function updateSoundButton() {
    const b = $('#sound-btn');
    const label = translate(`Sound: ${soundOn ? 'On' : 'Off'}`);
    b.textContent = soundOn ? '🔊' : '🔇';
    b.setAttribute('aria-label', label);
    b.setAttribute('title', label);
    b.setAttribute('aria-pressed', String(soundOn));
  }

  // ============================================================
  // 5. STATE AND PERSISTENCE
  // ============================================================
  const defaultState = () => ({
    introSeen: false,
    insideHome: false,
    sessionAuthenticated: false,
    helpDeskCalled: false,
    pos: { ...START },
    activeRole: 'publisher',
    npcs: [],
    detour: null,
    done: {},
    detoursDone: {},
    draft: {},
    resume: {},
    account: null,
    attempts: 0,
    locked: false,
    route: null,
    accessLinked: false,
    app: null,
    xp: 0,
    mistakes: {},
    stars: {},
    medals: [],
    items: []
  });

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = { ...defaultState(), ...JSON.parse(raw) };
        let sessionPassword = null;
        try { sessionPassword = sessionStorage.getItem(SESSION_PASSWORD_KEY); } catch (e) {}

        // Migrate credentials from older localStorage saves into session-only storage.
        if (sessionPassword === null) {
          const legacyPassword = s.draft?.password || s.account?.password || '';
          if (legacyPassword) {
            sessionPassword = legacyPassword;
            try { sessionStorage.setItem(SESSION_PASSWORD_KEY, legacyPassword); } catch (e) {}
          }
        }

        if (s.draft) delete s.draft.password;
        if (s.draft) delete s.draft.confirmPassword;
        if (s.account) delete s.account.password;
        if (sessionPassword !== null) {
          s.draft = { ...(s.draft || {}), password: sessionPassword };
          if (s.account) s.account.password = sessionPassword;
        }

        // Immediately rewrite legacy saves without credentials.
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          ...s,
          draft: { ...(s.draft || {}), password: undefined, confirmPassword: undefined },
          account: s.account ? { ...s.account, password: undefined } : null
        }));

        const p = s.pos || {};
        const inside = Object.values(STATIONS).some(st => p.x > st.rect.x && p.x < st.rect.x + st.rect.w && p.y > st.rect.y && p.y < st.rect.y + st.rect.h);
        const inLockedHomePage = s.insideHome && !s.accessLinked && p.x >= 40 && p.x < 400 && p.y >= 80 && p.y < 240;
        const inGateFrontApron = s.insideHome && isGateFrontApron(p.x, p.y);
        if (!s.insideHome || typeof p.x !== 'number' || typeof p.y !== 'number' || inside || inLockedHomePage || inGateFrontApron || (p.x === PREVIOUS_START.x && p.y === PREVIOUS_START.y)) {
          s.pos = { ...(s.insideHome ? ACCOUNT_START : START) };
        }

        // Move any parked character out of the exterior apron in older saved games.
        if (s.insideHome && Array.isArray(s.npcs)) {
          const safeNpcSpots = [
            { x: 12 * T + T / 2, y: 14 * T + T / 2 },
            { x: 13 * T + T / 2, y: 14 * T + T / 2 },
            { x: 16 * T + T / 2, y: 14 * T + T / 2 },
            { x: 17 * T + T / 2, y: 14 * T + T / 2 }
          ];
          s.npcs = s.npcs.map((npc, index) =>
            npc && isGateFrontApron(npc.x, npc.y)
              ? { ...npc, ...safeNpcSpots[index % safeNpcSpots.length] }
              : npc
          );
        }
        return s;
      }
    } catch (e) {}
    return defaultState();
  }

  function save() {
    try {
      const persistedState = {
        ...state,
        draft: { ...state.draft },
        account: state.account ? { ...state.account } : null
      };
      delete persistedState.draft.password;
      delete persistedState.draft.confirmPassword;
      if (persistedState.account) delete persistedState.account.password;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistedState));
    } catch (e) {}
  }

  let state = load();
  const setDraft = (key, value) => {
    state.draft[key] = value;
    if (key === 'password') {
      try {
        if (value) sessionStorage.setItem(SESSION_PASSWORD_KEY, value);
        else sessionStorage.removeItem(SESSION_PASSWORD_KEY);
      } catch (e) {}
    }
    save();
  };

  function passkeyQrPreview() {
    const cells = [];
    const finder = (x, y) => {
      for (let dy = 0; dy < 7; dy++) for (let dx = 0; dx < 7; dx++) {
        const edge = dx === 0 || dx === 6 || dy === 0 || dy === 6;
        const center = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
        if (edge || center) cells.push([x + dx, y + dy]);
      }
    };
    finder(0, 0); finder(14, 0); finder(0, 14);
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
      const inFinder = (x < 7 && y < 7) || (x >= 14 && y < 7) || (x < 7 && y >= 14);
      if (!inFinder && ((x * 13 + y * 7 + x * y) % 5 < 2)) cells.push([x, y]);
    }
    const modules = cells.map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1"/>`).join('');
    const svgImage = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21"><rect width="21" height="21" fill="white"/><g fill="#17212b">${modules}</g></svg>`;
    return h('img', {
      class: 'passkey-qr',
      src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgImage)}`,
      role: 'img',
      'aria-label': 'Training passkey QR code',
      alt: 'Training passkey QR code'
    });
  }

  function makeLoginWindow() {
    const hasPasskey = !!state.account?.hasPasskey;
    state.draft.passkeyApproved = false;
    const screens = [];
    if (hasPasskey) screens.push({
      render: b => b.append(
        h('p', {}, 'Caleb has a passkey. Scan this training QR with the simulated phone to sign in. He will enter automatically after approval.'),
        h('div', { class: 'passkey-card' }, passkeyQrPreview(), h('span', {}, 'jw.org · Training sign-in')),
        h('button', { class: 'btn', type: 'button', onclick: () => {
          state.draft.passkeyApproved = true;
          toast('Phone approved the passkey sign-in.');
          completeStep();
        } }, 'Simulate approval on phone'),
        h('button', { class: 'btn secondary', type: 'button', onclick: () => { modal.index = 1; showScreen(); } }, 'Use password instead')
      ),
      validate: () => state.draft.passkeyApproved ? null : 'Approve the sign-in on the simulated phone first.'
    });
    screens.push({
      render: b => b.append(
        h('p', {}, 'Enter Caleb\'s username and password.'),
        fieldInput('loginUser', 'Username'),
        fieldInput('loginPass', 'Password', { type: 'password' }),
        hasPasskey ? h('button', { class: 'btn secondary', type: 'button', onclick: () => { modal.index = 0; showScreen(); } }, 'Use passkey') : null,
        whyBox('Signing in verifies the account credentials. Too many failed attempts lock the account to protect it.')
      ),
      validate: () => {
        if (state.locked) return 'The account is locked. Reset training progress before trying again.';
        const u = (state.draft.loginUser || '').trim();
        const p = state.draft.loginPass || '';
        if (u === state.account.username && p === state.account.password) { state.attempts = 0; return null; }
        state.attempts++;
        if (state.attempts >= 3) state.locked = true;
        save();
        return state.locked ? 'Too many failed attempts. The account is now locked.' : `Username or password didn't match (attempt ${state.attempts} of 3).`;
      }
    });
    screens.push({
      render: b => b.append(
        h('p', {}, 'Enter the 6-digit MFA confirmation code sent to Caleb. Caleb will enter automatically as soon as the code is confirmed.'),
        h('div', { class: 'card message' },
          h('span', { class: 'muted' }, 'Simulated MFA message (training)'),
          h('strong', {}, 'From: jw.org'),
          h('span', {}, 'Your confirmation code is:'),
          h('span', { class: 'code-line' }, DEMO_CODE)),
        fieldInput('loginMfaCode', 'Confirmation code', {
          placeholder: '6 digits',
          onInput: value => {
            if (value.trim().length === DEMO_CODE.length) nextScreen();
          }
        }),
        whyBox('Multi-factor authentication adds a second check after the password.')
      ),
      validate: () => (state.draft.loginMfaCode || '').trim() === DEMO_CODE
        ? null : 'That code doesn\'t match. Check the message above and try again.'
    });
    return { ...STEPS.login, screens };
  }

  // ============================================================
  // 6. FORM HELPERS
  // ============================================================
  function fieldInput(key, label, opts = {}) {
    return h('label', { class: 'field' },
      h('span', {}, label),
      h('input', {
        type: opts.type || 'text',
        placeholder: opts.placeholder || '',
        autocomplete: 'off',
        value: state.draft[key] ?? '',
        oninput: e => {
          setDraft(key, e.target.value);
          if (opts.onInput) opts.onInput(e.target.value);
        }
      })
    );
  }

  function textareaField(key, label) {
    return h('label', { class: 'field' },
      h('span', {}, label),
      h('textarea', { oninput: e => setDraft(key, e.target.value) }, state.draft[key] ?? '')
    );
  }

  function radioGroup(key, options) {
    return h('div', { class: 'radios', role: 'radiogroup' }, options.map(o =>
      h('label', { class: 'radio' },
        h('input', {
          type: 'radio',
          name: key,
          value: o.value,
          checked: state.draft[key] === o.value,
          onchange: () => setDraft(key, o.value)
        }),
        h('span', {}, o.label, o.note ? h('small', {}, ' (', o.note, ')') : null)
      )
    ));
  }

  function passwordChecklist() {
    const list = h('ul', { class: 'checklist' });
    list.refresh = () => {
      const p = state.draft.password || '';
      const rules = [
        ['Between 12 and 256 characters', p.length >= 12 && p.length <= 256],
        ['Not a commonly used password', p.length > 0 && !COMMON_PASSWORDS.includes(p.toLowerCase())]
      ];
      list.replaceChildren(...rules.map(([text, ok]) =>
        h('li', { class: ok ? 'ok' : 'bad' }, (ok ? '✔ ' : '✖ ') + text)
      ));
    };
    list.refresh();
    return list;
  }

  function quiz(key, q) {
    return [
      {
        render: b => b.append(
          h('p', {}, q.question),
          radioGroup(key, q.options.map((o, i) => ({ value: String(i), label: o.label })))
        ),
        validate: () => {
          const v = state.draft[key];
          if (v === undefined || v === '') return 'Choose an answer.';
          const opt = q.options[Number(v)];
          return opt.correct ? null : `Not quite. ${opt.explain}`;
        }
      }
    ];
  }

  // ============================================================
  // 7. TRAINING STEPS
  // ============================================================
  const appByCode = code => APPLICATIONS.find(a => a.code === code);

  function matchRecord() {
    const a = state.account;
    if (!a) return null;
    const full = `${a.firstName} ${a.lastName}`.trim().toLowerCase();
    return PERSON_RECORDS.find(p => p.name.toLowerCase() === full) || null;
  }

  const reviewResult = () => ({
    waiting_co: 'Now to the circuit overseer!',
    returned: 'Returned for correction.',
    disapproved: 'Application disapproved.'
  })[state.app.status] || 'Application approved!';

  const STEPS = {
    create: {
      short: 'Create your account!',
      result: () => 'Account created!',
      chapter: 1, title: 'Create your account', hotspot: 'signup', role: 'publisher',
      goal: CREATE_ACCOUNT_GOAL,
      hint: 'Use a personal email address (like caleb@example.com) or a mobile phone number. Organizational emails (@jwpub.org, @bethel.jw.org) are not allowed. Copy the 6-digit code from the simulated message and paste it into the field.',
      why: 'A personal email or verified phone confirms the account. Organizational addresses are not used for personal accounts.',
      finishLabel: 'Create account',
      screens: [
        {
          render: b => b.append(
            h('p', {}, 'Caleb doesn\'t have a jw.org account yet, so let\'s create one! How would you like to confirm his account?'),
            radioGroup('identifier', [
              { value: 'email', label: 'Personal email address' },
              { value: 'phone', label: 'Mobile phone number', note: 'pilot, where offered' }
            ]),
            fieldInput('email', 'Personal email address', { type: 'email', placeholder: 'caleb@example.com' }),
            fieldInput('phone', 'Mobile phone number', { type: 'tel', placeholder: '555-0100' })
          ),
          validate: () => {
            const id = state.draft.identifier;
            if (!id) return 'Choose how you want to confirm Caleb\'s account.';
            if (id === 'email') {
              const e = (state.draft.email || '').trim().toLowerCase();
              if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(e)) return 'Enter a valid personal email address.';
              if (ORG_DOMAINS.some(d => e.endsWith(d))) return 'Organizational emails (@jwpub.org, @bethel.jw.org) are not allowed. Use a personal email address.';
              return null;
            }
            if ((state.draft.phone || '').replace(/\D/g, '').length < 10) return 'Enter a valid mobile phone number.';
            return null;
          }
        },
        {
          render: b => b.append(
            h('p', {}, 'Great! Now enter Caleb\'s name so his profile matches his person record.'),
            fieldInput('firstName', 'First name', { placeholder: 'Caleb' }),
            fieldInput('lastName', 'Last name', { placeholder: 'Test' })
          ),
          validate: () => (state.draft.firstName || '').trim() && (state.draft.lastName || '').trim()
            ? null : 'Please enter both first name and last name.'
        },
        {
          render: b => {
            const list = passwordChecklist();
            b.append(
              h('p', {}, 'Pick a username and a strong password (at least 12 characters).'),
              fieldInput('username', 'Username', { placeholder: 'caleb.test' }),
              fieldInput('password', 'Password', { type: 'password', onInput: () => list.refresh() }),
              fieldInput('confirmPassword', 'Confirm password', { type: 'password' }),
              list,
              h('p', { class: 'muted' }, 'Tip: A memorable passphrase works well and meets the length requirement.')
            );
          },
          validate: () => {
            if (!(state.draft.username || '').trim()) return 'Choose a username for Caleb.';
            const p = state.draft.password || '';
            if (p.length < 12 || p.length > 256) return 'The password must be between 12 and 256 characters.';
            if (COMMON_PASSWORDS.includes(p.toLowerCase())) return 'That password is too common. Choose a different one.';
            if ((state.draft.confirmPassword || '') !== p) return 'The passwords do not match.';
            return null;
          }
        },
        {
          render: b => {
            const copyCode = () => {
              try {
                navigator.clipboard.writeText(DEMO_CODE).then(
                  () => toast('Code copied! Paste it into the confirmation field.'),
                  () => toast('Select the code and copy it (Ctrl+C).')
                );
              } catch (e) {
                toast('Select the code and copy it (Ctrl+C).');
              }
            };
            const codeLine = h('span', { class: 'code-line' }, DEMO_CODE);
            if (state.draft.identifier === 'phone') {
              b.append(
                h('p', {}, `We sent a 6-digit code via SMS to ${state.draft.phone || 'Caleb\'s phone'}. Copy it below to finish:`),
                h('div', { class: 'card message' },
                  h('span', { class: 'muted' }, 'Simulated SMS (training)'),
                  h('strong', {}, 'From: jw.org'),
                  h('span', {}, 'Your jw.org confirmation code is:'),
                  codeLine)
              );
            } else {
              b.append(
                h('p', {}, 'No real email will be sent. Use the simulated email below and copy its code.'),
                h('div', { class: 'card message' },
                  h('strong', {}, 'Simulated email (training)'),
                  h('strong', {}, 'From: no-reply@jw.org'),
                  h('span', {}, `To: ${state.draft.email || 'caleb@example.com'}`),
                  h('strong', {}, 'Subject: Your jw.org confirmation code'),
                  h('span', {}, 'Use this code to confirm your email address:'),
                  codeLine)
              );
            }
            giveItem('code');
            b.append(
              h('button', { class: 'btn secondary', type: 'button', onclick: copyCode }, 'Copy code'),
              fieldInput('code', 'Confirmation code', { placeholder: '6 digits' }),
              h('button', {
                class: 'btn secondary', type: 'button',
                onclick: () => {
                  openModal({
                    title: 'Confirmation code did not arrive', finishLabel: 'Close', cancelable: true,
                    screens: [{ render: modalBody => modalBody.append(h('p', {}, 'Check that the email address or phone number is correct, look in spam or junk messages, then wait a few minutes and try again.')) }]
                  });
                }
              }, 'I did not get a code'),
              whyBox('A personal email or verified phone confirms the account. Organizational addresses are not used for personal accounts.')
            );
          },
          validate: () => (state.draft.code || '').trim() === DEMO_CODE
            ? null : 'That code doesn\'t match. Check the message above and try again.'
        },
        {
          render: b => {
            state.draft.passkeySetup ||= 'no';
            b.append(
              h('p', {}, 'Would Caleb like to set up a passkey for faster sign-in at the gate?'),
              radioGroup('passkeySetup', [
                { value: 'yes', label: 'Set up a passkey' },
                { value: 'no', label: 'Not now; use password and MFA' }
              ]),
              h('p', { class: 'muted' }, 'This is a local training simulation. No real passkey is created.')
            );
          }
        }
      ],
      complete: () => {
        const d = state.draft;
        state.account = {
          identifier: d.identifier,
          username: (d.username || '').trim(),
          password: d.password || '',
          firstName: (d.firstName || '').trim(),
          lastName: (d.lastName || '').trim(),
          hasPasskey: d.passkeySetup === 'yes'
        };
      }
    },

    login: {
      short: 'Sign in at the gate!',
      result: () => 'You\'re signed in!',
      chapter: 1, title: 'Log in', hotspot: 'login', role: 'publisher',
      goal: 'Sign in at the gate. Once verification succeeds, Caleb will enter the Home Page automatically.',
      hint: 'Approve Caleb\'s passkey on the simulated phone, or use the password and MFA confirmation code. He will enter automatically after verification.',
      why: 'A passkey can confirm a sign-in on another device. Password sign-in uses MFA as a second check.',
      screens: [
        {
          render: b => b.append(
            h('p', {}, 'Sign in using the username and password you set up for Caleb.'),
            fieldInput('loginUser', 'Username'),
            fieldInput('loginPass', 'Password', { type: 'password' }),
            whyBox('Signing in verifies the account credentials. Too many failed attempts lock the account to protect it.')
          ),
          validate: () => {
            if (state.locked) {
              state.detour = 'hdLocked';
              save();
              closeModal();
              toast('The account is locked. Use the Telephone to call the Help Desk.');
              return 'handled';
            }
            const u = (state.draft.loginUser || '').trim();
            const p = state.draft.loginPass || '';
            if (u === state.account.username && p === state.account.password) {
              state.attempts = 0;
              return null;
            }
            state.attempts++;
            if (state.attempts >= 3) {
              state.locked = true;
              state.detour = 'hdLocked';
              save();
              closeModal();
              SFX.error();
              toast('Too many failed attempts. The account is now locked.');
              return 'handled';
            }
            return `Username or password didn't match (attempt ${state.attempts} of 3).`;
          }
        }
      ],
      complete: () => { state.sessionAuthenticated = true; }
    },

    requestAccess: {
      short: 'Request access!',
      result: () => state.route === 'fulltime' ? 'Request goes to the Help Desk!' : 'Request sent to the secretary!',
      chapter: 1, title: 'Request More Access on JW Hub', hotspot: 'access', role: 'publisher',
      goal: 'Walk to Request More Access so Caleb can ask for JW Hub access.',
      hint: 'Select the option that fits Caleb\'s situation (congregation assignment vs. full-time service without one).',
      why: 'A new account starts without congregation access. Requesting access lets the right team link his profile.',
      finishLabel: 'Submit request',
      screens: [
        {
          render: b => b.append(
            h('p', {}, 'Which situation describes Caleb?'),
            radioGroup('route', [
              { value: 'congregation', label: 'Users with a congregation assignment' },
              { value: 'fulltime', label: "I'm in full-time service but not assigned to a congregation" }
            ])
          ),
          validate: () => state.draft.route ? null : 'Please select one of the options.'
        }
      ],
      complete: () => { state.route = state.draft.route; }
    },

    accessReview: {
      short: 'Approve the access!',
      result: () => 'Access approved!',
      chapter: 2, title: 'Access Requests', hotspot: 'accessreq', role: 'secretary',
      goal: 'As the Secretary, walk to Access Requests and link Caleb\'s account to his person record.',
      hint: 'Confirm Caleb has a reason to use JW Hub, then link to his matching record instead of creating a duplicate.',
      why: 'Linking connects the jw.org login to the congregation person record and unlocks the right features.',
      finishLabel: 'Approve & link',
      screens: [
        {
          render: b => {
            const a = state.account;
            b.append(
              h('p', {}, 'Review Caleb\'s pending request below:'),
              h('div', { class: 'card' },
                h('strong', {}, `${a.firstName} ${a.lastName}`),
                h('span', { class: 'muted' }, `Username: ${a.username}`),
                h('span', {}, 'Request: Users with a congregation assignment'),
                h('span', {}, 'Status: Pending')
              ),
              h('label', { class: 'radio' },
                h('input', { type: 'checkbox', checked: !!state.draft.reason, onchange: e => setDraft('reason', e.target.checked) }),
                h('span', {}, 'Confirmed: this person has a reason to use JW Hub')
              ),
              h('p', {}, 'Select the matching person record to link (or create a new one only if none exists):'),
              radioGroup('linkTo', [
                ...PERSON_RECORDS.map(p => ({ value: p.id, label: p.name })),
                { value: 'new', label: 'Create a new person record' }
              ])
            );
          },
          validate: () => {
            if (!state.draft.reason) return 'Please confirm that Caleb has a reason to use JW Hub first.';
            const match = matchRecord();
            const expected = match ? match.id : 'new';
            if (state.draft.linkTo !== expected) {
              return match
                ? `There is already a record for ${match.name}. Select it to avoid creating a duplicate.`
                : 'No existing record matches this name — choose "Create a new person record".';
            }
            return null;
          }
        },
      ],
      complete: () => { state.accessLinked = true; giveItem('access'); }
    },

    hdFullTime: {
      short: 'Call the Help Desk!',
      result: () => 'Access approved!',
      chapter: 2, title: 'Help Desk: full-time servant request', hotspot: 'phone', viaPhone: true, role: 'helpdesk',
      goal: 'Go to the Telephone to call the Help Desk and process the full-time servant request.',
      hint: 'Requests from full-time servants without a congregation assignment go to the Help Desk, not the congregation.',
      why: 'The JW.ORG Help Desk processes accounts without a congregation assignment in the User Accounts tool.',
      finishLabel: 'Finish',
      screens: quiz('ftQuestion', {
        question: 'A full-time servant with no congregation assignment requests access. Who processes the request?',
        options: [
          { label: 'The congregation secretary, in Access Requests', explain: 'The congregation does not process requests from people without a congregation assignment.' },
          { label: 'The JW.ORG Help Desk, in the User Accounts tool', correct: true },
          { label: 'The circuit overseer', explain: 'The Help Desk handles this case, not the circuit overseer.' }
        ]
      }),
      complete: () => { state.accessLinked = true; giveItem('access'); }
    },

    submit: {
      short: 'Submit your application!',
      result: () => 'Application submitted!',
      chapter: 3, title: 'My Applications', hotspot: 'applications', role: 'publisher',
      goal: 'Walk to My Applications and submit Caleb\'s application to serve at Bethel.',
      hint: 'Pick an eligible application to serve at Bethel. No extra details are needed.',
      why: 'My Applications lists eligible forms. Once submitted, answers can\'t be edited directly — any changes require the Congregation Service Committee.',
      finishLabel: 'Submit application',
      screens: [
        {
          render: b => {
            const events = h('div', {},
              h('p', {}, 'This form requires selecting a confirmed event:'),
              radioGroup('eventId', EVENTS.map(e => ({ value: e.id, label: `${e.name} (${e.status})` })))
            );
            const toggleEvents = () => { events.hidden = !appByCode(state.draft.appCode)?.requiresEvent; };
            const apps = radioGroup('appCode', APPLICATIONS.map(a => ({ value: a.code, label: `${a.code}: ${a.name}`, note: a.section })));
            apps.addEventListener('change', toggleEvents);
            toggleEvents();
            b.append(
              h('p', {}, 'Select the application Caleb wants to submit to serve at Bethel (such as A-19 or A-8):'),
              apps,
              events
            );
          },
          validate: () => {
            if (!state.draft.appCode) return 'Please choose an application first.';
            const app = appByCode(state.draft.appCode);
            if (!app || !app.requiresEvent) return null;
            if (!state.draft.eventId) return 'Choose an event to continue.';
            const ev = EVENTS.find(e => e.id === state.draft.eventId);
            return ev.status === 'Confirmed'
              ? null
              : 'That event isn\'t confirmed yet, so the application stays locked. Pick a confirmed event.';
          }
        }
      ],
      complete: () => {
        const app = appByCode(state.draft.appCode);
        state.app = {
          code: app.code,
          name: app.name,
          approval: app.approval,
          eventId: app.requiresEvent ? state.draft.eventId : null,
          status: 'submitted'
        };
        giveItem('application');
      }
    },

    review: {
      short: 'Review the application!',
      result: () => reviewResult(),
      chapter: 4, title: 'Applications Pending Review', hotspot: 'secreview', role: 'secretary',
      goal: 'Walk to Review Applications at the Congregation Office and review Caleb\'s submitted application.',
      hint: 'Everything looks complete here — choose Approve (only return an application if there is a mistake to fix).',
      why: 'Complete applications can be approved; if something needs fixing, return it to the applicant since submitted forms aren\'t deleted.',
      finishLabel: 'Complete review',
      screens: [
        {
          render: b => {
            const a = state.app;
            b.append(
              h('p', {}, 'Check the application details and choose your review decision:'),
              h('div', { class: 'card' },
                h('strong', {}, `${a.code} ${a.name}`),
                h('span', {}, `Status: ${STATUS_TEXT[a.status]}`),
                h('span', {}, `Approval route: ${a.approval.map(r => r === 'secretary' ? 'Secretary' : 'Circuit overseer').join(' then ')}`)
              ),
              radioGroup('decision', [
                { value: 'approve', label: 'Approve' },
                { value: 'return', label: 'Return to applicant (a mistake must be corrected)' },
                { value: 'disapprove', label: 'Disapprove' }
              ])
            );
          },
          validate: () => {
            if (!state.draft.decision) return 'Choose a decision before continuing.';
            return null;
          }
        }
      ],
      complete: () => {
        const a = state.app;
        if (state.draft.decision === 'return') {
          a.status = 'returned';
          state.done.submit = false;
          state.done.review = false;
        } else if (state.draft.decision === 'disapprove') {
          disapproveApplication();
        } else {
          a.status = a.approval.includes('co') ? 'waiting_co' : 'active';
          if (a.status === 'active') {
            celebratePublisher();
            giveItem('approval');
          }
        }
        delete state.draft.decision;
      }
    },

    coReview: {
      short: 'Give final approval!',
      result: () => reviewResult(),
      chapter: 5, title: 'Circuit overseer approval', hotspot: 'coreview', role: 'overseer',
      goal: 'Walk to Review Applications (Circuit overseer) and give the final approval.',
      hint: 'A-8 and G-8 need the circuit overseer\'s approval after the secretary approves.',
      why: 'Final approval completes the workflow so the approved application appears in Congregation Persons.',
      finishLabel: 'Give final approval',
      screens: [
        {
          render: b => {
            const a = state.app;
            b.append(
              h('p', {}, 'The secretary already approved this application. Ready for your final decision:'),
              h('div', { class: 'card' },
                h('strong', {}, `${a.code} ${a.name}`),
                h('span', {}, 'Secretary status: Approved')
              ),
              radioGroup('coDecision', [
                { value: 'approve', label: 'Approve' },
                { value: 'return', label: 'Return to applicant (a mistake must be corrected)' },
                { value: 'disapprove', label: 'Disapprove' }
              ])
            );
          },
          validate: () => {
            if (!state.draft.coDecision) return 'Choose your decision first.';
            return null;
          }
        }
      ],
      complete: () => {
        if (state.draft.coDecision === 'return') {
          state.app.status = 'returned';
          state.done.submit = false;
          state.done.review = false;
          state.done.coReview = false;
        } else if (state.draft.coDecision === 'disapprove') {
          disapproveApplication();
        } else {
          state.app.status = 'active';
          giveItem('approval');
          celebratePublisher();
        }
        delete state.draft.coDecision;
      }
    },

    hdLocked: {
      short: 'Call the Help Desk!',
      result: () => 'Right! Wait for the lock to end.',
      detour: true, clock: true, chapter: 1, title: 'Help Desk: locked account', hotspot: 'phone', viaPhone: true, role: 'helpdesk',
      goal: 'Go to the Telephone to call the Help Desk and help with the locked account.',
      hint: 'Locks last up to 30 minutes, and extra login attempts reset/extend the wait.',
      finishLabel: 'Finish',
      screens: quiz('lockedQuestion', {
        question: 'The account is locked after 3 failed login attempts. What should you tell the user?',
        options: [
          { label: 'Reset the password right away', explain: 'The account is locked, not forgotten. Wait for the lock to end first.' },
          { label: 'Wait up to 30 minutes and avoid more attempts, since extra attempts extend the lock. Check the lock icon on the Change User page', correct: true },
          { label: 'Create a new account for the user', explain: 'A new account is not needed. The existing account is only temporarily locked.' }
        ]
      }),
      complete: () => { state.locked = false; state.attempts = 0; }
    },

    hdCode: {
      short: 'Call the Help Desk!',
      result: () => 'Right! Check the spam folder.',
      detour: true, chapter: 1, title: 'Help Desk: confirmation code', hotspot: 'phone', viaPhone: true, role: 'helpdesk',
      goal: 'Go to the Telephone to call the Help Desk about the missing confirmation code.',
      hint: 'Verify the email address and check spam/junk folders first.',
      finishLabel: 'Finish',
      screens: quiz('codeQuestion', {
        question: 'The user did not receive the 6-digit confirmation code. What do you check first?',
        options: [
          { label: 'Ask the user to create a new account', explain: 'A new account is not the first step. Check the address and the spam folder first.' },
          { label: 'Confirm the email address matches the profile, then check the spam or junk folder', correct: true },
          { label: 'Reset the password', explain: 'The confirmation code is what verifies the email address, so check that first.' }
        ]
      })
    },

    summary: {
      short: 'Check the Notice Board!',
      chapter: 6, title: 'Training summary', hotspot: 'board', role: 'publisher',
      goal: 'Walk to the Notice Board to review Caleb\'s progress and key takeaways.',
      hint: 'Open the Notice Board to view the recap and wrap up.',
      finishLabel: 'Finish training',
      screens: [{ render: b => b.append(summaryContent()) }]
    }
  };

  // ============================================================
  // 8. FLOW ENGINE, REWARDS, AND SUMMARY
  // ============================================================
  function flowSequence() {
    const seq = [
      'create', 'login', 'requestAccess',
      state.route === 'fulltime' ? 'hdFullTime' : 'accessReview',
      'submit', 'review'
    ];
    if (state.app && state.app.approval.includes('co') && state.app.status !== 'disapproved') seq.push('coReview');
    seq.push('summary');
    return seq;
  }

  function currentStepId() {
    if (state.detour) return state.detour;
    return flowSequence().find(id => !state.done[id]) || null;
  }

  function targetStation() {
    const id = currentStepId();
    if (!id) return 'board';
    const step = STEPS[id];
    return step.viaPhone && state.activeRole === 'helpdesk' ? 'helpdeskPhone' : step.hotspot;
  }

  const level = () => Math.floor(state.xp / 50) + 1;
  const floaters = [];

  function addXP(n, label) {
    const before = level();
    state.xp += n;
    floaters.push({ text: `+${n} XP${label ? ' ' + label : ''}`, x: state.pos.x, y: state.pos.y - 74, start: performance.now() });
    queueReward(`+${n} XP${label ? ' ' + label : ''}`, 0);
    if (level() > before) queueReward(`Level up! You are now level ${level()}.`, 1);
  }

  function itemLabel(id) {
    if (id === 'application' && state.app) return `${state.app.code} form`;
    return ITEMS[id].label;
  }

  function giveItem(id) {
    if (state.items.includes(id)) return;
    state.items.push(id);
    save();
    SFX.coin();
    queueReward(`New item: ${ITEMS[id].long}`, 2);
  }

  function chapterDone(ch) {
    return flowSequence().filter(id => STEPS[id].chapter === ch).every(id => state.done[id]);
  }

  function chapterMistakes(ch) {
    return Object.keys(STEPS)
      .filter(id => STEPS[id].chapter === ch)
      .reduce((sum, id) => sum + (state.mistakes[id] || 0), 0);
  }

  function chapterStars(ch) {
    const m = chapterMistakes(ch);
    return m === 0 ? 3 : (m <= 2 ? 2 : 1);
  }

  function clearMistakesForCompletedSteps() {
    let changed = false;
    for (const id of Object.keys(STEPS)) {
      if ((state.done[id] || state.detoursDone[id]) && state.mistakes[id]) {
        delete state.mistakes[id];
        changed = true;
      }
    }
    for (let ch = 1; ch < 6; ch++) {
      if (chapterDone(ch)) {
        const stars = chapterStars(ch);
        if (state.stars[ch] !== stars) {
          state.stars[ch] = stars;
          changed = true;
        }
      }
    }
    if (changed) save();
  }

  clearMistakesForCompletedSteps();

  function computeMedals() {
    const flow = flowSequence();
    return MEDAL_ROLES.filter(role => {
      const flowSteps = flow.filter(id => STEPS[id].role === role && id !== 'summary');
      const detours = Object.keys(STEPS).filter(id => STEPS[id].detour && STEPS[id].role === role && state.detoursDone[id]);
      const all = flowSteps.concat(detours);
      if (!all.length) return false;
      if (state.detour && STEPS[state.detour].role === role) return false;
      return all.every(id => state.done[id] || state.detoursDone[id]);
    });
  }

  function checkMedals() {
    for (const role of computeMedals()) {
      if (state.medals.includes(role)) continue;
      state.medals.push(role);
      SFX.medal();
      queueReward(`Medal earned: ${ROLE_LABEL[role]}`, 3);
    }
  }

  const starText = n => '★'.repeat(n) + '☆'.repeat(3 - n);

  function summaryContent() {
    const app = state.app;
    const rules = [
      'Account: use a personal email (not @jwpub.org or @bethel.jw.org).',
      'Congregation features need access approved and linked by the secretary.',
      'A submitted application cannot be changed or deleted: approve it, return it for correction, or disapprove it.',
      'CO-152 needs a confirmed event. A-8 and G-8 also need the circuit overseer.'
    ];
    const accessText = state.accessLinked
      ? (state.route === 'fulltime' ? 'granted by the Help Desk' : 'approved and linked by the secretary')
      : 'not granted yet';
    const chapters = [1, 2, 3, 4, 5].filter(ch => state.stars[ch]);
    return h('div', {},
      h('p', {}, 'Nice work guiding Caleb through the process! Here is where things stand:'),
      h('div', { class: 'card' },
        h('span', {}, `Account: ${state.account ? `created (${state.account.username})` : 'not created'}`),
        h('span', {}, `Access: ${accessText}`),
        h('span', {}, `Application: ${app ? `${app.code} ${app.name} - ${STATUS_TEXT[app.status]}` : 'not submitted'}`)
      ),
      h('h3', {}, 'Your score'),
      h('div', { class: 'card' },
        h('span', {}, `XP: ${state.xp} (level ${level()})`),
        chapters.map(ch => h('span', {}, `Chapter ${ch}: ${starText(state.stars[ch])}`)),
        h('span', {}, `Medals: ${state.medals.length ? state.medals.map(r => ROLE_LABEL[r]).join(', ') : 'none yet'}`),
        h('span', {}, `Items: ${state.items.length ? state.items.map(i => ITEMS[i].long).join(', ') : 'none'}`)
      ),
      h('h3', {}, 'Key rules'),
      h('ul', {}, rules.map(r => h('li', {}, r))),
      h('button', { class: 'btn secondary', type: 'button', onclick: () => startTrainingOver(false) }, 'Play again')
    );
  }

  function disapprovalRestartPrompt() {
    return {
      title: 'Application disapproved',
      centered: true,
      noFooter: true,
      screens: [{ render: b => b.append(
        h('p', {}, 'The chapter is complete. Would you like to start over?'),
        h('div', { class: 'restart-options' },
          h('button', {
            class: 'btn', type: 'button',
            onclick: () => startTrainingOver(false)
          }, 'Yes, start over'),
          h('button', {
            class: 'btn secondary', type: 'button',
            onclick: () => { closeModal(); continueFlow(); }
          }, 'No, view summary')
        )
      ) }]
    };
  }

  // ============================================================
  // 9. WINDOWS & IN-GAME SPEECH INSTRUCTION BALLOON
  // ============================================================
  const $modal = $('#modal');
  const $title = $('#m-title');
  const $body = $('#m-body');
  const $err = $('#m-error');
  const $foot = $('#m-foot');
  const $back = $('#m-back');
  const $next = $('#m-next');
  const modal = { step: null, stepId: null, index: 0 };
  let modalCloseTimer = null;
  const isModalOpen = () => !$modal.hidden;

  let instructionText = '';

  let speechBubble = {
    visible: true,
    speaker: 'JW Hub',
    showSpeaker: true,
    text: '',
    anchor: null,
    until: 0
  };

  const SWITCH_TEXT = {
    publisher: 'Switch back to Caleb!',
    secretary: 'Switch to the Secretary!',
    overseer: 'Switch to the Circuit overseer!',
    helpdesk: 'Switch to Help Desk!'
  };

  function syncInstructionBubble() {
    const id = currentStepId();
    const step = id ? STEPS[id] : null;
    if (!step) {
      instructionText = 'Check the Notice Board!';
      return;
    }
    if (step.viaPhone && state.helpDeskCalled && state.activeRole !== 'helpdesk') {
      instructionText = SWITCH_TEXT.helpdesk;
    } else if (!step.viaPhone && step.role !== state.activeRole) {
      instructionText = SWITCH_TEXT[step.role];
    } else if (step.viaPhone && state.activeRole === 'helpdesk') {
      instructionText = 'Go to the computer!';
    } else {
      instructionText = step.short;
    }
  }

  function showHelpInGameBubble() {
    speechBubble.visible = true;
    instructionText = 'Use the joystick to move, tap a building to walk there, then click the yellow interaction prompt when it appears.';
    $('#stage').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function openModal(step, stepId = null) {
    if (modalCloseTimer) clearTimeout(modalCloseTimer);
    modalCloseTimer = null;
    $modal.classList.remove('is-closing');
    $modal.classList.toggle('is-centered', !!step.centered);
    modal.step = step;
    modal.stepId = stepId;
    modal.index = stepId ? Math.min(state.resume[stepId] || 0, step.screens.length - 1) : 0;
    showScreen();
    $modal.hidden = false;
    if (step.noFooter) $body.querySelector('button')?.focus();
    else $next.focus();
    if (stepId) SFX.door();
  }

  function showScreen() {
    const screens = modal.step.screens;
    const s = screens[modal.index];
    $title.textContent = translate(modal.step.title) + (screens.length > 1
      ? ` (${modal.index + 1}/${screens.length})`
      : '');
    $body.replaceChildren();
    s.render($body);
    $err.textContent = '';
    $foot.hidden = !!modal.step.noFooter;
    $back.hidden = modal.index === 0;
    if (modal.stepId === 'create' && !state.done.create) {
      if (!modal.demoCreateLink) {
        modal.demoCreateLink = h('button', {
          class: 'demo-create-link',
          type: 'button',
          onclick: createDemoAccountAutomatically
        }, 'Create an account automatically with a passkey (skip this step)');
      }
      $foot.insertBefore(modal.demoCreateLink, $next);
    } else {
      modal.demoCreateLink?.remove();
    }
    const autoEnteringAfterLogin = modal.stepId === 'login' && modal.index === screens.length - 1;
    $next.hidden = autoEnteringAfterLogin;
    $next.textContent = modal.index === screens.length - 1
      ? translate(modal.step.finishLabel || 'Finish')
      : translate('Next');
    if (modal.stepId) { state.resume[modal.stepId] = modal.index; save(); }
  }

  function closeModal() {
    if ($modal.hidden || $modal.classList.contains('is-closing')) return;
    $modal.classList.add('is-closing');
    modalCloseTimer = setTimeout(() => {
      if ($modal.classList.contains('is-closing')) {
        $modal.hidden = true;
        $modal.classList.remove('is-closing');
      }
      modalCloseTimer = null;
    }, 160);
    modal.step = null;
    modal.stepId = null;
    refresh();
  }

  function nextScreen() {
    const s = modal.step.screens[modal.index];
    const result = s.validate ? s.validate() : null;
    if (result === 'handled') return;
    if (result) {
      $err.textContent = translate(result);
      if (modal.stepId) {
        state.mistakes[modal.stepId] = (state.mistakes[modal.stepId] || 0) + 1;
        save();
      }
      SFX.error();
      return;
    }
    if (modal.index < modal.step.screens.length - 1) {
      modal.index++;
      showScreen();
      return;
    }
    completeStep();
  }

  function completeStep() {
    const id = modal.stepId;
    const step = modal.step;
    closeModal();
    if (!id) {
      if (step.then) step.then();
      return;
    }
    delete state.resume[id];
    if (step.detour) {
      state.detour = null;
      state.detoursDone[id] = true;
      state.helpDeskCalled = false;
    } else {
      state.done[id] = true;
    }
    // Read the stars before this step's mistakes are cleared.
    const stepStars = chapterStars(step.chapter);
    delete state.mistakes[id];
    if (step.complete) step.complete();

    const mistakes = state.mistakes[id] || 0;
    addXP(mistakes === 0 ? 20 : 10, mistakes === 0 ? 'Perfect!' : null);
    SFX.success();

    let stars = 0;
    const ch = step.chapter;
    if (!step.detour && ch < 6 && !state.stars[ch] && chapterDone(ch)) {
      stars = state.stars[ch] = stepStars;
    }
    checkMedals();
    save();
    refresh();

    const after = () => {
      if (id === 'login') openHomeThroughGate(continueFlow);
      else if ((id === 'review' || id === 'coReview') && state.app?.status === 'disapproved') {
        openModal(disapprovalRestartPrompt());
      }
      else continueFlow();
    };
    const proceed = step.clock ? () => startClock(after) : after;
    if (step.result) resultBanner = { text: step.result(), stars, elapsed: 0, done: proceed };
    else proceed();
  }

  function infoWindow(title, text) {
    return {
      title,
      finishLabel: 'Close',
      screens: [{ render: b => b.append(h('p', {}, text)) }]
    };
  }

  function openInfo(title, text, then) {
    openModal({ ...infoWindow(title, text), then });
  }

  function openInformation() {
    const stepId = currentStepId();
    const step = stepId ? STEPS[stepId] : null;
    const task = !step
      ? 'Training complete. Visit the Notice Board to review your progress.'
      : step.role === state.activeRole
        ? step.goal
        : `No task is assigned to ${ROLE_LABEL[state.activeRole]} right now. Switch to ${ROLE_LABEL[step.role]} to continue: ${step.goal}`;
    openModal({
      title: 'Information Point',
      finishLabel: 'Close',
      screens: [{ render: b => b.append(
        h('div', { class: 'information-content' },
          h('h3', {}, 'How to play'),
          h('p', {}, 'Walk with the arrow keys or WASD, or drag the on-screen joystick. Tap an open path to walk there. Tap a place to walk to it, then click the yellow interaction prompt when it appears.'),
          h('p', {}, 'Each little house represents an operation you will need to perform on the JW Hub website.'),
          h('p', {}, 'Switch characters with the buttons below the map, or use keys 1–4. On a phone, drag the map to move.'),
          h('h3', {}, `Current task · ${ROLE_LABEL[state.activeRole]}`),
          h('p', {}, task)
        )
      ) }]
    });
  }

  function openIntro() {
    openModal({
      title: 'Welcome to JW Hub Applications Training',
      finishLabel: 'Start Mission',
      screens: [{
        render: b => b.append(
          h('p', {}, 'Caleb wants to submit an application to serve at Bethel. Your mission is to guide him through this process.'),
          h('p', {}, CREATE_ACCOUNT_GOAL),
          h('p', {}, 'After creating the account, Caleb can request JW Hub access and submit a petition, such as A-19 or A-8.')
        )
      }],
      then: () => { state.introSeen = true; save(); syncInstructionBubble(); }
    });
  }

  const stationOfStep = step => (step.viaPhone ? 'helpdesk' : step.hotspot);

  let roleSwitchedAt = 0;
  function markRoleSwitched() { roleSwitchedAt = performance.now(); }

  function applyHandover(roleTo, stationId) {
    const from = state.activeRole;
    // Any character resumes exactly where they were left when control moved away from them.
    const parkedSpot = state.npcs.find(n => n.role === roleTo) || null;
    if (from !== roleTo) {
      state.npcs = state.npcs.filter(n => n.role !== roleTo && n.role !== from);
      state.npcs.push({ role: from, x: state.pos.x, y: state.pos.y, facing: motion.facing });
    }
    state.activeRole = roleTo;
    if (roleTo === 'publisher' && publisherCelebrationPending) {
      celebrateUntil = performance.now() + 4500;
      publisherCelebrationPending = false;
    }
    const s = STATIONS[stationId];
    if (parkedSpot) {
      state.pos = { x: parkedSpot.x, y: parkedSpot.y };
      motion.facing = parkedSpot.facing || motion.facing;
    } else {
      state.pos = handoverPosition(stationId);
      motion.facing = facingFor(s.rect.x + s.rect.w / 2 - state.pos.x, s.rect.y + s.rect.h / 2 - state.pos.y, motion.facing);
    }
    autoPath = null;
    // Recenter the viewport immediately on the character taking control.
    updateCamera(true);
    focus = { x: s.rect.x + s.rect.w / 2, y: s.rect.y + s.rect.h / 2, until: performance.now() + 1800 };
    save();
  }

  function handoverWindow(targetId) {
    const target = STEPS[targetId];
    const from = state.activeRole;
    const station = stationOfStep(target);
    const parked = state.npcs.find(n => n.role === target.role);
    return {
      title: 'Role change',
      finishLabel: 'Continue',
      screens: [{
        render: b => b.append(
          h('p', {}, `${ROLE_LABEL[from]} will wait right here.`),
          h('p', {}, parked
            ? `You are stepping in as ${ROLE_LABEL[target.role]} where you left off. Next, head over to ${STATIONS[station].label}.`
            : `You are stepping in as ${ROLE_LABEL[target.role]} outside ${STATIONS[station].label}.`)
        )
      }],
      then: () => applyHandover(target.role, station)
    };
  }

  function continueFlow() {
    const id = currentStepId();
    const step = id ? STEPS[id] : null;
    const roleCanTakeOver = !!step && (!step.viaPhone || state.helpDeskCalled);
    if (state.insideHome && roleCanTakeOver && step.role !== state.activeRole) {
      applyHandover(step.role, stationOfStep(step));
      markRoleSwitched();
    }
    refresh();
  }

  function syncSceneControls() {
    const inHome = !!state.insideHome;
    document.body.classList.toggle('entry-mode', !inHome);
    $('#screen-joystick').hidden = !joystickOpen;
  }

  let gateOpeningUntil = 0;
  let gateOpeningStartedAt = 0;
  let gateTransition = null;

  function gateOpeningAmount(now) {
    if (!gateOpeningUntil || now >= gateOpeningUntil) return 0;
    const progress = clamp((now - gateOpeningStartedAt) / 720, 0, 1);
    return progress * progress * (3 - 2 * progress);
  }

  function beginGateTransition(entering, done = null) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const now = performance.now();
    const gate = STATIONS.login.rect;
    const centerX = gate.x + gate.w / 2;
    const outside = { x: centerX, y: gate.y + gate.h + 24 };
    const inside = { x: centerX, y: gate.y - 24 };
    const destination = entering ? ACCOUNT_START : START;
    const route = entering
      ? [{ ...state.pos }, outside, inside, { ...destination }]
      : [{ ...state.pos }, inside, outside, { ...destination }];
    const duration = reducedMotion ? 1 : 2100;
    const delay = reducedMotion ? 0 : 520;

    gateOpeningStartedAt = now - (reducedMotion ? 720 : 0);
    gateOpeningUntil = now + delay + duration + 260;
    gateTransition = {
      entering, route, moveAt: now + delay,
      moveDuration: duration, done
    };
    motion.walking = false;
    SFX.gate();
  }

  function updateGateTransition(now) {
    if (!gateTransition) return;
    const transition = gateTransition;
    if (now < transition.moveAt) {
      motion.walking = false;
      return;
    }

    const progress = clamp((now - transition.moveAt) / transition.moveDuration, 0, 1);
    const eased = progress * progress * (3 - 2 * progress);
    const route = transition.route;
    const lengths = [];
    let totalLength = 0;
    for (let i = 1; i < route.length; i++) {
      const length = Math.hypot(route[i].x - route[i - 1].x, route[i].y - route[i - 1].y);
      lengths.push(length);
      totalLength += length;
    }

    let remaining = totalLength * eased;
    let segment = 0;
    while (segment < lengths.length - 1 && remaining > lengths[segment]) {
      remaining -= lengths[segment];
      segment++;
    }
    const from = route[segment];
    const to = route[segment + 1];
    const segmentProgress = lengths[segment] ? clamp(remaining / lengths[segment], 0, 1) : 1;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    state.pos.x = from.x + dx * segmentProgress;
    state.pos.y = from.y + dy * segmentProgress;
    motion.facing = facingFor(dx, dy, motion.facing);
    motion.walking = progress < 1;
    motion.phase += 0.3 * dt;

    if (progress < 1) return;
    state.pos = { ...route[route.length - 1] };
    state.insideHome = transition.entering;
    gateTransition = null;
    gateOpeningUntil = 0;
    motion.walking = false;
    save();
    syncSceneControls();
    updateCamera(true);
    if (transition.done) transition.done();
  }

  function openHomeThroughGate(done = null) {
    if (state.insideHome || gateTransition) return;
    beginGateTransition(true, done);
  }

  function enterThroughGate() {
    if (state.insideHome || busy()) return;
    if (state.sessionAuthenticated) {
      openHomeThroughGate();
      return;
    }
    if (!state.account || !state.done.create) {
      toast('Create Caleb\'s account before entering through the gate.');
      return;
    }
    openModal(makeLoginWindow(), 'login');
  }

  function finishLeavingThroughGate() {
    if (!state.insideHome || busy()) return;
    beginGateTransition(false);
  }

  function leaveThroughGateWindow() {
    openModal({
      title: 'Leave through the gate?',
      finishLabel: 'Leave through the gate',
      cancelable: true,
      screens: [{
        render: b => b.append(
          h('p', {}, 'Do you want to leave the plaza and return to the entrance? Your training progress and signed-in session will be kept.'),
          h('button', { class: 'btn secondary', type: 'button', onclick: closeModal }, 'Stay in the plaza')
        )
      }],
      then: () => {
        finishLeavingThroughGate();
      }
    });
  }

  function callIntro(step, id) {
    return {
      title: 'Calling the Help Desk',
      finishLabel: 'Make the call',
      cancelable: true,
      screens: [{
        render: b => b.append(
          h('p', {}, 'You dial the Help Desk using the telephone. An agent answers from Bethel Help Desk.'),
          h('p', {}, 'The agent hands the case over to you — you\'re now playing as Help Desk. Walk to the computer to handle the request.')
        )
      }],
      then: () => {
        state.helpDeskCalled = true;
        applyHandover('helpdesk', ROLE_HOME.helpdesk);
        save();
        refresh();
      }
    };
  }

  function openTip(w) {
    const tip = TIPS[w.tipIndex % TIPS.length];
    w.tipIndex++;
    speechBubble.visible = true;
    speechBubble.speaker = w.name;
    speechBubble.showSpeaker = true;
    speechBubble.text = tip;
    speechBubble.anchor = w;
    speechBubble.until = performance.now() + WANDERER_TIP_VISIBLE_MS;
  }

  let clockAnim = null;
  // Outcome of the last form, shown over the playfield before the game moves on.
  let resultBanner = null;
  function startClock(done) {
    clockAnim = { start: performance.now(), dur: 3200, done, ticks: 0 };
  }

  $next.addEventListener('click', nextScreen);
  $back.addEventListener('click', () => {
    modal.index = Math.max(0, modal.index - 1);
    showScreen();
  });
  function dismissModal() {
    const step = modal.step;
    const id = modal.stepId;
    closeModal();
    if (!id && step && step.then && !step.cancelable) step.then();
  }
  $('#m-close').addEventListener('click', dismissModal);

  // ============================================================
  // 10. MOVEMENT, VIRTUAL JOYSTICK, PATHFINDING, AND INTERACTION
  // ============================================================
  const isWalkTile = (c, r) => {
    // Before entering, keep the player on the sidewalk and lawn in front of
    // the gate. This includes the approach beside the registration desk.
    if (!state.insideHome && (c < PRE_GATE_WALK.c1 || c > PRE_GATE_WALK.c2 || r < PRE_GATE_WALK.r1 || r > PRE_GATE_WALK.r2)) return false;
    // Players and NPCs cannot enter the outside apron from inside the Home Page.
    // The gate cutscene bypasses tile movement and opens this area only after exit.
    if (state.insideHome && c >= GATE_FRONT_APRON.c1 && c <= GATE_FRONT_APRON.c2 &&
        r >= GATE_FRONT_APRON.r1 && r <= GATE_FRONT_APRON.r2) return false;
    // Keep the Home Page plaza closed until congregation access is granted.
    if (state.insideHome && !state.accessLinked && c >= 1 && c <= 9 && r >= 2 && r <= 5) return false;
    if (!(c >= 0 && r >= 0 && c < COLS && r < ROWS && (GRID[r][c] === '.' || GRID[r][c] === '='))) return false;
    const cx = c * T + T / 2;
    const cy = r * T + T / 2;
    if (!state.insideHome &&
        cx + PLAYER_RADIUS > REGISTRATION_PLAQUE.x &&
        cx - PLAYER_RADIUS < REGISTRATION_PLAQUE.x + REGISTRATION_PLAQUE.w &&
        cy + PLAYER_RADIUS > REGISTRATION_PLAQUE.y &&
        cy - PLAYER_RADIUS < REGISTRATION_PLAQUE.y + REGISTRATION_PLAQUE.h) return false;
    if (state.insideHome && cx >= PUBLICATION_CART_BOUNDS.left - PLAYER_RADIUS &&
        cx <= PUBLICATION_CART_BOUNDS.right + PLAYER_RADIUS &&
        cy >= PUBLICATION_CART_BOUNDS.top - PLAYER_RADIUS &&
        cy <= PUBLICATION_CART_BOUNDS.bottom + PLAYER_RADIUS) return false;
    if (state.insideHome && HOME_PLAZA_BLOCKERS.some(b =>
      cx >= b.x - PLAYER_RADIUS && cx <= b.x + b.w + PLAYER_RADIUS &&
      cy >= b.y - PLAYER_RADIUS && cy <= b.y + b.h + PLAYER_RADIUS)) return false;
    return !AREA_PLAQUES.some(plaque => {
      if (plaque.solid === false || (plaque.requiresAccess && !state.accessLinked)) return false;
      return plaqueCollisionRects(plaque).some(b =>
        cx >= b.left - PLAYER_RADIUS && cx <= b.right + PLAYER_RADIUS &&
        cy >= b.top - PLAYER_RADIUS && cy <= b.bottom + PLAYER_RADIUS
      );
    });
  };

  const walkableAt = (px, py) => isWalkTile(Math.floor(px / T), Math.floor(py / T));

  const touchesPreGateBoundary = (x, y) =>
    x - PLAYER_RADIUS < PRE_GATE_WALK.c1 * T ||
    x + PLAYER_RADIUS >= (PRE_GATE_WALK.c2 + 1) * T ||
    y - PLAYER_RADIUS < PRE_GATE_WALK.r1 * T ||
    y + PLAYER_RADIUS >= (PRE_GATE_WALK.r2 + 1) * T;

  const PERSON_COLLISION_DISTANCE = PLAYER_RADIUS + 12;

  function personCollisionAt(x, y) {
    for (const w of wanderers) {
      if (Math.hypot(w.x - x, w.y - y) < PERSON_COLLISION_DISTANCE) return true;
    }
    for (const n of state.npcs || []) {
      if (Math.hypot(n.x - x, n.y - y) < PERSON_COLLISION_DISTANCE) return true;
    }

    // Ambient conversation characters are drawn separately from state.npcs.
    // Include them too, otherwise the player can walk straight through them.
    if (state.activeRole === 'publisher') {
      const conversations = [
        { role: 'secretary', partner: 'villager1', x: 440, y: 300 },
        { role: 'overseer', partner: 'villager2', x: 920, y: 300 }
      ];
      for (const conversation of conversations) {
        const parked = (state.npcs || []).find(n => n.role === conversation.role);
        const personX = parked ? parked.x : conversation.x;
        const personY = parked ? parked.y : conversation.y;
        if (Math.hypot(personX - x, personY - y) < PERSON_COLLISION_DISTANCE) return true;
        if (Math.hypot(personX + 36 - x, personY - y) < PERSON_COLLISION_DISTANCE) return true;
      }
    }
    return false;
  }

  function personOccupiedAt(x, y, movingPerson) {
    if (Math.hypot(state.pos.x - x, state.pos.y - y) < PERSON_COLLISION_DISTANCE) return true;
    for (const w of wanderers) {
      if (w !== movingPerson && Math.hypot(w.x - x, w.y - y) < PERSON_COLLISION_DISTANCE) return true;
    }
    for (const n of state.npcs || []) {
      if (Math.hypot(n.x - x, n.y - y) < PERSON_COLLISION_DISTANCE) return true;
    }
    return false;
  }

  function blockedAt(x, y) {
    if (personCollisionAt(x, y)) return true;
    if (!state.insideHome &&
        x + PLAYER_RADIUS > REGISTRATION_PLAQUE.x &&
        x - PLAYER_RADIUS < REGISTRATION_PLAQUE.x + REGISTRATION_PLAQUE.w &&
        y + PLAYER_RADIUS > REGISTRATION_PLAQUE.y &&
        y - PLAYER_RADIUS < REGISTRATION_PLAQUE.y + REGISTRATION_PLAQUE.h) return true;
    if (state.insideHome && x + PLAYER_RADIUS > PUBLICATION_CART_BOUNDS.left &&
        x - PLAYER_RADIUS < PUBLICATION_CART_BOUNDS.right &&
        y + PLAYER_RADIUS > PUBLICATION_CART_BOUNDS.top &&
        y - PLAYER_RADIUS < PUBLICATION_CART_BOUNDS.bottom) return true;
    if (AREA_PLAQUES.some(plaque => {
      if (plaque.solid === false || (plaque.requiresAccess && !state.accessLinked)) return false;
      return plaqueCollisionRects(plaque).some(b =>
        x + PLAYER_RADIUS > b.left && x - PLAYER_RADIUS < b.right &&
        y + PLAYER_RADIUS > b.top && y - PLAYER_RADIUS < b.bottom
      );
    })) return true;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      if (!walkableAt(x + Math.cos(a) * PLAYER_RADIUS, y + Math.sin(a) * PLAYER_RADIUS)) return true;
    }
    return !walkableAt(x, y);
  }

  function tryMove(ax, ay) {
    const nx = state.pos.x + ax;
    const ny = state.pos.y + ay;
    if (blockedAt(nx, ny)) {
      if (!state.insideHome && !touchesPreGateBoundary(state.pos.x, state.pos.y) &&
          touchesPreGateBoundary(nx, ny)) {
        toast('Restricted area - access through the main gate.');
      } else if (state.insideHome &&
          nx + PLAYER_RADIUS > GATE_FRONT_APRON.c1 * T &&
          nx - PLAYER_RADIUS < (GATE_FRONT_APRON.c2 + 1) * T &&
          ny + PLAYER_RADIUS > GATE_FRONT_APRON.r1 * T &&
          ny - PLAYER_RADIUS < (GATE_FRONT_APRON.r2 + 1) * T &&
          (nx + PLAYER_RADIUS <= STATIONS.login.rect.x ||
           nx - PLAYER_RADIUS >= STATIONS.login.rect.x + STATIONS.login.rect.w)) {
        toast('Leave through the gate to access that area.');
      }
      return false;
    }
    state.pos.x = nx;
    state.pos.y = ny;
    return true;
  }

  const motion = { facing: 'down', walking: false, phase: 0 };
  let autoPath = null;
  let focus = null;
  let wrongAlert = null;
  let celebrateUntil = 0;
  let publisherCelebrationPending = false;

  function celebratePublisher() {
    celebrateUntil = performance.now() + 4500;
    publisherCelebrationPending = true;
  }

  function disapproveApplication() {
    state.app.status = 'disapproved';
    celebrateUntil = 0;
    publisherCelebrationPending = false;
  }

  const joystick = {
    active: false,
    engaged: false,
    pointerId: null,
    originX: 0,
    originY: 0,
    knobX: 0,
    knobY: 0,
    dx: 0,
    dy: 0,
    maxRadius: 42,
    deadzone: 10
  };

  function resetJoystick() {
    joystick.active = false;
    joystick.engaged = false;
    joystick.pointerId = null;
    joystick.dx = 0;
    joystick.dy = 0;
    const knob = $('#screen-joystick-knob');
    if (knob) knob.style.transform = 'translate(-50%, -50%)';
  }

  function triggerWrongLocation(stationId, message) {
    wrongAlert = { stationId, until: performance.now() + 3400 };
    toast(message);
    SFX.error();
  }

  const facingFor = (dx, dy, current) => {
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
    if (dy !== 0) return dy > 0 ? 'down' : 'up';
    return current;
  };

  const tileCenter = t => ({ x: t.c * T + T / 2, y: t.r * T + T / 2 });

  function pathStepBlocked(from, to) {
    const a = tileCenter(from);
    const b = tileCenter(to);
    return AREA_PLAQUES.some(plaque => {
      if (plaque.solid === false || (plaque.requiresAccess && !state.accessLinked)) return false;
      return plaqueCollisionRects(plaque).some(rect => {
        const left = rect.left - PLAYER_RADIUS;
        const right = rect.right + PLAYER_RADIUS;
        const top = rect.top - PLAYER_RADIUS;
        const bottom = rect.bottom + PLAYER_RADIUS;
        if (Math.abs(a.y - b.y) < 0.001) {
          return a.y >= top && a.y <= bottom &&
            Math.max(Math.min(a.x, b.x), left) <= Math.min(Math.max(a.x, b.x), right);
        }
        if (Math.abs(a.x - b.x) < 0.001) {
          return a.x >= left && a.x <= right &&
            Math.max(Math.min(a.y, b.y), top) <= Math.min(Math.max(a.y, b.y), bottom);
        }
        return false;
      });
    });
  }

  function findPathFrom(start, goal) {
    const key = (c, r) => r * COLS + c;
    const prev = new Map([[key(start.c, start.r), null]]);
    const queue = [start];
    while (queue.length) {
      const cur = queue.shift();
      if (goal(cur.c, cur.r)) {
        const path = [];
        for (let node = cur; node; node = prev.get(key(node.c, node.r))) path.unshift(node);
        return path;
      }
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = cur.c + dc;
        const nr = cur.r + dr;
        const next = { c: nc, r: nr };
        if (!isWalkTile(nc, nr) || prev.has(key(nc, nr)) || pathStepBlocked(cur, next)) continue;
        prev.set(key(nc, nr), cur);
        queue.push(next);
      }
    }
    return null;
  }

  const playerTile = () => ({ c: Math.floor(state.pos.x / T), r: Math.floor(state.pos.y / T) });
  const findPath = goal => findPathFrom(playerTile(), goal);

  function besideStation(c, r, stationId) {
    const b = STATIONS[stationId].building;
    if (!isWalkTile(c, r)) return false;
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => {
      const nc = c + dc;
      const nr = r + dr;
      return nc >= b.c1 && nc <= b.c2 && nr >= b.r1 && nr <= b.r2;
    });
  }

  function handoverPosition(stationId) {
    if (STATIONS[stationId].kind === 'phone') return entryOf(stationId);
    const queue = [];
    const distances = new Map();
    const key = (c, r) => r * COLS + c;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (!besideStation(c, r, stationId)) continue;
      distances.set(key(c, r), 0);
      queue.push({ c, r });
    }
    for (let i = 0; i < queue.length; i++) {
      const cur = queue[i];
      const distance = distances.get(key(cur.c, cur.r));
      if (distance === 3) return tileCenter(cur);
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const c = cur.c + dc;
        const r = cur.r + dr;
        const tileKey = key(c, r);
        if (!isWalkTile(c, r) || distances.has(tileKey)) continue;
        distances.set(tileKey, distance + 1);
        queue.push({ c, r });
      }
    }
    return entryOf(stationId);
  }

  function startAutoWalk(tiles, onArrive) {
    wrongAlert = null;
    autoPath = { points: tiles.map(tileCenter), onArrive, cutscene: false };
  }

  function stepAutoWalk() {
    const speed = (autoPath.cutscene ? CUTSCENE_SPEED : SPEED) * dt;
    const p = autoPath.points[0];
    const dx = p.x - state.pos.x;
    const dy = p.y - state.pos.y;
    const d = Math.hypot(dx, dy);
    motion.facing = facingFor(dx, dy, motion.facing);
    motion.walking = true;
    motion.phase += 0.3 * dt;
    if (d > speed) {
      if (!tryMove((dx / d) * speed, (dy / d) * speed)) {
        autoPath = null;
        motion.walking = false;
      }
      return;
    }
    state.pos.x = p.x;
    state.pos.y = p.y;
    autoPath.points.shift();
    if (autoPath.points.length) return;
    const { onArrive, cutscene } = autoPath;
    autoPath = null;
    motion.walking = false;
    save();
    if (onArrive) {
      if (cutscene) setTimeout(onArrive, 300);
      else onArrive();
    }
  }

  function distanceTo(rect) {
    const p = state.pos;
    const dx = Math.max(rect.x - p.x, 0, p.x - (rect.x + rect.w));
    const dy = Math.max(rect.y - p.y, 0, p.y - (rect.y + rect.h));
    return Math.hypot(dx, dy);
  }

  const publicationCartRect = {
    x: PUBLICATION_CART_BOUNDS.left,
    y: PUBLICATION_CART_BOUNDS.top,
    w: PUBLICATION_CART_BOUNDS.right - PUBLICATION_CART_BOUNDS.left,
    h: PUBLICATION_CART_BOUNDS.bottom - PUBLICATION_CART_BOUNDS.top
  };
  const publicationCartNearby = () => state.insideHome && distanceTo(publicationCartRect) <= INTERACT_RANGE;

  function talkAboutPublications() {
    speechBubble.visible = true;
    speechBubble.showSpeaker = false;
    speechBubble.text = 'Would you like to learn more about the Bible?';
    speechBubble.anchor = { x: 565, y: 285 };
    speechBubble.until = performance.now() + 5000;
  }

  function nearestStationId() {
    const id = currentStepId();
    const wanted = [targetStation(), id && STEPS[id].hotspot, id && STEPS[id].alt].filter(Boolean);
    for (const w of wanted) if (stationVisible(w) && distanceTo(STATIONS[w].rect) <= INTERACT_RANGE) return w;
    let best = null;
    let bestDist = Infinity;
    for (const [id, s] of Object.entries(STATIONS)) {
      if (!stationVisible(id)) continue;
      const d = distanceTo(s.rect);
      if (d < bestDist) { best = id; bestDist = d; }
    }
    return bestDist <= INTERACT_RANGE ? best : null;
  }

  const ROAD_TILES = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (GRID[r][c] === '=') ROAD_TILES.push({ c, r });

  const wanderers = WANDERER_DEFS.map((d, i) => ({
    name: d.name, role: d.role, x: d.c * T + T / 2, y: d.r * T + T / 2,
    path: [], waitUntil: 0, facing: 'down', phase: 0, walking: false, tipIndex: i * 3
  }));

  function updateWanderers(now) {
    for (const w of wanderers) {
      if (speechBubble.visible && speechBubble.anchor === w) { w.walking = false; continue; }
      if (now < w.waitUntil) { w.walking = false; continue; }
      if (!w.path.length) {
        // Choose only roads currently walkable in this scene, never the gate's
        // exterior apron while the characters are still inside the Home Page.
        const availableRoads = ROAD_TILES.filter(({ c, r }) => isWalkTile(c, r));
        if (!availableRoads.length) { w.waitUntil = now + 1000; continue; }
        const target = availableRoads[Math.floor(Math.random() * availableRoads.length)];
        const start = { c: Math.floor(w.x / T), r: Math.floor(w.y / T) };
        const tiles = findPathFrom(start, (c, r) => c === target.c && r === target.r);
        if (!tiles || tiles.length < 2) { w.waitUntil = now + 1000; continue; }
        w.path = tiles.slice(1).map(tileCenter);
      }
      const p = w.path[0];
      const dx = p.x - w.x;
      const dy = p.y - w.y;
      const d = Math.hypot(dx, dy);
      w.facing = facingFor(dx, dy, w.facing);
      w.walking = true;
      w.phase += 0.22 * dt;
      const speed = WANDER_SPEED * dt;
      const nextX = d > speed ? w.x + (dx / d) * speed : p.x;
      const nextY = d > speed ? w.y + (dy / d) * speed : p.y;
      if (personOccupiedAt(nextX, nextY, w)) {
        w.walking = false;
        w.path = [];
        w.waitUntil = now + 450;
        continue;
      }
      if (d > speed) {
        w.x = nextX;
        w.y = nextY;
      } else {
        w.x = p.x;
        w.y = p.y;
        w.path.shift();
        if (!w.path.length) w.waitUntil = now + 1500 + Math.random() * 2500;
      }
    }
  }

  function nearestWanderer() {
    let best = null;
    let bestDist = TALK_RANGE;
    for (const w of wanderers) {
      const d = Math.hypot(w.x - state.pos.x, w.y - state.pos.y);
      if (d <= bestDist) { best = w; bestDist = d; }
    }
    return best;
  }

  function talkTo(w) {
    wrongAlert = null;
    autoPath = null;
    w.walking = false;
    w.waitUntil = performance.now() + WANDERER_TIP_PAUSE_MS;
    w.facing = facingFor(state.pos.x - w.x, state.pos.y - w.y, w.facing);
    motion.facing = facingFor(w.x - state.pos.x, w.y - state.pos.y, motion.facing);
    openTip(w);
  }

  const busy = () => (autoPath && autoPath.cutscene) || !!clockAnim || !!resultBanner || !!gateTransition || gateOpeningUntil > performance.now();

  // The joystick knob doubles as the interact button: it turns yellow when something can be used.
  function updateQuickInteractButton() {
    const knob = $('#screen-joystick-knob');
    if (!knob) return;
    const ready = !isModalOpen() && !busy() && (publicationCartNearby() || !!nearestWanderer() || !!nearestStationId());
    knob.classList.toggle('is-ready', ready);
    if (knob.dataset.ready !== String(ready)) {
      knob.dataset.ready = String(ready);
      screenJoystick.setAttribute('aria-label', translate(ready
        ? 'Movement joystick. Tap the center button to interact.'
        : 'Movement joystick'));
    }
  }

  // My Profile: only the section titles are readable; the person's data is blurred on purpose.
  function openProfile() {
    const blurred = text => h('span', { class: 'blurred', 'aria-hidden': 'true' }, text);
    openModal({
      title: 'My Profile', finishLabel: 'Close',
      screens: [{
        render: b => b.append(
          h('h3', {}, 'Skills'),
          h('div', { class: 'chips' }, ['Translation', 'Audio and video', 'Maintenance', 'Hospitality', 'Computers'].map(t => blurred(t))),
          h('h3', {}, 'Contact information'),
          h('div', { class: 'card' },
            h('span', {}, h('b', {}, 'Email'), ': ', blurred('person@example.com')),
            h('span', {}, h('b', {}, 'Phone'), ': ', blurred('+1 555 0100')),
            h('span', {}, h('b', {}, 'Address'), ': ', blurred('100 Main Street, Springfield'))
          )
        )
      }]
    });
  }

  // Donations are open to everyone; recurring donations need a jw.org account.
  function openDonate() {
    const hasAccount = !!state.done.create;
    state.draft.donateType = 'once';
    state.draft.donateAmount = '';
    openModal({
      title: 'Donate', finishLabel: 'Close',
      screens: [{
        render: b => {
          const typeGroup = radioGroup('donateType', [
            { value: 'once', label: 'One-time donation' },
            {
              value: 'recurring', label: 'Recurring donation',
              ...(!hasAccount ? { note: 'requires a jw.org account' } : {})
            }
          ]);
          if (!hasAccount) {
            const rec = typeGroup.querySelector('input[value="recurring"]');
            rec.disabled = true;
            rec.closest('label').classList.add('disabled');
          }
          b.append(
            h('p', {}, 'Choose how you would like to donate.'),
            typeGroup,
            hasAccount ? null : h('p', { class: 'muted' }, 'Create an account to set up recurring donations. One-time donations are always available.'),
            fieldInput('donateAmount', 'Donation amount ($)', { type: 'number', placeholder: '2' })
          );
          const amount = b.querySelector('input[type="number"]');
          amount.min = '1.01'; amount.step = '0.01'; amount.inputMode = 'decimal';
        },
        validate: () => {
          const v = Number(String(state.draft.donateAmount || '').replace(',', '.'));
          return v > 1 ? null : 'Enter an amount greater than 1.';
        }
      }, {
        render: b => b.append(h('p', {}, state.draft.donateType === 'recurring'
          ? 'Thank you! Your recurring donation is set up. This is a training demonstration: nothing is charged.'
          : 'Thank you for your donation! This is a training demonstration: nothing is charged.'))
      }]
    });
  }

  function interact(stationId) {
    if (busy()) return;
    if (!stationId) { toast('Walk along the road to a building, then click the yellow interaction prompt.'); return; }
    if (stationId === 'login') {
      if (state.insideHome) leaveThroughGateWindow();
      else enterThroughGate();
      return;
    }
    if (!stationVisible(stationId)) return;
    if (stationId === 'donate') { openDonate(); return; }
    if (stationId === 'profile') { openProfile(); return; }
    if (stationId === 'info') { openInformation(); return; }
    const id = currentStepId();
    const step = id ? STEPS[id] : null;
    const role = state.activeRole;

    if (stationId === 'phone' && !(step && step.viaPhone && role !== 'helpdesk')) {
      triggerWrongLocation(stationId, 'Are you sure you need to call the Help Desk? Try checking the Information desk first.');
      return;
    }

    if (role === 'publisher' && stationId === 'access') {
      if (!state.done.create) {
        triggerWrongLocation(stationId, 'This place is still locked. Create the account first.');
        return;
      }
      if (!state.done.login) {
        triggerWrongLocation(stationId, 'This place is still locked. Log in first.');
        return;
      }
    }

    if (role === 'overseer' && stationId === 'coreview' && id !== 'coReview') {
      triggerWrongLocation(stationId, 'There are no applications for you to approve right now.');
      return;
    }
    if (role === 'secretary' && (stationId === 'secreview' || stationId === 'accessreq')) {
      if (stationId === 'secreview' && id !== 'review') {
        triggerWrongLocation(stationId, 'There are no applications for you to approve right now.');
        return;
      }
      if (stationId === 'accessreq' && id !== 'accessReview') {
        triggerWrongLocation(stationId, 'There are no access requests to approve right now.');
        return;
      }
    }
    if (role === 'helpdesk' && (stationId === 'helpdesk' || stationId === 'phone' || stationId === 'helpdeskPhone')) {
      const hasTicket = !!step && step.role === 'helpdesk';
      if (!hasTicket) {
        triggerWrongLocation(stationId, 'There are no calls to answer right now.');
        return;
      }
    }

    if (!step) {
      if (stationId === 'board') {
        wrongAlert = null;
        openModal(STEPS.summary);
        return;
      }
      triggerWrongLocation(stationId, 'Training complete! Open the Notice Board for the summary.');
      return;
    }
    const expectedStation = step.viaPhone && role === 'helpdesk' ? 'helpdeskPhone' : step.hotspot;
    if (expectedStation !== stationId && step.alt !== stationId) {
      triggerWrongLocation(stationId, `Wrong place! Go to ${STATIONS[targetStation()].label}.`);
      return;
    }
    if (step.viaPhone && stationId === 'phone' && role !== 'helpdesk') {
      wrongAlert = null;
      SFX.ring();
      openModal(callIntro(step, id));
      return;
    }
    if (step.role !== state.activeRole && !step.viaPhone) {
      triggerWrongLocation(stationId, `Not authorized! Only the ${ROLE_LABEL[step.role]} can enter here.`);
      return;
    }
    wrongAlert = null;
    openModal(step, id);
  }

  const ROLE_HOME = { publisher: 'signup', secretary: 'accessreq', overseer: 'coreview', helpdesk: 'helpdeskPhone' };
  function switchCharacter(role) {
    if (!state.insideHome || role === state.activeRole || isModalOpen() || busy()) return;
    // On mobile Safari, a focused role button can scroll the page away from the game.
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    wrongAlert = null;
    const id = currentStepId();
    const step = id ? STEPS[id] : null;
    const station = role === 'helpdesk'
      ? ROLE_HOME.helpdesk
      : step && step.role === role && !step.viaPhone ? step.hotspot : ROLE_HOME[role];
    applyHandover(role, station);
    if (role === 'helpdesk') state.helpDeskCalled = false;
    markRoleSwitched();
    refresh();
  }

  function pressInteract() {
    if (isModalOpen() || busy()) return;
    if (publicationCartNearby()) { talkAboutPublications(); return; }
    const w = nearestWanderer();
    if (w) { talkTo(w); return; }
    interact(nearestStationId());
  }

  const held = { up: false, down: false, left: false, right: false };
  const KEYMAP = {
    arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down',
    arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right'
  };
  window.addEventListener('keydown', e => {
    if (!$('#language-screen').hidden) return;
    ensureAudio();
    const k = e.key.toLowerCase();
    if (KEYMAP[k]) {
      if (!isModalOpen()) { held[KEYMAP[k]] = true; e.preventDefault(); }
      return;
    }
    if (k === 'escape' && isModalOpen()) { dismissModal(); return; }
    if (['1', '2', '3', '4'].includes(k) && !isModalOpen() && !e.repeat) {
      switchCharacter(MEDAL_ROLES[Number(k) - 1]);
      return;
    }
    if ((k === 'e' || k === 'enter') && !isModalOpen() && !e.repeat) {
      e.preventDefault();
      pressInteract();
    }
  });
  window.addEventListener('keyup', e => {
    const dir = KEYMAP[e.key.toLowerCase()];
    if (dir) held[dir] = false;
  });
  window.addEventListener('blur', () => {
    Object.keys(held).forEach(k => { held[k] = false; });
    resetJoystick();
  });
  window.addEventListener('pointerdown', () => ensureAudio(), { once: true });

  let actionsOpen = false;
  let joystickOpen = true;

  function setActionsOpen(open, scroll = false) {
    if (!state.insideHome && open) return;
    actionsOpen = open;
    $('#actions-btn').setAttribute('aria-expanded', String(open));
    $('#actions-panel').hidden = !open;
    $('#actions-drawer').hidden = !open;
    $('#main-layout').classList.toggle('actions-hidden', !open);
    if (open && scroll) {
      requestAnimationFrame(() => {
        $('#actions-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function setJoystickOpen(open) {
    joystickOpen = open;
    $('#dpad-btn').setAttribute('aria-expanded', String(open));
    $('#screen-joystick').hidden = !open;
    if (!open) resetJoystick();
  }

  const canvas = $('#stage');
  const ctx = canvas.getContext('2d');
  const nativeFillText = ctx.fillText.bind(ctx);
  const nativeStrokeText = ctx.strokeText.bind(ctx);
  ctx.fillText = (text, ...args) => nativeFillText(translate(String(text)), ...args);
  ctx.strokeText = (text, ...args) => nativeStrokeText(translate(String(text)), ...args);
  let dpr = Math.max(1, window.devicePixelRatio || 1);
  let grassPattern = null;
  let roadPattern = null;

  function configureCanvasQuality() {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
  }

  function rebuildTerrainPatterns(scale = dpr) {
    const gCanvas = document.createElement('canvas');
    const gSize = Math.round(120 * scale);
    gCanvas.width = gSize;
    gCanvas.height = gSize;
    const g = gCanvas.getContext('2d');
    g.scale(scale, scale);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';

    g.fillStyle = '#76b84f';
    g.fillRect(0, 0, 120, 120);

    // Tiny, uneven blocks give the lawn a hand-painted pixel-tile texture.
    const grassColors = ['#81c45a', '#6da947', '#8acb61', '#659f40', '#79bb50'];
    for (let i = 0; i < 140; i++) {
      const gx = (i * 37) % 117;
      const gy = (i * 53) % 117;
      g.fillStyle = grassColors[i % grassColors.length];
      g.globalAlpha = i % 4 === 0 ? 0.28 : 0.14;
      g.fillRect(gx, gy, 2 + (i % 3), 2 + ((i * 7) % 3));
    }
    g.globalAlpha = 1;

    const patches = [
      [22, 24, 30, 'rgba(255, 252, 215, 0.10)'],
      [78, 36, 36, 'rgba(28, 68, 18, 0.11)'],
      [48, 88, 32, 'rgba(255, 252, 215, 0.08)'],
      [96, 94, 28, 'rgba(28, 68, 18, 0.09)']
    ];
    for (const [px, py, rad, col] of patches) {
      const rg = g.createRadialGradient(px, py, 2, px, py, rad);
      rg.addColorStop(0, col);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg;
      g.beginPath();
      g.arc(px, py, rad, 0, Math.PI * 2);
      g.fill();
    }

    for (let i = 0; i < 38; i++) {
      const gx = ((i * 37) % 116) + 2;
      const gy = ((i * 53) % 116) + 2;
      g.strokeStyle = i % 2 === 0 ? 'rgba(64, 112, 36, 0.65)' : 'rgba(174, 226, 126, 0.55)';
      g.lineWidth = 1.1;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(gx, gy); g.lineTo(gx - 2.5, gy - 5.2);
      g.moveTo(gx, gy); g.lineTo(gx + 0.4, gy - 6.2);
      g.moveTo(gx, gy); g.lineTo(gx + 2.8, gy - 4.8);
      g.stroke();
    }

    const rCanvas = document.createElement('canvas');
    const rSize = Math.round(96 * scale);
    rCanvas.width = rSize;
    rCanvas.height = rSize;
    const rg = rCanvas.getContext('2d');
    rg.scale(scale, scale);
    rg.imageSmoothingEnabled = true;
    rg.imageSmoothingQuality = 'high';

    const rGrad = rg.createLinearGradient(0, 0, 96, 96);
    rGrad.addColorStop(0, '#e3d3ae');
    rGrad.addColorStop(1, '#d3c096');
    rg.fillStyle = rGrad;
    rg.fillRect(0, 0, 96, 96);

    // Staggered, slightly irregular cobbles keep the paths from reading as flat bands.
    for (let row = 0; row < 6; row++) {
      const y = row * 16;
      const offset = row % 2 ? -12 : 0;
      for (let col = -1; col < 6; col++) {
        const x = col * 24 + offset;
        const stone = ['#dfcfaa', '#d7c49a', '#e5d6b7', '#d1bd91'][(row * 5 + col * 3 + 16) % 4];
        rg.fillStyle = stone;
        rg.fillRect(x + 2, y + 2, 20, 12);
        rg.fillStyle = 'rgba(255, 249, 229, 0.30)';
        rg.fillRect(x + 3, y + 3, 18, 2);
        rg.fillStyle = 'rgba(107, 81, 48, 0.15)';
        rg.fillRect(x + 3, y + 12, 18, 2);
        rg.strokeStyle = 'rgba(116, 91, 58, 0.22)';
        rg.lineWidth = 1;
        rg.beginPath();
        rg.moveTo(x + 1, y + 1);
        rg.lineTo(x + 22, y + 1);
        rg.moveTo(x + 1, y + 1);
        rg.lineTo(x + 1, y + 14);
        rg.stroke();
        rg.strokeStyle = 'rgba(255, 250, 236, 0.34)';
        rg.beginPath();
        rg.moveTo(x + 2, y + 2);
        rg.lineTo(x + 21, y + 2);
        rg.stroke();
      }
    }
    for (let i = 0; i < 90; i++) {
      const px = ((i * 29) % 94) + 1;
      const py = ((i * 47) % 94) + 1;
      rg.fillStyle = i % 3 === 0 ? 'rgba(110, 86, 52, 0.15)' : 'rgba(255, 250, 236, 0.20)';
      rg.beginPath();
      rg.arc(px, py, i % 4 === 0 ? 1.4 : 0.9, 0, Math.PI * 2);
      rg.fill();
    }

    grassPattern = ctx.createPattern(gCanvas, 'repeat');
    roadPattern = ctx.createPattern(rCanvas, 'repeat');
    if (grassPattern && grassPattern.setTransform) {
      grassPattern.setTransform(new DOMMatrix().scale(1 / scale));
    }
    if (roadPattern && roadPattern.setTransform) {
      roadPattern.setTransform(new DOMMatrix().scale(1 / scale));
    }
  }

  function applyPortraitLayout(savePref = false) {
    const nextDpr = Math.max(1, window.devicePixelRatio || 1);
    const dprChanged = nextDpr !== dpr || !grassPattern || !roadPattern;
    dpr = nextDpr;
    const sz = getViewportSize();
    VW = sz.vw;
    VH = sz.vh;
    CANVAS_H = HUD_H + VH;
    document.body.classList.toggle('portrait-mode', portraitMode);
    const pBtn = $('#portrait-btn');
    pBtn.setAttribute('aria-pressed', String(portraitMode));
    canvas.width = Math.round(VW * dpr);
    canvas.height = Math.round(CANVAS_H * dpr);
    document.documentElement.style.setProperty('--ar-w', String(VW));
    document.documentElement.style.setProperty('--ar-h', String(CANVAS_H));
    configureCanvasQuality();
    if (dprChanged) rebuildTerrainPatterns(dpr);
    if (savePref) {
      try { localStorage.setItem(PORTRAIT_KEY, portraitMode ? 'on' : 'off'); } catch (e) {}
    }
    updateCamera(true);
  }

  window.addEventListener('resize', () => {
    const nextDpr = Math.max(1, window.devicePixelRatio || 1);
    if (nextDpr !== dpr) applyPortraitLayout(false);
  });

  $('#actions-btn').addEventListener('click', () => {
    const nextOpen = !actionsOpen;
    setActionsOpen(nextOpen, nextOpen);
  });
  $('#dpad-btn').addEventListener('click', () => setJoystickOpen(!joystickOpen));
  $('#portrait-btn').addEventListener('click', () => {
    portraitMode = !portraitMode;
    applyPortraitLayout(true);
  });

  const cam = { x: 0, y: 0 };
  function updateCamera(snap) {
    const tx = clamp(state.pos.x - VW / 2, 0, Math.max(0, W - VW));
    const ty = clamp(state.pos.y - VH / 2, 0, Math.max(0, H - VH));
    if (snap) { cam.x = tx; cam.y = ty; return; }
    const k = 1 - Math.pow(0.88, dt);
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
  }

  function getBubbleIconRect() {
    const isNarrow = VW < 480;
    const size = isNarrow ? 42 : 54;
    const x = isNarrow ? 8 : 14;
    const y = TOP_BAR_H + 10;
    return { x, y, size };
  }

  function getBubbleRect() {
    if (!speechBubble.visible || !speechBubble.text || !speechBubble.anchor) return null;
    const isNarrow = VW < 480;
    const anchored = !!speechBubble.anchor;
    const icon = anchored ? null : getBubbleIconRect();
    const padX = anchored ? 12 : (isNarrow ? 10 : 14);
    const boxX = anchored ? 0 : icon.x + icon.size + (isNarrow ? 8 : 12);
    const boxW = anchored
      ? Math.min(VW - 20, isNarrow ? 340 : 420)
      : Math.min(VW - boxX - (isNarrow ? 10 : 20), 520);
    const showSpeaker = speechBubble.showSpeaker !== false;
    const titleH = showSpeaker ? (isNarrow ? 18 : 22) : 0;
    const lineH = anchored ? (isNarrow ? 16 : 19) : (isNarrow ? 17 : 21);
    const fontSize = anchored ? (isNarrow ? 12 : 14) : (isNarrow ? 13 : 16);
    ctx.save();
    ctx.font = `${fontSize}px system-ui, sans-serif`;
    const lines = wrapLines(translate(speechBubble.text), anchored ? boxW - padX * 2 : boxW - padX * 2);
    ctx.restore();
    const boxH = anchored
      ? titleH + lines.length * lineH + 16
      : Math.max(icon.size, titleH + lines.length * lineH + (isNarrow ? 16 : 20));
    if (anchored) {
      const anchorX = speechBubble.anchor.x - cam.x;
      const anchorY = HUD_H + speechBubble.anchor.y - cam.y - 28;
      const x = clamp(anchorX - boxW / 2, 10, VW - boxW - 10);
      const aboveY = anchorY - boxH - 24;
      const y = aboveY >= HUD_H + 6
        ? aboveY
        : clamp(anchorY + 22, HUD_H + 6, HUD_H + VH - boxH - 6);
      return {
        x, y, w: boxW, h: boxH, lines, lineH, fontSize, isNarrow,
        padX, anchored: true, anchorX: clamp(anchorX, x + 12, x + boxW - 12),
        tailOnBottom: y < anchorY, showSpeaker
      };
    }
    const boxY = TOP_BAR_H + 10;
    return {
      x: boxX, y: boxY, w: boxW, h: boxH,
      iconX: icon.x, iconY: icon.y, iconSize: icon.size,
      lines, lineH, fontSize, isNarrow, padX, anchored: false
    };
  }

  function handleTapAt(sx, sy) {
    const bRect = getBubbleRect();
    if (bRect && sx >= bRect.x && sx <= bRect.x + bRect.w && sy >= bRect.y && sy <= bRect.y + bRect.h) {
      speechBubble.visible = false;
      speechBubble.anchor = null;
      return;
    }

    if (sy < HUD_H || sy > HUD_H + VH) return;
    const x = sx + cam.x;
    const y = sy - HUD_H + cam.y;

    if (state.insideHome && x >= PUBLICATION_CART_BOUNDS.left && x <= PUBLICATION_CART_BOUNDS.right &&
        y >= PUBLICATION_CART_BOUNDS.top && y <= PUBLICATION_CART_BOUNDS.bottom) {
      if (publicationCartNearby()) { talkAboutPublications(); return; }
      const path = findPath((c, r) => {
        const center = tileCenter({ c, r });
        const dx = Math.max(publicationCartRect.x - center.x, 0, center.x - (publicationCartRect.x + publicationCartRect.w));
        const dy = Math.max(publicationCartRect.y - center.y, 0, center.y - (publicationCartRect.y + publicationCartRect.h));
        return Math.hypot(dx, dy) <= INTERACT_RANGE;
      });
      if (path) startAutoWalk(path, talkAboutPublications);
      return;
    }

    const person = wanderers.find(w => Math.hypot(w.x - x, w.y - 30 - y) < 26);
    if (person) {
      talkTo(person);
      return;
    }

    // The Help Desk computer sits at the edge of the Bethel building footprint.
    // Give its hotspot priority when the two station rectangles overlap.
    const stationHitOrder = ['helpdeskPhone', ...Object.keys(STATIONS).filter(k => k !== 'helpdeskPhone')];
    const id = stationHitOrder.find(k => {
      if (!stationVisible(k)) return false;
      const s = STATIONS[k].rect;
      return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
    });
    if (id) {
      if (distanceTo(STATIONS[id].rect) <= INTERACT_RANGE) { interact(id); return; }
      const path = findPath((c, rr) => besideStation(c, rr, id));
      if (!path) { toast('There is no road to that place from here.'); return; }
      startAutoWalk(path, null);
      return;
    }
    const c = Math.floor(x / T);
    const rr = Math.floor(y / T);
    if (!isWalkTile(c, rr)) return;
    const path = findPath((pc, pr) => pc === c && pr === rr);
    if (path) startAutoWalk(path, null);
  }

  canvas.addEventListener('pointerdown', e => {
    if (isModalOpen() || busy()) return;
    const r = canvas.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (VW / r.width);
    const sy = (e.clientY - r.top) * (CANVAS_H / r.height);
    if (sy < HUD_H) {
      const hb = hintButtonRect;
      if (hb && sx >= hb.x - 4 && sx <= hb.x + hb.size + 4 && sy >= hb.y - 4 && sy <= hb.y + hb.size + 4) {
        const stepId = currentStepId();
        if (stepId) openInfo('Hint', STEPS[stepId].hint);
        return;
      }
      if (sy >= TOP_BAR_H) handleTapAt(sx, sy);
      return;
    }
    if (sy > HUD_H + VH) return;

    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    joystick.active = true;
    joystick.engaged = false;
    joystick.pointerId = e.pointerId;
    joystick.originX = sx;
    joystick.originY = sy;
    joystick.knobX = sx;
    joystick.knobY = sy;
    joystick.dx = 0;
    joystick.dy = 0;
  });

  canvas.addEventListener('pointermove', e => {
    if (!joystick.active || e.pointerId !== joystick.pointerId) return;
    const r = canvas.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (VW / r.width);
    const sy = (e.clientY - r.top) * (CANVAS_H / r.height);
    const vx = sx - joystick.originX;
    const vy = sy - joystick.originY;
    const dist = Math.hypot(vx, vy);

    if (!joystick.engaged && dist >= joystick.deadzone) {
      joystick.engaged = true;
      autoPath = null;
    }

    if (joystick.engaged) {
      const clampedDist = Math.min(dist, joystick.maxRadius);
      const ang = Math.atan2(vy, vx);
      joystick.knobX = joystick.originX + Math.cos(ang) * clampedDist;
      joystick.knobY = joystick.originY + Math.sin(ang) * clampedDist;
      joystick.dx = (Math.cos(ang) * clampedDist) / joystick.maxRadius;
      joystick.dy = (Math.sin(ang) * clampedDist) / joystick.maxRadius;
    }
  });

  function finishJoystickPointer(e) {
    if (!joystick.active || e.pointerId !== joystick.pointerId) return;
    const wasEngaged = joystick.engaged;
    const tapX = joystick.originX;
    const tapY = joystick.originY;
    resetJoystick();
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    if (!wasEngaged && !isModalOpen() && !busy()) {
      handleTapAt(tapX, tapY);
    }
  }

  canvas.addEventListener('pointerup', finishJoystickPointer);
  canvas.addEventListener('pointercancel', finishJoystickPointer);

  const screenJoystick = $('#screen-joystick');
  const screenJoystickKnob = $('#screen-joystick-knob');
  let screenJoystickDownAt = 0;
  screenJoystick.addEventListener('pointerdown', e => {
    if (!joystickOpen || isModalOpen() || busy()) return;
    e.preventDefault();
    screenJoystick.setPointerCapture(e.pointerId);
    joystick.active = true;
    joystick.engaged = false;
    joystick.pointerId = e.pointerId;
    joystick.dx = 0;
    joystick.dy = 0;
    screenJoystickDownAt = performance.now();
  });
  screenJoystick.addEventListener('pointermove', e => {
    if (!joystick.active || e.pointerId !== joystick.pointerId) return;
    const rect = screenJoystick.getBoundingClientRect();
    const radius = rect.width * 0.3;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const distance = Math.hypot(dx, dy);
    if (distance < 6) {
      joystick.engaged = false;
      joystick.dx = 0;
      joystick.dy = 0;
      screenJoystickKnob.style.transform = 'translate(-50%, -50%)';
      return;
    }
    joystick.engaged = true;
    autoPath = null;
    const clampedDistance = Math.min(distance, radius);
    const knobX = (dx / distance) * clampedDistance;
    const knobY = (dy / distance) * clampedDistance;
    joystick.dx = knobX / radius;
    joystick.dy = knobY / radius;
    screenJoystickKnob.style.transform = `translate(calc(-50% + ${knobX}px), calc(-50% + ${knobY}px))`;
  });
  const finishScreenJoystick = e => {
    if (!joystick.active || e.pointerId !== joystick.pointerId) return;
    // A short tap without dragging presses the center button (interact).
    const wasTap = e.type === 'pointerup' && !joystick.engaged && performance.now() - screenJoystickDownAt < 400;
    resetJoystick();
    try { screenJoystick.releasePointerCapture(e.pointerId); } catch (err) {}
    if (wasTap) pressInteract();
  };
  screenJoystick.addEventListener('pointerup', finishScreenJoystick);
  screenJoystick.addEventListener('pointercancel', finishScreenJoystick);

  $('#hint-btn').addEventListener('click', () => {
    const id = currentStepId();
    if (id) openInfo('Hint', STEPS[id].hint);
  });
  $('#sound-btn').addEventListener('click', () => {
    soundOn = !soundOn;
    try { localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off'); } catch (e) {}
    updateSoundButton();
    if (soundOn) SFX.coin();
  });
  function startTrainingOver(askFirst = true, chooseLanguageAgain = false) {
    if (askFirst && !confirm(translate('Reset all training progress?'))) return;
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    if (chooseLanguageAgain) {
      try {
        localStorage.removeItem(LANGUAGE_KEY);
        localStorage.removeItem(CHARACTER_KEY);
      } catch (e) {}
      language = 'en';
      selectedCharacter = 'pedrinho';
      window.JWHubI18n.setLanguage(language);
      window.JWHubI18n.setCharacter(selectedCharacter);
      document.documentElement.lang = language;
    }
    state = defaultState();
    missionText = '';
    autoPath = null;
    focus = null;
    wrongAlert = null;
    clockAnim = null;
    resultBanner = null;
    resetJoystick();
    Object.keys(held).forEach(k => { held[k] = false; });
    floaters.length = 0;
    closeModal();
    setActionsOpen(false, false);
    updateCamera(true);
    speechBubble.visible = true;
    speechBubble.anchor = null;
    syncSceneControls();
    refresh();
    if (chooseLanguageAgain) {
      setIntroCopy();
      $('#language-step').hidden = false;
      $('#character-step').hidden = true;
      $('#language-screen').setAttribute('aria-labelledby', 'language-title');
      $('#language-screen').hidden = false;
    }
  }

  function createDemoAccountAutomatically() {
    if (state.insideHome || state.done.create) return;
    closeModal();
    const password = 'DemoPassphrase2026!';
    const demoFirstName = selectedCharacter === 'sofia'
      ? (language === 'pt-BR' ? 'Sofia' : 'Sophia')
      : 'Caleb';
    const demoUsername = selectedCharacter === 'sofia' ? 'sophia.test' : 'caleb.test';
    state.draft.identifier = 'email';
    state.draft.email = selectedCharacter === 'sofia' ? 'sophia.test@example.com' : 'caleb.test@example.com';
    state.draft.username = demoUsername;
    state.draft.password = password;
    state.draft.firstName = demoFirstName;
    state.draft.lastName = 'Test';
    state.draft.code = DEMO_CODE;
    state.draft.passkeySetup = 'yes';
    state.account = {
      identifier: 'email', username: demoUsername, password,
      firstName: demoFirstName, lastName: 'Test', hasPasskey: true
    };
    state.done.create = true;
    state.attempts = 0;
    state.locked = false;
    if (!state.items.includes('code')) state.items.push('code');
    try { sessionStorage.setItem(SESSION_PASSWORD_KEY, password); } catch (e) {}
    save();
    refresh();
    toast('Demo account ready with a passkey. Walk to the gate to continue.');
  }

  $('#reset-btn').addEventListener('click', () => startTrainingOver(true, true));

  let dt = 1;
  let stepSoundTimer = 0;
  function update() {
    if (!$('#language-screen').hidden) {
      motion.walking = false;
      resetJoystick();
      return;
    }
    const now = performance.now();
    if (speechBubble.anchor && now >= speechBubble.until) {
      speechBubble.visible = false;
      speechBubble.anchor = null;
    }
    if (wrongAlert && now > wrongAlert.until) wrongAlert = null;
    if (gateTransition) {
      updateGateTransition(now);
      resetJoystick();
      return;
    }
    if (isModalOpen() || clockAnim || resultBanner || gateOpeningUntil > now) {
      motion.walking = false;
      resetJoystick();
      return;
    }
    if (state.insideHome) updateWanderers(now);
    movePlayer();
    if (motion.walking) {
      stepSoundTimer += dt;
      if (stepSoundTimer >= 16) { stepSoundTimer = 0; SFX.step(); }
    }
  }

  function movePlayer() {
    let dx = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    let dy = (held.down ? 1 : 0) - (held.up ? 1 : 0);

    if (joystick.engaged && (Math.abs(joystick.dx) > 0.05 || Math.abs(joystick.dy) > 0.05)) {
      dx = joystick.dx;
      dy = joystick.dy;
      autoPath = null;
    }

    if (autoPath) {
      if ((dx || dy) && !autoPath.cutscene) autoPath = null;
      else { stepAutoWalk(); return; }
    }
    if (!dx && !dy) { motion.walking = false; return; }
    const mag = Math.hypot(dx, dy);
    const speedFactor = Math.min(1, mag);
    const ux = dx / mag;
    const uy = dy / mag;
    const movedX = tryMove(ux * SPEED * speedFactor * dt, 0);
    const movedY = tryMove(0, uy * SPEED * speedFactor * dt);
    motion.facing = facingFor(dx, dy, motion.facing);
    motion.walking = movedX || movedY;
    if (motion.walking) {
      motion.phase += 0.3 * dt;
      wrongAlert = null;
    }
  }

  // ============================================================
  // 11. DRAWING (REALISTIC TERRAIN, BUILDINGS & OBJECTS)
  // ============================================================
  const tileRand = (r, c) => (((r * 73856093) ^ (c * 19349663)) >>> 0) % 1000 / 1000;

  function drawRegistrationPlaque(b, label) {
    const x = REGISTRATION_PLAQUE.x + REGISTRATION_PLAQUE.w / 2;
    const y = REGISTRATION_PLAQUE.y + REGISTRATION_PLAQUE.h / 2;
    const w = REGISTRATION_PLAQUE.w;
    const h = REGISTRATION_PLAQUE.h;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.035);

    // Low, broad ground sign with a dark rim and a light face for readability.
    ctx.fillStyle = 'rgba(24, 29, 24, .3)';
    ctx.beginPath(); ctx.ellipse(2, h / 2 + 5, w * .49, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#59402c';
    roundRect(-w / 2, -h / 2, w, h, 4); ctx.fill();
    ctx.fillStyle = '#f5e9cc';
    roundRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1;
    roundRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 3); ctx.stroke();

    const translated = translate(label).trim().split(/\s+/);
    const firstLine = translated.slice(0, -1).join(' ');
    const secondLine = translated[translated.length - 1] || '';
    let fontSize = 10;
    ctx.fillStyle = '#4c3828';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${fontSize}px system-ui, sans-serif`;
    while (fontSize > 7 && ctx.measureText(firstLine).width > w - 14) {
      fontSize -= 0.5;
      ctx.font = `800 ${fontSize}px system-ui, sans-serif`;
    }
    ctx.fillText(firstLine, 0, -5, w - 14);
    ctx.font = `800 ${Math.max(8, fontSize)}px system-ui, sans-serif`;
    ctx.fillText(secondLine, 0, 7, w - 14);
    ctx.restore();
  }

  function drawLoginMarquee(b) {
    const cx = b.x + b.w / 2;
    const width = b.w + 20;
    const top = b.y - 47;
    ctx.save();

    // Short metal brackets attach the lightbox to the gate frame.
    ctx.strokeStyle = '#6c6048';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 29, top + 21); ctx.lineTo(cx - 29, b.y - 4);
    ctx.moveTo(cx + 29, top + 21); ctx.lineTo(cx + 29, b.y - 4);
    ctx.stroke();

    ctx.shadowColor = 'rgba(73, 255, 222, .85)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#142b30';
    roundRect(cx - width / 2, top, width, 21, 4); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#c6dfc9'; ctx.lineWidth = 1.8;
    roundRect(cx - width / 2, top, width, 21, 4); ctx.stroke();

    ctx.fillStyle = '#9affed';
    ctx.font = '900 13px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = '#4fffe1'; ctx.shadowBlur = 10;
    ctx.fillText('LOG IN', cx, top + 11, width - 10);
    ctx.restore();
  }

  function drawEntranceGate(b, now) {
    const opening = gateOpeningAmount(now);
    ctx.fillStyle = 'rgba(25, 32, 29, .34)';
    ctx.beginPath(); ctx.ellipse(b.x + b.w / 2, b.y + b.h + 7, b.w * .65, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6f5134';
    roundRect(b.x - 5, b.y - 5, b.w + 10, b.h + 10, 8); ctx.fill();
    ctx.fillStyle = '#d5bd83';
    roundRect(b.x + 4, b.y + 1, b.w - 8, b.h - 2, 6); ctx.fill();
    ctx.fillStyle = '#344b3b';
    ctx.fillRect(b.x + 13, b.y + 11, b.w - 26, b.h - 11);
    const leafWidth = (b.w - 28) / 2;
    ctx.fillStyle = '#805f3d';
    ctx.save(); ctx.translate(b.x + b.w / 2 - 2, b.y + b.h - 1); ctx.rotate(-opening * .8);
    ctx.fillRect(-leafWidth, -b.h + 12, leafWidth, b.h - 12); ctx.restore();
    ctx.save(); ctx.translate(b.x + b.w / 2 + 2, b.y + b.h - 1); ctx.rotate(opening * .8);
    ctx.fillRect(0, -b.h + 12, leafWidth, b.h - 12); ctx.restore();
    if (opening > 0) {
      const glow = ctx.createRadialGradient(b.x + b.w / 2, b.y + b.h / 2, 2, b.x + b.w / 2, b.y + b.h / 2, b.w * (0.55 + opening));
      glow.addColorStop(0, `rgba(255,244,194,${0.7 * (1 - opening * .35)})`);
      glow.addColorStop(1, 'rgba(255,220,130,0)');
      ctx.fillStyle = glow; ctx.fillRect(b.x - b.w, b.y - b.h, b.w * 3, b.h * 3);
    }
    ctx.textAlign = 'left';
  }

  function drawHomePlazaDetails() {
    // Matching stone benches and warm lanterns make the broad paved square feel intentional.
    for (const b of HOME_PLAZA_BLOCKERS.slice(0, 4)) {
      ctx.fillStyle = 'rgba(25, 30, 27, .2)';
      ctx.beginPath(); ctx.ellipse(b.x + b.w / 2, b.y + b.h + 5, b.w * .7, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#493b2d';
      ctx.fillRect(b.x + 5, b.y + b.h - 1, 4, 9);
      ctx.fillRect(b.x + b.w - 9, b.y + b.h - 1, 4, 9);
      ctx.fillStyle = '#815c3c';
      roundRect(b.x, b.y + 3, b.w, 8, 3); ctx.fill();
      ctx.fillStyle = '#c59a64';
      for (let i = 0; i < 4; i++) ctx.fillRect(b.x + 4 + i * (b.w - 10) / 4, b.y + 4, 2, 6);
    }
    for (const b of HOME_PLAZA_BLOCKERS.slice(4)) {
      const x = b.x + b.w / 2, y = b.y + b.h / 2;
      ctx.fillStyle = 'rgba(255, 220, 125, .16)';
      ctx.beginPath(); ctx.arc(x, y - 8, 21, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4e5149'; ctx.fillRect(x - 2, y - 8, 4, 31);
      ctx.fillStyle = '#d7d2bd';
      ctx.beginPath(); ctx.arc(x, y - 10, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd978';
      ctx.beginPath(); ctx.arc(x, y - 10, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#62645a';
      ctx.beginPath(); ctx.ellipse(x, y + 23, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function shadeHex(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const r = clamp((num >> 16) + amt, 0, 255);
    const g = clamp(((num >> 8) & 0x00ff) + amt, 0, 255);
    const b = clamp((num & 0x0000ff) + amt, 0, 255);
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  function roundRect(x, y, w, hh, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + hh, r);
    ctx.arcTo(x + w, y + hh, x, y + hh, r);
    ctx.arcTo(x, y + hh, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function clip(text, max) {
    return text.length > max ? text.slice(0, max - 1) + '…' : text;
  }

  function highlight(b, hot) {
    ctx.save();
    ctx.strokeStyle = hot;
    ctx.lineWidth = 3 + 2 * Math.sin(performance.now() / 200);
    roundRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 8);
    ctx.stroke();
    drawQuestMarker(b.x + b.w / 2, b.y);
    ctx.restore();
  }

  function drawWrongMarker(cx, top) {
    const yy = top - 16 + Math.sin(performance.now() / 160) * 3;
    ctx.save();
    ctx.fillStyle = '#d93025';
    ctx.beginPath();
    ctx.arc(cx, yy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 4.5, yy - 4.5);
    ctx.lineTo(cx + 4.5, yy + 4.5);
    ctx.moveTo(cx + 4.5, yy - 4.5);
    ctx.lineTo(cx - 4.5, yy + 4.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawTreeCluster(x, y, rSeed) {
    const hash = Math.floor(rSeed * 1000003);
    const kind = hash % 6;
    // Trees sit within their own ground patches, leaving visible breathing room
    // between canopies and keeping paths and smaller plants easy to read.
    const scale = 0.64 + ((Math.floor(hash / 7) % 5) * 0.035);
    const palettes = [
      ['#173b22', '#28572b', '#3d7838', '#65a348', '#a4c96a'],
      ['#203d25', '#345b31', '#527c3e', '#83a94e', '#b9c96c'],
      ['#164b36', '#246b48', '#388b59', '#65b978', '#a0d28b'],
      ['#173d32', '#205d45', '#347b53', '#55a16a', '#8bc27d'],
      ['#3b3820', '#59612d', '#7c873c', '#a4ad53', '#d0c76b'],
      ['#1e4932', '#34714a', '#4b9360', '#70b47a', '#a4d098']
    ][kind];
    const [outline, dark, mid, light, shine] = palettes;
    const cx = Math.round(x + T / 2);
    const cy = Math.round(y + T / 2);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Soft, irregular shadow keeps the tree grounded without a square base.
    ctx.fillStyle = 'rgba(13, 25, 12, 0.28)';
    ctx.beginPath();
    ctx.ellipse(1, 13, 19, 6, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Trunk and branching limbs peek through the foliage.
    ctx.fillStyle = '#49331f';
    ctx.beginPath();
    ctx.moveTo(-4, 13); ctx.lineTo(-3, -5); ctx.lineTo(-8, -12);
    ctx.lineTo(-5, -14); ctx.lineTo(0, -7); ctx.lineTo(5, -15);
    ctx.lineTo(8, -13); ctx.lineTo(3, -4); ctx.lineTo(5, 13);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6036'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-2, 8); ctx.lineTo(-2, -5); ctx.lineTo(-6, -10);
    ctx.moveTo(2, 5); ctx.lineTo(2, -5); ctx.lineTo(6, -11); ctx.stroke();

    if (kind === 3) {
      // A layered evergreen: pointed silhouette, but with soft branch edges.
      for (const [yy, rx, ry] of [[-20,5,10],[-12,10,12],[-3,15,12],[6,19,10]]) {
        ctx.fillStyle = outline;
        ctx.beginPath(); ctx.ellipse(0, yy+2, rx+2, ry+1, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.ellipse(-1, yy, rx, ry, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = mid;
        ctx.beginPath(); ctx.ellipse(-3, yy-2, Math.max(2,rx-4), Math.max(3,ry-5), -0.12, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = light;
        ctx.beginPath(); ctx.ellipse(-4, yy-4, Math.max(2,rx-7), 3, -0.2, 0, Math.PI*2); ctx.fill();
      }
    } else {
      // Broadleaf trees use overlapping round crowns with deliberately uneven edges.
      const lobes = [
        [-13,-7,12,12],[-6,-16,13,12],[7,-15,13,12],[16,-6,12,12],
        [12,6,13,11],[-2,8,15,12],[-15,5,12,11],[0,-3,17,15]
      ];
      const shape = kind === 1
        ? lobes.map(([lx,ly,w,h],i)=>[lx*0.88,ly*0.9,w*0.92,h*0.9])
        : kind === 4
          ? lobes.map(([lx,ly,w,h],i)=>[lx*1.12,ly*0.86,w*1.08,h*0.92])
          : kind === 5
            ? lobes.map(([lx,ly,w,h])=>[lx*0.82,ly*1.03,w*0.88,h*1.03])
            : lobes;
      for (let i=0;i<shape.length;i++) {
        const [lx,ly,rx,ry] = shape[i];
        ctx.fillStyle = outline;
        ctx.beginPath(); ctx.ellipse(lx,ly+1,rx+2,ry+2,((i%3)-1)*0.12,0,Math.PI*2); ctx.fill();
      }
      for (let i=0;i<shape.length;i++) {
        const [lx,ly,rx,ry] = shape[i];
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.ellipse(lx,ly,rx,ry,((i%3)-1)*0.12,0,Math.PI*2); ctx.fill();
      }
      // Lit upper-left leaf masses create the rich, painted RPG canopy.
      for (const [lx,ly,rx,ry] of [[-10,-15,10,6],[4,-17,9,6],[15,-7,6,7],[-17,-4,6,7],[-6,1,9,6],[8,4,9,5]]) {
        ctx.fillStyle = mid;
        ctx.beginPath(); ctx.ellipse(lx,ly,rx,ry,-0.25,0,Math.PI*2); ctx.fill();
      }
      ctx.fillStyle = light;
      ctx.beginPath(); ctx.ellipse(-8,-18,7,4,-0.3,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5,-19,5,3,-0.2,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-17,-7,4,5,-0.3,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = shine;
      ctx.beginPath(); ctx.ellipse(-9,-19,3,2,-0.2,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4,-20,2.5,1.8,0,0,Math.PI*2); ctx.fill();

      // Small square leaf highlights add a pixel-art finish to the canopies.
      for (let i = 0; i < 14; i++) {
        const px = ((hash * (i + 3) + i * 17) % 27) - 13;
        const py = ((hash * (i + 5) + i * 11) % 23) - 20;
        ctx.fillStyle = i % 5 === 0 ? dark : (i % 3 === 0 ? shine : light);
        ctx.globalAlpha = i % 4 === 0 ? 0.55 : 0.82;
        ctx.fillRect(px, py, i % 3 === 0 ? 3 : 2, 2);
      }
      ctx.globalAlpha = 1;

      // Small clusters distinguish flowering and golden-leaf varieties.
      if (kind === 2) {
        for (const [fx,fy] of [[-15,-10],[9,-14],[16,2],[-4,6]]) {
          ctx.fillStyle = '#f4e7d0'; ctx.beginPath(); ctx.arc(fx,fy,2.1,0,Math.PI*2); ctx.fill();
          ctx.fillStyle = '#e8c75b'; ctx.fillRect(fx-1,fy-1,2,2);
        }
      }
      if (kind === 4) {
        ctx.fillStyle = '#d9c96d';
        ctx.beginPath(); ctx.ellipse(-7,-17,8,4,-0.3,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = '#b6b94e';
        ctx.beginPath(); ctx.ellipse(11,-5,7,5,0.2,0,Math.PI*2); ctx.fill();
      }
    }

    // A few dark leaf notches and bright leaf tips keep silhouettes organic.
    ctx.fillStyle = 'rgba(8, 28, 15, 0.28)';
    ctx.beginPath(); ctx.ellipse(13,3,5,3,0.4,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(210, 235, 145, 0.38)';
    ctx.beginPath(); ctx.ellipse(-14,-12,3,1.5,-0.4,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  function drawShrubCluster(x, y, rSeed) {
    const type = Math.floor(rSeed * 1000) % 3;
    const cx = x + T / 2;
    const cy = y + T / 2 + 2;
    const palettes = [
      ['#285b30', '#3f8037', '#65a64a', '#a5ca63'],
      ['#24563c', '#34784d', '#55a26a', '#a0cf81'],
      ['#405526', '#627832', '#879b40', '#c5c765']
    ][type];
    const shape = type === 1
      ? [[-8, 1, 6], [0, -2, 7], [8, 1, 6]]
      : [[-7, 1, 7], [0, -3, 7], [7, 1, 7], [0, 4, 6]];

    ctx.fillStyle = 'rgba(19, 48, 21, 0.30)';
    ctx.beginPath(); ctx.ellipse(cx + 2, cy + 6, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
    shape.forEach(([ox, oy, rad], i) => {
      ctx.fillStyle = palettes[i % 3];
      ctx.beginPath(); ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = palettes[3];
      ctx.fillRect(cx + ox - 2, cy + oy - rad + 2, 3, 2);
    });

    if (type === 1) {
      for (const [ox, oy, petal] of [[-7, -2, '#f3d868'], [4, -6, '#fff4dc'], [9, 3, '#e5b7df']]) {
        ctx.fillStyle = petal;
        ctx.fillRect(cx + ox, cy + oy, 2, 2);
        ctx.fillStyle = '#d99c36';
        ctx.fillRect(cx + ox, cy + oy + 2, 1, 1);
      }
    }
  }

  function drawPublicationCart(x, y) {
    ctx.save();
    // A slim, upright literature cart with two clearly separated book levels.
    ctx.fillStyle = 'rgba(25, 31, 22, 0.24)';
    ctx.beginPath(); ctx.ellipse(x + 1, y + 30, 22, 6, 0, 0, Math.PI * 2); ctx.fill();

    // Wheels, upright supports and the rear handle.
    ctx.strokeStyle = '#454b50';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x - 13, y + 24, 4.5, 0, Math.PI * 2);
    ctx.arc(x + 13, y + 24, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#747b80';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 49); ctx.lineTo(x - 16, y + 22);
    ctx.moveTo(x + 16, y - 49); ctx.lineTo(x + 16, y + 22);
    ctx.moveTo(x - 16, y - 49); ctx.lineTo(x + 16, y - 49);
    ctx.moveTo(x - 16, y + 19); ctx.lineTo(x + 16, y + 19);
    ctx.moveTo(x + 16, y - 46); ctx.lineTo(x + 21, y - 51);
    ctx.stroke();

    const covers = ['#477da8', '#b64e43', '#d5a84c', '#4f8065'];
    // Upper shelf: four upright publications.
    ctx.fillStyle = '#f4f1e8';
    roundRect(x - 18, y - 29, 36, 5, 2); ctx.fill();
    ctx.strokeStyle = '#6c7378'; ctx.lineWidth = 1.2; ctx.stroke();
    covers.forEach((color, i) => {
      ctx.fillStyle = color;
      roundRect(x - 14 + i * 7, y - 46, 6, 16, 1); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.fillRect(x - 13 + i * 7, y - 42, 4, 1.5);
    });

    // Lower shelf: a second row of books, matching the upper level.
    ctx.fillStyle = '#e8e1d2';
    roundRect(x - 18, y - 3, 36, 5, 2); ctx.fill();
    ctx.strokeStyle = '#6c7378'; ctx.stroke();
    covers.slice().reverse().forEach((color, i) => {
      ctx.fillStyle = color;
      roundRect(x - 14 + i * 7, y - 20, 6, 16, 1); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.fillRect(x - 13 + i * 7, y - 16, 4, 1.5);
    });

    ctx.fillStyle = '#fffdf5';
    ctx.font = 'bold 5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PUBLICATIONS', x, y + 11);
    ctx.restore();
  }

  function drawTerrain(hot, target) {
    const now = performance.now();
    const c0 = Math.max(0, Math.floor(cam.x / T));
    const c1 = Math.min(COLS - 1, Math.floor((cam.x + VW) / T));
    const r0 = Math.max(0, Math.floor(cam.y / T));
    const r1 = Math.min(ROWS - 1, Math.floor((cam.y + VH) / T));

    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const ch = GRID[r][c];
        const x = c * T;
        const y = r * T;

        if (ch === '=') {
          ctx.fillStyle = roadPattern || '#dccba3';
          ctx.fillRect(x, y, T, T);

          // Soft curb edge and ambient occlusion against adjacent grass
          if (r > 0 && GRID[r - 1][c] !== '=' && GRID[r - 1][c] !== 'F') {
            ctx.fillStyle = 'rgba(72, 56, 34, 0.22)';
            ctx.fillRect(x, y, T, 3.5);
            ctx.fillStyle = 'rgba(255, 248, 232, 0.28)';
            ctx.fillRect(x, y + 3.5, T, 1.5);
          }
          if (r < ROWS - 1 && GRID[r + 1][c] !== '=' && GRID[r + 1][c] !== 'F') {
            ctx.fillStyle = 'rgba(72, 56, 34, 0.22)';
            ctx.fillRect(x, y + T - 3.5, T, 3.5);
          }
          if (c > 0 && GRID[r][c - 1] !== '=' && GRID[r][c - 1] !== 'F') {
            ctx.fillStyle = 'rgba(72, 56, 34, 0.22)';
            ctx.fillRect(x, y, 3.5, T);
            ctx.fillStyle = 'rgba(255, 248, 232, 0.24)';
            ctx.fillRect(x + 3.5, y, 1.5, T);
          }
          if (c < COLS - 1 && GRID[r][c + 1] !== '=' && GRID[r][c + 1] !== 'F') {
            ctx.fillStyle = 'rgba(72, 56, 34, 0.22)';
            ctx.fillRect(x + T - 3.5, y, 3.5, T);
          }
        } else if (ch === 'F') {
          const stoneGrad = ctx.createLinearGradient(x, y, x + T, y + T);
          stoneGrad.addColorStop(0, '#dfd7c3');
          stoneGrad.addColorStop(1, '#cbc1aa');
          ctx.fillStyle = stoneGrad;
          ctx.fillRect(x, y, T, T);
          ctx.strokeStyle = 'rgba(98, 88, 70, 0.32)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, T - 1, T - 1);
        } else if (ch === '#') {
          ctx.fillStyle = '#4e783d';
          ctx.fillRect(x, y, T, T);
        } else {
          ctx.fillStyle = grassPattern || '#7ec058';
          ctx.fillRect(x, y, T, T);
        }
      }
    }

    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (GRID[r][c] !== '.') continue;
        const x = c * T;
        const y = r * T;
        const rnd = tileRand(r, c);

        // Soft, irregular color variation keeps the lawn from looking tiled.
        if (rnd > 0.28 && rnd < 0.76) {
          const px = x + 5 + ((c * 17 + r * 11) % 26);
          const py = y + 6 + ((c * 7 + r * 19) % 24);
          ctx.fillStyle = rnd > 0.53
            ? 'rgba(45, 103, 34, 0.075)'
            : 'rgba(220, 244, 157, 0.10)';
          ctx.beginPath();
          ctx.ellipse(px, py, 7 + (rnd * 7), 3.5 + (rnd * 3), ((c + r) % 5) * 0.24, 0, Math.PI * 2);
          ctx.fill();
        }

        // Tiny clover-like grass tufts, scattered more often than flowers.
        if (rnd < 0.24 || (rnd >= 0.54 && rnd < 0.63)) {
          const tx = x + 9 + ((c * 13 + r * 7) % 22);
          const ty = y + 10 + ((c * 11 + r * 17) % 20);
          ctx.strokeStyle = 'rgba(45, 100, 34, 0.52)';
          ctx.lineWidth = 1.15;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tx, ty + 3);
          ctx.lineTo(tx - 2, ty - 1);
          ctx.moveTo(tx, ty + 3);
          ctx.lineTo(tx + 0.5, ty - 3);
          ctx.moveTo(tx, ty + 3);
          ctx.lineTo(tx + 2.5, ty - 1);
          ctx.stroke();
          ctx.fillStyle = 'rgba(177, 218, 111, 0.68)';
          ctx.beginPath();
          ctx.arc(tx - 2, ty - 1, 1.1, 0, Math.PI * 2);
          ctx.arc(tx + 0.5, ty - 3, 1.1, 0, Math.PI * 2);
          ctx.arc(tx + 2.5, ty - 1, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }

        // Low shrubs add a second vegetation layer between the larger trees.
        if (rnd >= 0.63 && rnd < 0.78) drawShrubCluster(x, y, rnd);

        // Small flower patches use mixed blooms instead of repeating one flower.
        if (rnd >= 0.78) {
          const fx = x + 8 + ((c * 13 + r * 7) % 22);
          const fy = y + 8 + ((c * 11 + r * 17) % 22);
          ctx.fillStyle = 'rgba(22, 48, 16, 0.20)';
          ctx.beginPath();
          ctx.ellipse(fx + 3, fy + 3, 12, 5, -0.25, 0, Math.PI * 2);
          ctx.fill();
          const blooms = [[-7, 1], [-2, -3], [4, -1], [9, 3], [1, 5], [7, -5]];
          blooms.forEach(([ox, oy], i) => {
            const petal = ['#fff7df', '#f0d45f', '#e7b7dc', '#f5eee0'][(i + c + r) % 4];
            const px = fx + ox;
            const py = fy + oy;
            ctx.fillStyle = '#3c7937';
            ctx.fillRect(px - 0.5, py + 2, 1, 3);
            ctx.fillStyle = petal;
            ctx.fillRect(px - 2, py - 1, 2, 2);
            ctx.fillRect(px + 1, py - 1, 2, 2);
            ctx.fillRect(px - 1, py - 3, 2, 2);
            ctx.fillStyle = '#d99c36';
            ctx.fillRect(px, py, 2, 2);
          });
        } else if (rnd < 0.10) {
          const pebbleGrad = ctx.createRadialGradient(x + 23, y + 25, 0.5, x + 24, y + 26, 3.6);
          pebbleGrad.addColorStop(0, 'rgba(130, 120, 102, 0.42)');
          pebbleGrad.addColorStop(1, 'rgba(68, 62, 50, 0.34)');
          ctx.fillStyle = pebbleGrad;
          ctx.beginPath();
          ctx.ellipse(x + 24, y + 26, 3.1, 1.9, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (GRID[r][c] === 'T') {
          drawTreeCluster(c * T, r * T, tileRand(r, c));
        } else if (GRID[r][c] === '#' && tileRand(r, c) < 0.42) {
          drawShrubCluster(c * T, r * T, tileRand(r + 11, c + 7));
        }
      }
    }

    if (state.insideHome) drawHomePlazaDetails();
    const fx = FOUNTAIN.x + FOUNTAIN.w / 2;
    const fy = FOUNTAIN.y + FOUNTAIN.h / 2;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath(); ctx.ellipse(fx + 5, fy + 6, 60, 38, 0, 0, Math.PI * 2); ctx.fill();

    const rimGrad = ctx.createLinearGradient(fx, fy - 38, fx, fy + 38);
    rimGrad.addColorStop(0, '#c7beaa');
    rimGrad.addColorStop(0.5, '#a89f8b');
    rimGrad.addColorStop(1, '#7a7160');
    ctx.fillStyle = rimGrad;
    ctx.beginPath(); ctx.ellipse(fx, fy, 58, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(65, 58, 46, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const waterGrad = ctx.createRadialGradient(fx - 10, fy - 8, 3, fx, fy, 50);
    waterGrad.addColorStop(0, '#9ce0ff');
    waterGrad.addColorStop(0.55, '#4aa3d4');
    waterGrad.addColorStop(1, '#266891');
    ctx.fillStyle = waterGrad;
    ctx.beginPath(); ctx.ellipse(fx, fy, 48, 28, 0, 0, Math.PI * 2); ctx.fill();

    // Specular sky reflection arc on water surface
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(fx - 4, fy - 2, 34, 18, -0.1, Math.PI * 1.1, Math.PI * 1.75);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.4;
    const ripple = (now / 42) % 28;
    ctx.beginPath(); ctx.ellipse(fx, fy, 8 + ripple, (8 + ripple) * 0.58, 0, 0, Math.PI * 2); ctx.stroke();

    const pedGrad = ctx.createLinearGradient(fx - 9, fy, fx + 9, fy);
    pedGrad.addColorStop(0, '#ebe3d1');
    pedGrad.addColorStop(1, '#b3aa96');
    ctx.fillStyle = pedGrad;
    ctx.beginPath(); ctx.ellipse(fx, fy, 9, 7, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#e3f6ff';
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + now / 900;
      const jx = fx + Math.cos(ang) * 5.5;
      const jy = fy - 8 - ((now / 110 + i * 4) % 16) + Math.sin(ang) * 2;
      ctx.beginPath(); ctx.arc(jx, jy, 2.1, 0, Math.PI * 2); ctx.fill();
    }

    for (const [id, s] of Object.entries(STATIONS)) {
      if (!stationVisible(id)) continue;
      const b = s.rect;
      if (s.kind === 'gate') drawEntranceGate(b, now);
      else if (s.kind === 'phone') drawTelephone(b);
      else if (s.kind === 'computer') drawComputer(b, s.label);
      else if (s.kind === 'board') drawNoticeBoard(b);
      else if (s.kind === 'info' || s.kind === 'desk') {
        drawInfoKiosk(b, s.label, id !== 'signup');
        if (id === 'signup') drawRegistrationPlaque(b, s.label);
      }
      else if (s.kind === 'bethel') drawBethel(b, s.label);
      else drawHouse(b, s);

      if (wrongAlert && wrongAlert.stationId === id) {
        ctx.save();
        ctx.strokeStyle = '#d93025';
        ctx.lineWidth = 3 + 1.5 * Math.sin(now / 140);
        roundRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 8);
        ctx.stroke();
        drawWrongMarker(b.x + b.w / 2, b.y);
        ctx.restore();
      } else if (target === id) {
        highlight(b, hot);
      }
    }
    if (state.insideHome) {
      drawAreaPlaques({ skipHome: true });
      // Draw the publication cart as part of the scene, not during interaction checks.
      drawPublicationCart(520, 250);
    }
    ctx.textAlign = 'left';
  }

  function drawAreaPlaques({ skipHome = false, onlyHome = false } = {}) {
    for (const plaque of AREA_PLAQUES) {
      if (plaque.requiresAccess && !state.accessLinked) continue;
      if (skipHome && plaque.style === 'home') continue;
      if (onlyHome && plaque.style !== 'home') continue;
      const { x, y, title, style } = plaque;
      const accountBoulevard = title === 'My Account Boulevard';
      const signWidth = accountBoulevard ? 124 : 106;
      const signTop = accountBoulevard ? y - 16 : (style === 'home' ? y - 31 : y - 10);
      const signHeight = accountBoulevard ? 38 : (style === 'home' ? 36 : 28);
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath();
      ctx.ellipse(x + 2, accountBoulevard ? y + 59 : (style === 'home' ? y + 63 : y + 39), accountBoulevard ? 34 : 26, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 2.6;
      if (style === 'home') {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#f28c28';
        roundRect(x - 61, y - 31, 122, 36, 4);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f28c28';
        roundRect(x - 61, y - 31, 122, 6, 3);
        ctx.fill();

        // Two taller legs lift the board above the player's walking height.
        const legGradient = ctx.createLinearGradient(0, y + 5, 0, y + 60);
        legGradient.addColorStop(0, '#ef8a31');
        legGradient.addColorStop(1, '#b94f1a');
        ctx.fillStyle = legGradient;
        for (const legX of [x - 43, x + 37]) {
          ctx.fillRect(legX, y + 5, 6, 55);
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.fillRect(legX + 1, y + 7, 1.2, 50);
          ctx.fillStyle = legGradient;
        }
        ctx.fillStyle = '#8f451f';
        ctx.fillRect(x - 44, y + 58, 8, 3);
        ctx.fillRect(x + 36, y + 58, 8, 3);
      } else if (style === 'rustic') {
        ctx.strokeStyle = '#704423';
        ctx.fillStyle = '#b9824e';
        ctx.fillRect(x - 53, y - 10, 106, 28);
        ctx.strokeRect(x - 53, y - 10, 106, 28);
        ctx.fillStyle = '#704423';
        ctx.fillRect(x - 44, y + 18, 5, 20);
        ctx.fillRect(x + 39, y + 18, 5, 20);
      } else if (style === 'modern') {
        ctx.fillStyle = '#eef5f4';
        ctx.strokeStyle = '#467878';
        roundRect(x - signWidth / 2, signTop, signWidth, signHeight, 5);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#467878';
        if (accountBoulevard) {
          // Two substantial metal posts visibly carry the boulevard sign down to the ground.
          const postTop = signTop + signHeight - 1;
          const postBottom = y + 55;
          const postHeight = postBottom - postTop;
          const postGradient = ctx.createLinearGradient(0, postTop, 0, postBottom);
          postGradient.addColorStop(0, '#78918d');
          postGradient.addColorStop(0.45, '#456d68');
          postGradient.addColorStop(1, '#294d49');
          for (const postX of [x - 43, x + 37]) {
            ctx.fillStyle = 'rgba(22, 42, 39, 0.28)';
            ctx.fillRect(postX + 2, postTop + 2, 7, postHeight);
            ctx.fillStyle = postGradient;
            ctx.fillRect(postX, postTop, 7, postHeight);
            ctx.strokeStyle = '#294d49';
            ctx.lineWidth = 1;
            ctx.strokeRect(postX, postTop, 7, postHeight);
            ctx.fillStyle = 'rgba(235, 248, 242, 0.55)';
            ctx.fillRect(postX + 1, postTop + 2, 1.5, postHeight - 5);
            ctx.fillStyle = '#b8c8bd';
            ctx.fillRect(postX - 2, postBottom - 3, 11, 4);
            ctx.fillStyle = '#dce7dc';
            ctx.fillRect(postX - 2, postBottom - 3, 11, 1);
          }
          // Small mounting brackets and bolts make the board read as a real street sign.
          ctx.fillStyle = '#355b56';
          ctx.fillRect(x - 47, signTop + 24, 15, 5);
          ctx.fillRect(x + 33, signTop + 24, 15, 5);
          ctx.fillStyle = '#d9e4d9';
          for (const boltX of [x - 40, x + 40]) {
            ctx.beginPath();
            ctx.arc(boltX, signTop + 26.5, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.fillRect(x - 3, signTop + signHeight, 6, 20);
        }
      } else {
        ctx.fillStyle = '#354b61';
        ctx.strokeStyle = '#d9b86c';
        ctx.fillRect(x - 53, y - 10, 106, 28);
        ctx.strokeRect(x - 53, y - 10, 106, 28);
        ctx.fillStyle = '#354b61';
        ctx.fillRect(x - 3, y + 18, 6, 20);
        ctx.strokeStyle = '#d9b86c';
        ctx.beginPath(); ctx.moveTo(x - 9, y + 38); ctx.lineTo(x + 9, y + 38); ctx.stroke();
      }
      ctx.fillStyle = style === 'home' ? '#e66f16' : style === 'travel' ? '#fff8e7' : style === 'modern' ? '#203b3b' : '#fff4d5';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (accountBoulevard) {
        ctx.font = 'bold 11px "Times New Roman", Georgia, serif';
        const lines = language === 'pt-BR' ? ['Boulevard', 'da Minha Conta'] : ['My Account', 'Boulevard'];
        ctx.fillText(lines[0], x, y - 5, signWidth - 8);
        ctx.fillText(lines[1], x, y + 8, signWidth - 8);
      } else if (style === 'home') {
        const lines = translate(title).split('\n');
        lines.forEach((line, index) => ctx.fillText(line, x, y - 19 + index * 11, 112));
      } else {
        ctx.fillText(translate(title), x, y + 4, 98);
      }
      ctx.restore();
    }
  }

  function wrapLines(text, maxW) {
    const lines = [];
    let cur = '';
    for (const word of text.split(' ')) {
      const test = cur ? `${cur} ${word}` : word;
      if (cur && ctx.measureText(test).width > maxW) { lines.push(cur); cur = word; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawFittedText(text, cx, top, boxW, boxH, maxSize, color) {
    text = translate(text);
    let size = maxSize;
    let lines;
    for (;;) {
      ctx.font = `bold ${size}px system-ui, sans-serif`;
      lines = wrapLines(text, boxW);
      if (lines.length * (size + 1) <= boxH || size <= 8) break;
      size--;
    }
    const lh = size + 1;
    const first = top + (boxH - lines.length * lh) / 2 + lh / 2;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, i) => ctx.fillText(line, cx, first + i * lh));
    ctx.textBaseline = 'alphabetic';
  }

  function drawHouse(b, s) {
    const roofH = Math.round(b.h * 0.48);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
    roundRect(b.x + 5, b.y + 6, b.w, b.h - 2, 5);
    ctx.fill();

    const wallGrad = ctx.createLinearGradient(b.x, b.y + roofH, b.x + b.w, b.y + b.h);
    wallGrad.addColorStop(0, '#efe3c8');
    wallGrad.addColorStop(0.55, '#f7efe0');
    wallGrad.addColorStop(1, '#dfd0b0');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(b.x + 4, b.y + roofH - 2, b.w - 8, b.h - roofH + 2);

    ctx.strokeStyle = 'rgba(84, 66, 44, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(b.x + 4.5, b.y + roofH - 1.5, b.w - 9, b.h - roofH + 1);

    // Stone plinth at base of walls
    ctx.fillStyle = '#aba18e';
    ctx.fillRect(b.x + 4, b.y + b.h - 4, b.w - 8, 4);

    const roofGrad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + roofH);
    roofGrad.addColorStop(0, shadeHex(s.roof, 14));
    roofGrad.addColorStop(0.7, s.roof);
    roofGrad.addColorStop(1, shadeHex(s.roof, -24));
    ctx.fillStyle = roofGrad;
    roundRect(b.x - 2, b.y + 1, b.w + 4, roofH, 4);
    ctx.fill();

    ctx.strokeStyle = shadeHex(s.roof, -32);
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    for (let ry = b.y + 8; ry < b.y + roofH - 2; ry += 6) {
      ctx.beginPath();
      ctx.moveTo(b.x + 2, ry);
      ctx.lineTo(b.x + b.w - 2, ry);
      ctx.stroke();
    }

    // Staggered individual roof tiles, like a detailed 16-bit RPG building.
    const tileW = 12;
    for (let row = 0, ry = b.y + 5; ry < b.y + roofH - 2; row++, ry += 7) {
      const offset = row % 2 ? -6 : 0;
      for (let tx = b.x - 2 + offset; tx < b.x + b.w + 2; tx += tileW) {
        const left = Math.max(b.x - 1, tx);
        const right = Math.min(b.x + b.w + 1, tx + tileW - 1);
        if (right <= left) continue;
        ctx.fillStyle = row % 2 ? 'rgba(18, 16, 15, 0.12)' : 'rgba(255, 230, 190, 0.10)';
        ctx.fillRect(left, ry, right - left, 4);
        ctx.strokeStyle = 'rgba(35, 25, 20, 0.28)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(left, ry + 4);
        ctx.lineTo(right, ry + 4);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 245, 220, 0.12)';
        ctx.fillRect(left + 1, ry + 1, Math.max(1, right - left - 3), 1);
      }
    }

    // Eave shadow under roof overhang
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(b.x + 3, b.y + roofH + 1, b.w - 6, 4);

    const doorX = b.x + b.w / 2;
    ctx.fillStyle = '#b9b1a0';
    ctx.fillRect(doorX - 10, b.y + b.h - 2, 20, 4);
    ctx.fillStyle = '#472f18';
    ctx.fillRect(doorX - 8, b.y + b.h - 23, 16, 21);
    const doorGrad = ctx.createLinearGradient(doorX - 6, 0, doorX + 6, 0);
    doorGrad.addColorStop(0, '#855c36');
    doorGrad.addColorStop(1, '#614122');
    ctx.fillStyle = doorGrad;
    ctx.fillRect(doorX - 6, b.y + b.h - 21, 12, 19);
    ctx.fillStyle = '#f2c341';
    ctx.beginPath();
    ctx.arc(doorX + 3.5, b.y + b.h - 11, 1.3, 0, Math.PI * 2);
    ctx.fill();

    if (b.w >= 70) {
      const wy = b.y + roofH + 9;
      for (const wx of [b.x + 10, b.x + b.w - 25]) {
        ctx.fillStyle = '#5a4632';
        ctx.fillRect(wx - 2, wy - 2, 16, 17);
        const winGrad = ctx.createLinearGradient(wx, wy, wx + 12, wy + 12);
        winGrad.addColorStop(0, '#a9d9ec');
        winGrad.addColorStop(0.5, '#5d91b5');
        winGrad.addColorStop(1, '#263d54');
        ctx.fillStyle = winGrad;
        ctx.fillRect(wx, wy, 12, 12);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(wx + 6, wy + 1);
        ctx.lineTo(wx + 6, wy + 11);
        ctx.moveTo(wx + 1, wy + 6);
        ctx.lineTo(wx + 11, wy + 6);
        ctx.stroke();
        // Small flower box below each window.
        ctx.fillStyle = '#69452b';
        ctx.fillRect(wx - 2, wy + 13, 16, 3);
        ctx.fillStyle = '#4d7838';
        ctx.fillRect(wx, wy + 11, 12, 3);
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = ['#f6d77d', '#fff4df', '#d9c5ee'][i];
          ctx.beginPath();
          ctx.arc(wx + 2 + i * 4, wy + 10 + (i % 2), 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // A highlighted roof ridge and small front step add depth without changing the footprint.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(b.x + 7, b.y + 4);
    ctx.lineTo(b.x + b.w - 7, b.y + 4);
    ctx.stroke();
    ctx.fillStyle = '#c4b79f';
    ctx.fillRect(doorX - 12, b.y + b.h - 3, 24, 5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(doorX - 10, b.y + b.h - 3, 20, 1);

    const [main, place] = s.label.split(' (');
    drawFittedText(main, b.x + b.w / 2, b.y + 2, b.w - 10, roofH - 4, 11, '#ffffff');
    if (place) {
      drawFittedText(
        place.replace(')', ''),
        b.x + b.w / 2,
        b.y + roofH + 1,
        b.w - 10,
        b.h - roofH - 24,
        9,
        '#3b2c1e'
      );
    }
  }

  function drawTelephone(b) {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2 + 1;

    ctx.fillStyle = 'rgba(28, 34, 26, 0.8)';
    roundRect(cx - 21, b.y - 16, 42, 13, 3);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(translate('Phone'), cx, b.y - 6);
    ctx.textAlign = 'left';

    // A familiar telephone handset resting on a compact desk-phone base.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(cx + 1, b.y + b.h - 2, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const baseGrad = ctx.createLinearGradient(cx - 14, cy + 1, cx + 14, cy + 13);
    baseGrad.addColorStop(0, '#f3f5f6');
    baseGrad.addColorStop(1, '#aeb8c0');
    ctx.fillStyle = baseGrad;
    roundRect(cx - 14, cy + 1, 28, 11, 4);
    ctx.fill();
    ctx.strokeStyle = '#66727b';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#64717a';
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        roundRect(cx - 7 + col * 6, cy + 4 + row * 3, 3, 1.8, 0.8);
        ctx.fill();
      }
    }

    ctx.strokeStyle = '#26343d';
    ctx.lineWidth = 5.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 4);
    ctx.quadraticCurveTo(cx - 13, cy - 12, cx - 5, cy - 13);
    ctx.quadraticCurveTo(cx, cy - 14, cx + 5, cy - 13);
    ctx.quadraticCurveTo(cx + 13, cy - 12, cx + 10, cy - 4);
    ctx.stroke();

    ctx.strokeStyle = '#7f9099';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 4);
    ctx.quadraticCurveTo(cx - 13, cy - 12, cx - 5, cy - 13);
    ctx.quadraticCurveTo(cx, cy - 14, cx + 5, cy - 13);
    ctx.quadraticCurveTo(cx + 13, cy - 12, cx + 10, cy - 4);
    ctx.stroke();
  }

  function drawComputer(b, label = 'Computer') {
    const cx = b.x + b.w / 2;

    ctx.fillStyle = 'rgba(28, 34, 26, 0.8)';
    roundRect(cx - 26, b.y - 16, 52, 13, 3);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label === 'Help Desk' ? 'Help Desk' : translate(label), cx, b.y - 6);
    ctx.textAlign = 'left';

    ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
    ctx.beginPath();
    ctx.ellipse(cx + 2, b.y + b.h - 1, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3b4650';
    roundRect(b.x + 4, b.y + 5, b.w - 8, 21, 3);
    ctx.fill();
    const screenGrad = ctx.createLinearGradient(b.x + 7, b.y + 8, b.x + b.w - 7, b.y + 21);
    screenGrad.addColorStop(0, '#d6f3fc');
    screenGrad.addColorStop(1, '#8ac7dc');
    ctx.fillStyle = screenGrad;
    ctx.fillRect(b.x + 7, b.y + 8, b.w - 14, 13);
    ctx.fillStyle = '#4c8295';
    ctx.fillRect(cx - 2, b.y + 21, 4, 5);
    ctx.fillRect(cx - 7, b.y + 26, 14, 2);
  }

  function drawNoticeBoard(b) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(b.x + b.w / 2 + 4, b.y + b.h - 1, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5c3e22';
    ctx.fillRect(b.x + 8, b.y + 23, 4, 15);
    ctx.fillRect(b.x + 28, b.y + 23, 4, 15);

    const corkGrad = ctx.createLinearGradient(b.x + 4, b.y + 5, b.x + 36, b.y + 27);
    corkGrad.addColorStop(0, '#ab7b4b');
    corkGrad.addColorStop(1, '#8a5e34');
    ctx.fillStyle = corkGrad;
    roundRect(b.x + 4, b.y + 5, 32, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#6b4726';
    ctx.fillRect(b.x + 2, b.y + 3, 36, 4);

    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(b.x + 8, b.y + 9, 10, 8);
    ctx.fillRect(b.x + 21, b.y + 11, 10, 8);
    ctx.fillStyle = '#f2c341';
    ctx.fillRect(b.x + 11, b.y + 19, 11, 6);
    ctx.fillStyle = '#d63031';
    ctx.beginPath();
    ctx.arc(b.x + 13, b.y + 10, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawInfoKiosk(b, label = 'Information', showLabel = true) {
    const cx = b.x + b.w / 2;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx + 3, b.y + b.h - 1, 17, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#59452f';
    ctx.fillRect(b.x + 6, b.y + 9, b.w - 12, b.h - 10);
    ctx.fillStyle = '#d6bd8b';
    roundRect(b.x + 3, b.y + 3, b.w - 6, 29, 4);
    ctx.fill();
    const badgeGrad = ctx.createLinearGradient(b.x + 7, b.y + 7, b.x + b.w - 7, b.y + 28);
    badgeGrad.addColorStop(0, '#42717e');
    badgeGrad.addColorStop(1, '#26454e');
    ctx.fillStyle = badgeGrad;
    roundRect(b.x + 7, b.y + 7, b.w - 14, 21, 3);
    ctx.fill();
    ctx.fillStyle = '#fff4cf';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('i', cx, b.y + 17);
    ctx.textBaseline = 'alphabetic';
    if (showLabel) {
      ctx.fillStyle = 'rgba(28, 34, 26, 0.8)';
      roundRect(cx - 39, b.y - 15, 78, 12, 3);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px system-ui, sans-serif';
      ctx.fillText(translate(label), cx, b.y - 6, 76);
    }
    ctx.textAlign = 'left';
  }

  function drawBethel(b, label) {
    const x = b.x;
    const y = b.y;
    const bh = b.h;
    const cream = '#efe3c4';
    const roofCream = '#e0d4b6';
    const tan = '#a99b86';
    const teal = '#2c7a8a';
    const tealDark = '#1d5a68';
    const outline = '#5b5648';

    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x + 2, y + bh - 4, b.w + 4, 9);

    const wallMain = ctx.createLinearGradient(x, y + 40, x, y + bh);
    wallMain.addColorStop(0, '#f5ebd1');
    wallMain.addColorStop(1, '#dfd0ae');
    ctx.fillStyle = wallMain;
    ctx.fillRect(x, y + 40, 120, bh - 40);
    ctx.fillStyle = roofCream;
    ctx.fillRect(x - 4, y + 32, 128, 9);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 4, y + 32, 128, 9);

    const winGrad = ctx.createLinearGradient(x, y + 46, x, y + 58);
    winGrad.addColorStop(0, '#55b2c4');
    winGrad.addColorStop(1, teal);
    ctx.fillStyle = winGrad;
    ctx.fillRect(x + 6, y + 46, 108, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 1; i < 8; i++) ctx.fillRect(x + 6 + i * 13.5, y + 46, 1.5, 12);

    ctx.fillStyle = tealDark;
    ctx.fillRect(x + 22, y + 80, 82, bh - 82);
    ctx.fillStyle = tan;
    [x + 10, x + 40, x + 72, x + 104].forEach(cx => ctx.fillRect(cx, y + 74, 8, bh - 76));
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 74);
    ctx.quadraticCurveTo(x + 60, y + 54, x + 118, y + 74);
    ctx.lineTo(x + 118, y + 80);
    ctx.quadraticCurveTo(x + 60, y + 62, x + 4, y + 80);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5f8f9c';
    ctx.fillRect(x + 2, y + 79, 118, 5);

    ctx.fillStyle = tan;
    ctx.fillRect(x + 122, y + 8, 38, bh - 8);
    ctx.fillStyle = cream;
    ctx.fillRect(x + 128, y + 26, 26, 54);
    ctx.fillStyle = roofCream;
    ctx.fillRect(x + 114, y, 54, 9);
    ctx.strokeRect(x + 114, y, 54, 9);
    ctx.fillStyle = teal;
    ctx.fillRect(x + 126, y + 10, 30, 12);
    ctx.fillStyle = tealDark;
    ctx.fillRect(x + 134, y + 92, 14, bh - 94);

    ctx.fillStyle = cream;
    ctx.fillRect(x + 162, y + 46, 38, bh - 46);
    ctx.fillStyle = roofCream;
    ctx.fillRect(x + 160, y + 40, 42, 8);
    ctx.strokeRect(x + 160, y + 40, 42, 8);
    ctx.fillStyle = teal;
    ctx.fillRect(x + 166, y + 54, 30, 12);
    ctx.fillRect(x + 166, y + 84, 30, 12);

    [[x + 6, bh - 6, 8], [x + 116, bh - 5, 7], [x + 172, bh - 5, 8], [x + 194, bh - 6, 7]].forEach(([sx, sy, r]) => {
      ctx.fillStyle = '#2d5c24';
      ctx.beginPath(); ctx.arc(sx + 1, y + sy + 1, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4f8a3a';
      ctx.beginPath(); ctx.arc(sx, y + sy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(180, 225, 130, 0.35)';
      ctx.beginPath(); ctx.arc(sx - 2, y + sy - 2, r * 0.4, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = '#12414c';
    roundRect(x + 28, y + 86, 70, 28, 4);
    ctx.fill();
    drawFittedText(label, x + 63, y + 87, 62, 26, 12, '#ffffff');
  }

  // A dedicated side-profile drawing keeps left/right movement from looking
  // like a front-facing character with only one eye shifted.
  function drawSideCharacter(role, x, yFeet, anim, palette) {
    const { skin, hair, shirt, pants, longHair, skirt, tie, ponytail } = palette;
    const stripedShirt = role === 'publisher' && selectedCharacter !== 'sofia';
    const dir = anim.facing === 'left' ? -1 : 1;
    const walking = !!anim.walking;
    const phase = anim.phase || 0;
    const t = anim.t || 0;
    const seed = anim.seed || 0;
    const step = walking ? Math.sin(phase) : 0;
    const bob = anim.celebrating && role === 'publisher'
      ? -Math.abs(Math.sin(t / 100)) * 5
      : (walking ? -Math.abs(Math.sin(phase)) * 1.6 : Math.sin(t / 700 + seed) * 0.45);
    const y = yFeet - 32 + bob;
    const legSwing = step * 3.4;
    const armSwing = walking ? -step * 3.1 : Math.sin(t / 850 + seed) * 0.35;

    ctx.save();

    // Keep the same soft ground shadow as the front and back poses.
    ctx.fillStyle = 'rgba(13, 20, 13, 0.30)';
    ctx.beginPath();
    ctx.ellipse(x, yFeet - 3, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Far leg first, then the near leg. Their stride is offset so the feet
    // visibly pass one another instead of sliding as a single block.
    const drawLeg = (offset, swing, legColor) => {
      const legX = x + dir * (offset + swing);
      const lift = Math.max(0, -swing) * 0.42;
      ctx.fillStyle = legColor;
      roundRect(legX - 2.8, y + 14 - lift, 5.6, 13 + lift, 2.6);
      ctx.fill();
      ctx.fillStyle = '#29211e';
      const shoeX = dir > 0 ? legX - 1 : legX - 8;
      roundRect(shoeX, y + 25 - lift, 9, 4.5, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      ctx.fillRect(dir > 0 ? shoeX + 1 : shoeX + 6, y + 26 - lift, 1.2, 1.2);
    };
    drawLeg(-2.3, -legSwing, shadeHex(pants, -13));
    drawLeg(2.3, legSwing, pants);

    // The far arm sits behind the torso and swings opposite the near leg.
    const drawArm = (offset, swing, nearSide) => {
      const armX = x + dir * offset;
      const armY = y + 3 + swing;
      ctx.save();
      ctx.translate(armX, armY);
      ctx.rotate(dir * (walking ? step * (nearSide ? 0.13 : -0.13) : 0));
      ctx.fillStyle = shadeHex(shirt, -24);
      roundRect(-2.6, 0, 5.2, 12.5, 2.6);
      ctx.fill();
      ctx.fillStyle = shirt;
      roundRect(-1.5, 1, 3.2, 8.5, 1.6);
      ctx.fill();
      if (stripedShirt) {
        ctx.strokeStyle = 'rgba(255,255,255,.95)';
        ctx.lineWidth = 0.9;
        [4, 8].forEach(stripeY => {
          ctx.beginPath(); ctx.moveTo(-1.55, stripeY); ctx.lineTo(1.55, stripeY); ctx.stroke();
        });
      }
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(0, 13, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawArm(-6.5, armSwing, false);

    // The tied ponytail sits behind the head in profile.
    if (ponytail) {
      ctx.fillStyle = shadeHex(hair, -12);
      ctx.beginPath();
      ctx.moveTo(x - dir * 5, y - 18);
      ctx.quadraticCurveTo(x - dir * 14, y - 14, x - dir * 11, y - 5);
      ctx.quadraticCurveTo(x - dir * 10, y + 2, x - dir * 6, y + 3);
      ctx.quadraticCurveTo(x - dir * 3, y - 5, x - dir * 4, y - 11);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d8aa4b';
      ctx.beginPath(); ctx.arc(x - dir * 5, y - 18, 2.1, 0, Math.PI * 2); ctx.fill();
    }

    // Long hair trails behind the head and neck in profile.
    if (longHair) {
      ctx.fillStyle = shadeHex(hair, -12);
      roundRect(x - dir * 9, y - 17, 6, 25, 3);
      ctx.fill();
      ctx.fillStyle = shadeHex(hair, 7);
      roundRect(x - dir * 8, y - 12, 3, 17, 1.5);
      ctx.fill();
    }

    // Narrow side-on torso, with a soft directional highlight on the front edge.
    const bodyGrad = ctx.createLinearGradient(x - dir * 7, y, x + dir * 7, y + 18);
    bodyGrad.addColorStop(0, shadeHex(shirt, -24));
    bodyGrad.addColorStop(0.48, shirt);
    bodyGrad.addColorStop(1, shadeHex(shirt, 14));
    ctx.fillStyle = shadeHex(shirt, -34);
    roundRect(x - 7.5, y - 2, 15, 21, 6);
    ctx.fill();
    ctx.fillStyle = bodyGrad;
    roundRect(x - 6.2, y - 1, 12.4, 18, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    roundRect(x + dir * 2.6 - 1, y + 1, 2.2, 10, 1.1);
    ctx.fill();
    if (stripedShirt) {
      ctx.save();
      roundRect(x - 6.2, y - 1, 12.4, 18, 5);
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.lineWidth = 1.1;
      [3, 7, 11, 15].forEach(stripeY => {
        ctx.beginPath(); ctx.moveTo(x - 8, y + stripeY); ctx.lineTo(x + 8, y + stripeY); ctx.stroke();
      });
      ctx.restore();
    }

    // Preserve the distinctive light shirt and tie of the elders in profile.
    if (role === 'overseer') {
      ctx.fillStyle = '#f4f1e8';
      ctx.beginPath();
      ctx.moveTo(x + dir * 1, y);
      ctx.lineTo(x + dir * 5, y + 1);
      ctx.lineTo(x + dir * 5, y + 12);
      ctx.lineTo(x + dir * 2, y + 14);
      ctx.closePath();
      ctx.fill();
    }
    if (tie) {
      ctx.fillStyle = role === 'overseer' ? '#8b1e2d' : '#7a1f1f';
      ctx.beginPath();
      ctx.moveTo(x + dir * 3, y + 2);
      ctx.lineTo(x + dir * 5, y + 3);
      ctx.lineTo(x + dir * 4, y + 10);
      ctx.lineTo(x + dir * 2.5, y + 12);
      ctx.closePath();
      ctx.fill();
    }
    if (skirt) {
      ctx.fillStyle = ponytail ? shirt : '#442b4b';
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 9);
      ctx.quadraticCurveTo(x, y + 12, x + 6, y + 9);
      ctx.lineTo(x + 9, y + 21);
      ctx.lineTo(x - 9, y + 21);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = ponytail ? shadeHex(shirt, 22) : '#795184';
      ctx.fillRect(x - 5, y + 14, 10, 2);
    }

    // Near arm is drawn over the shirt for clear depth and natural arm swing.
    drawArm(6.5, -armSwing, true);

    // Side-profile head: one eye, a small nose, and a visible ear.
    const headX = x + dir * 1.2;
    ctx.fillStyle = shadeHex(skin, -28);
    ctx.beginPath();
    ctx.ellipse(headX, y - 12, 8.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(headX + dir * 0.5, y - 12.5, 7.2, 9.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ear on the rear edge of the profile.
    ctx.fillStyle = shadeHex(skin, -5);
    ctx.beginPath();
    ctx.ellipse(headX - dir * 6.2, y - 10.8, 2.1, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = shadeHex(skin, -18);
    ctx.beginPath();
    ctx.arc(headX - dir * 6.2, y - 10.8, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Hair cap and a short front fringe follow the direction of travel.
    ctx.fillStyle = shadeHex(hair, -20);
    ctx.beginPath();
    ctx.moveTo(headX - dir * 7.2, y - 15);
    ctx.quadraticCurveTo(headX - dir * 10, y - 25, headX, y - 25);
    ctx.quadraticCurveTo(headX + dir * 9, y - 25, headX + dir * 8, y - 16);
    ctx.lineTo(headX + dir * 3, y - 18);
    ctx.quadraticCurveTo(headX, y - 15, headX - dir * 4, y - 17);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.moveTo(headX - dir * 6.5, y - 17);
    ctx.quadraticCurveTo(headX - dir * 7, y - 23, headX, y - 23);
    ctx.quadraticCurveTo(headX + dir * 8, y - 24, headX + dir * 7, y - 17);
    ctx.lineTo(headX + dir * 2, y - 19);
    ctx.quadraticCurveTo(headX, y - 16, headX - dir * 3, y - 18);
    ctx.closePath();
    ctx.fill();

    // One eye is placed toward the front; the nose and mouth establish a true profile.
    ctx.fillStyle = '#fff7e8';
    ctx.beginPath();
    ctx.ellipse(headX + dir * 3.8, y - 13.2, 1.55, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241710';
    ctx.beginPath();
    ctx.arc(headX + dir * 4.2, y - 13.1, 0.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = shadeHex(skin, -12);
    ctx.beginPath();
    ctx.moveTo(headX + dir * 7.1, y - 10.4);
    ctx.lineTo(headX + dir * 9.1, y - 8.8);
    ctx.lineTo(headX + dir * 6.8, y - 7.6);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#8b5144';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(headX + dir * 4.7, y - 5.7);
    ctx.lineTo(headX + dir * 6.2, y - 5.3);
    ctx.stroke();

    // Retain the Help Desk character's dark headset/hat detail.
    if (role === 'helpdesk') {
      ctx.fillStyle = '#24201d';
      roundRect(headX - dir * 7, y - 21, 15, 3.5, 2);
      ctx.fill();
      ctx.fillRect(headX - dir * 6, y - 19, 2, 6);
    }
    if (role === 'overseer') {
      ctx.fillStyle = '#3e2818';
      roundRect(x + dir * 5, y + 8, 8, 7, 2);
      ctx.fill();
      ctx.fillStyle = '#9a6838';
      roundRect(x + dir * 6, y + 9, 6, 4, 1.5);
      ctx.fill();
      ctx.fillStyle = '#d8b46b';
      ctx.fillRect(x + dir * 8, y + 8, 2, 1);
    }

    ctx.restore();
  }

  function drawCharacter(role, x, yFeet, anim = {}) {
    const sad = !!anim.sad && role === 'publisher';
    const facing = sad ? 'down' : (anim.facing || 'down');
    const walking = !!anim.walking;
    const phase = anim.phase || 0;
    const t = anim.t || 0;
    const seed = anim.seed || 0;
    const side = facing === 'left' || facing === 'right';
    const back = facing === 'up';
    const dir = facing === 'left' ? -1 : 1;
    const step = walking ? Math.sin(phase) : 0;
    const bob = anim.celebrating && role === 'publisher'
      ? -Math.abs(Math.sin(t / 100)) * 5
      : (walking ? -Math.abs(Math.sin(phase)) * 1.6 : Math.sin(t / 700 + seed) * 0.45);
    const y = yFeet - 32 + bob;
    const skin = role === 'villager2' ? '#a8754f' : '#e0b48a';
    const isSofia = role === 'publisher' && selectedCharacter === 'sofia';
    const stripedShirt = role === 'publisher' && !isSofia;
    const hair = {
      helpdesk:'#4a2c1d', publisher: isSofia ? '#4a3027' : '#5a3b22', villager1:'#2b1d14',
      villager2:'#1d1410', villager3:'#8a5a2b'
    }[role] || '#34251c';
    const shirt = {
      publisher: isSofia ? '#b64f83' : '#d12d35', secretary:'#f4f4f4', overseer:'#2b2f3a',
      helpdesk:'#8e5bb5', villager1:'#e07a5f', villager2:'#81b29a', villager3:'#f2cc8f'
    }[role] || '#668b75';
    const pants = isSofia ? skin : (role === 'overseer' ? '#2b2f3a' : (role === 'villager3' ? '#5b6b8a' : '#3d4451'));
    const longHair = role === 'helpdesk' || role === 'villager3';
    const ponytail = isSofia;
    const skirt = role === 'helpdesk' || isSofia;
    const tie = role === 'secretary' || role === 'overseer';
    const stride = Math.round(step * 3);

    // Use a purpose-built side pose for left/right movement. Front and back
    // poses continue through the original drawing path below.
    if (side) {
      drawSideCharacter(role, x, yFeet, anim, {
        skin, hair, shirt, pants, longHair, skirt, tie, ponytail
      });
      return;
    }

    ctx.save();
    // Soft outlines and rounded silhouettes bring back the original character style.
    ctx.fillStyle = 'rgba(13, 20, 13, 0.30)';
    ctx.beginPath();
    ctx.ellipse(x, yFeet - 3, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs and shoes keep their shape while swinging during a walk.
    ctx.fillStyle = pants;
    roundRect(x - 7 + stride, y + 14, 6, 13, 3); ctx.fill();
    roundRect(x + 1 - stride, y + 14, 6, 13, 3); ctx.fill();
    ctx.fillStyle = '#29211e';
    roundRect(x - 8 + stride, y + 25, 7, 4, 2); ctx.fill();
    roundRect(x + 1 - stride, y + 25, 7, 4, 2); ctx.fill();

    // Hair falls behind the head and shoulders for the longer-haired characters.
    if (longHair) {
      ctx.fillStyle = shadeHex(hair, -12);
      ctx.beginPath();
      ctx.ellipse(x, y - 13, 10.5, 12.5, 0, 0, Math.PI * 2);
      ctx.fill();
      roundRect(x - 10, y - 13, 5, 18, 3); ctx.fill();
      roundRect(x + 5, y - 13, 5, 18, 3); ctx.fill();
    }
    if (ponytail) {
      ctx.fillStyle = shadeHex(hair, -12);
      ctx.beginPath();
      ctx.moveTo(x + 5, y - 18);
      ctx.quadraticCurveTo(x + 15, y - 15, x + 13, y - 5);
      ctx.quadraticCurveTo(x + 13, y + 1, x + 7, y + 3);
      ctx.quadraticCurveTo(x + 5, y - 4, x + 7, y - 10);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d8aa4b';
      roundRect(x + 6, y - 19, 5, 3, 1.5); ctx.fill();
    }

    // Rounded sleeves and hands sit behind the shirt.
    ctx.fillStyle = shadeHex(shirt, -22);
    roundRect(x - 12, y + 1, 6, 15, 3); ctx.fill();
    roundRect(x + 6, y + 1, 6, 15, 3); ctx.fill();
    ctx.fillStyle = shirt;
    roundRect(x - 11, y + 2, 4, 10, 2); ctx.fill();
    roundRect(x + 7, y + 2, 4, 10, 2); ctx.fill();
    if (stripedShirt) {
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.lineWidth = 0.85;
      [5, 9].forEach(stripeY => {
        ctx.beginPath(); ctx.moveTo(x - 11, y + stripeY); ctx.lineTo(x - 7, y + stripeY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 7, y + stripeY); ctx.lineTo(x + 11, y + stripeY); ctx.stroke();
      });
    }
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(x - 9, y + 14, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 9, y + 14, 2.6, 0, Math.PI * 2); ctx.fill();

    // Torso uses a soft gradient and rounded shoulders.
    const torsoGrad = ctx.createLinearGradient(x - 9, y, x + 9, y + 18);
    torsoGrad.addColorStop(0, shadeHex(shirt, 17));
    torsoGrad.addColorStop(0.55, shirt);
    torsoGrad.addColorStop(1, shadeHex(shirt, -18));
    ctx.fillStyle = shadeHex(shirt, -32);
    roundRect(x - 9, y - 2, 18, 21, 7); ctx.fill();
    ctx.fillStyle = torsoGrad;
    roundRect(x - 8, y - 1, 16, 18, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    roundRect(x - 6, y + 1, 3, 10, 1.5); ctx.fill();
    if (stripedShirt) {
      ctx.save();
      roundRect(x - 8, y - 1, 16, 18, 6);
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.lineWidth = 1.15;
      [3, 7, 11, 15].forEach(stripeY => {
        ctx.beginPath(); ctx.moveTo(x - 10, y + stripeY); ctx.lineTo(x + 10, y + stripeY); ctx.stroke();
      });
      ctx.restore();
    }

    // The light shirt is visible only from the front; from behind the
    // overseer's jacket must remain a continuous dark surface.
    if (role === 'overseer' && !back) {
      ctx.fillStyle = '#f4f1e8';
      ctx.beginPath();
      ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.lineTo(x + 2, y + 12); ctx.lineTo(x, y + 15); ctx.lineTo(x - 2, y + 12);
      ctx.closePath(); ctx.fill();
    }
    if (tie && !back) {
      ctx.fillStyle = role === 'overseer' ? '#8b1e2d' : '#7a1f1f';
      ctx.beginPath();
      ctx.moveTo(x - 2, y + 1); ctx.lineTo(x + 2, y + 1); ctx.lineTo(x + 1, y + 8); ctx.lineTo(x, y + 11); ctx.lineTo(x - 1, y + 8);
      ctx.closePath(); ctx.fill();
    }
    if (skirt) {
      ctx.fillStyle = ponytail ? shirt : '#442b4b';
      ctx.beginPath();
      ctx.moveTo(x - 7, y + 9); ctx.quadraticCurveTo(x, y + 12, x + 7, y + 9);
      ctx.lineTo(x + 10, y + 22); ctx.lineTo(x - 10, y + 22);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = ponytail ? shadeHex(shirt, 22) : '#795184';
      ctx.fillRect(x - 7, y + 15, 14, 2);
    }

    if (sad) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.14);
      ctx.translate(-x, -y + 1.5);
    }
    if (back) {
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.ellipse(x, y - 13, 9.2, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = shadeHex(hair, 12);
      ctx.beginPath(); ctx.ellipse(x - 2, y - 17, 5.5, 4, -0.2, Math.PI, Math.PI * 2); ctx.fill();
    } else {
      // Rounded head, hair cap, and small facial details.
      ctx.fillStyle = shadeHex(skin, -28);
      ctx.beginPath(); ctx.ellipse(x, y - 12, 9.5, 10.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = skin;
      ctx.beginPath(); ctx.ellipse(x, y - 12.5, 8.2, 9.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = shadeHex(skin, 13);
      ctx.beginPath(); ctx.ellipse(x - 3, y - 16, 3.1, 3.6, -0.35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = shadeHex(hair, -20);
      ctx.beginPath(); ctx.ellipse(x, y - 19, 10, 6.3, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.ellipse(x, y - 19, 8.8, 5.3, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x - 5, y - 20, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 3, y - 21, 3.7, 0, Math.PI * 2); ctx.fill();

      if (side) {
        ctx.fillStyle = '#fff7e8';
        ctx.beginPath(); ctx.ellipse(x + dir * 4, y - 13, 1.8, 2.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#241710';
        ctx.beginPath(); ctx.arc(x + dir * 4.5, y - 13, 0.9, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#38251b';
        ctx.beginPath(); ctx.arc(x - 3.2, y - 14, 0.9, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 3.2, y - 14, 0.9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff7e8';
        ctx.beginPath(); ctx.ellipse(x - 3.2, y - 11.8, 1.5, 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + 3.2, y - 11.8, 1.5, 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#241710';
        ctx.beginPath(); ctx.arc(x - 2.8, y - 11.5, 0.75, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 3.6, y - 11.5, 0.75, 0, Math.PI * 2); ctx.fill();
        if (sad) {
          ctx.strokeStyle = '#5a382f';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x - 5.2, y - 17); ctx.lineTo(x - 1, y - 18.2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x + 1, y - 18.2); ctx.lineTo(x + 5.2, y - 17); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x - 2.2, y - 6.4); ctx.quadraticCurveTo(x, y - 8.3, x + 2.2, y - 6.4); ctx.stroke();
        } else {
          ctx.fillStyle = '#8b5144';
          ctx.beginPath(); ctx.arc(x, y - 7.2, 1.1, 0, Math.PI); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.8; ctx.stroke();
        }
      }
    }
    if (sad) ctx.restore();
    if (role === 'helpdesk') {
      ctx.fillStyle = '#24201d';
      roundRect(x - 10, y - 20, 20, 4, 2); ctx.fill();
      ctx.fillRect(x - 9, y - 18, 2, 7);
      ctx.fillRect(x + 7, y - 18, 2, 7);
    }
    if (role === 'overseer') {
      ctx.fillStyle = '#3e2818';
      roundRect(x + 7, y + 8, 9, 8, 2); ctx.fill();
      ctx.fillStyle = '#9a6838';
      roundRect(x + 8, y + 9, 7, 5, 1.5); ctx.fill();
      ctx.fillStyle = '#d8b46b';
      ctx.fillRect(x + 11, y + 8, 2, 1);
    }
    ctx.restore();
  }

  function drawBalloon(text, x, headTop, isError = false) {
    text = translate(text);
    ctx.font = isError ? 'bold 12px system-ui, sans-serif' : '12px system-ui, sans-serif';
    const w = ctx.measureText(text).width + 18;
    const bx = clamp(x - w / 2, 4, W - w - 4);
    const by = Math.max(4, headTop - 32);
    ctx.fillStyle = isError ? 'rgba(255, 245, 245, 0.98)' : 'rgba(255, 255, 255, 0.95)';
    roundRect(bx, by, w, 24, 8);
    ctx.fill();
    ctx.strokeStyle = isError ? '#c62828' : '#333333';
    ctx.lineWidth = isError ? 1.5 : 1;
    ctx.stroke();

    const tipX = clamp(x, bx + 8, bx + w - 8);
    ctx.beginPath();
    ctx.moveTo(tipX - 5, by + 24);
    ctx.lineTo(tipX, by + 31);
    ctx.lineTo(tipX + 5, by + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isError ? '#b71c1c' : '#1d1d1f';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + w / 2, by + 12);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function drawJwHubBadge(x, y, size) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    roundRect(x + 2, y + 3, size, size, 10);
    ctx.fill();

    ctx.fillStyle = '#e67600';
    roundRect(x, y, size, size, 10);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    roundRect(x, y, size, size, 10);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.round(size * 0.34)}px system-ui, -apple-system, sans-serif`;
    ctx.fillText('JW', x + size * 0.52, y + size * 0.36);

    ctx.font = `bold ${Math.round(size * 0.22)}px system-ui, -apple-system, sans-serif`;
    ctx.fillText('.ORG', x + size * 0.54, y + size * 0.72);

    ctx.restore();
  }

  function drawInGameSpeechBubble() {
    const bRect = getBubbleRect();
    if (!bRect || !bRect.anchored) return;

    ctx.save();
    if (bRect.anchored) {
      const baseY = bRect.tailOnBottom ? bRect.y + bRect.h : bRect.y;
      const pointY = bRect.tailOnBottom ? baseY + 18 : baseY - 18;
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = '#526b96';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bRect.anchorX - 8, baseY);
      ctx.lineTo(bRect.anchorX, pointY);
      ctx.lineTo(bRect.anchorX + 8, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      roundRect(bRect.x + 2, bRect.y + 3, bRect.w, bRect.h, 10);
      ctx.fill();
      ctx.fillStyle = '#fffdf8';
      roundRect(bRect.x, bRect.y, bRect.w, bRect.h, 10);
      ctx.fill();
      ctx.strokeStyle = '#526b96';
      ctx.lineWidth = 2;
      roundRect(bRect.x, bRect.y, bRect.w, bRect.h, 10);
      ctx.stroke();

      if (bRect.showSpeaker) {
        ctx.fillStyle = '#2c5aa0';
        ctx.font = `bold ${bRect.isNarrow ? 12 : 14}px system-ui, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(translate(speechBubble.speaker), bRect.x + bRect.padX, bRect.y + 13);
        ctx.fillStyle = '#7a828e';
        ctx.textAlign = 'right';
        ctx.fillText('✕', bRect.x + bRect.w - 10, bRect.y + 13);
      }

      ctx.fillStyle = '#1d1d1f';
      ctx.font = `${bRect.fontSize}px system-ui, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const firstLineY = bRect.showSpeaker
        ? bRect.y + 29
        : bRect.y + bRect.h / 2 - ((bRect.lines.length - 1) * bRect.lineH) / 2;
      bRect.lines.forEach((line, i) => {
        ctx.fillText(line, bRect.x + bRect.padX, firstLineY + i * bRect.lineH);
      });
      ctx.restore();
      return;
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    roundRect(bRect.x + 3, bRect.y + 4, bRect.w, bRect.h, 12);
    ctx.fill();

    ctx.fillStyle = '#fffdf8';
    roundRect(bRect.x, bRect.y, bRect.w, bRect.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#2c5aa0';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawJwHubBadge(bRect.iconX, bRect.iconY, bRect.iconSize);
    const tailY = bRect.iconY + bRect.iconSize / 2;
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.moveTo(bRect.x, tailY - 7);
    ctx.lineTo(bRect.x - 10, tailY);
    ctx.lineTo(bRect.x, tailY + 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const padX = bRect.padX;
    const titleY = bRect.y + (bRect.isNarrow ? 12 : 15);
    ctx.fillStyle = '#2c5aa0';
    ctx.font = `bold ${bRect.isNarrow ? 12 : 14}px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(translate(speechBubble.speaker), bRect.x + padX, titleY);

    ctx.fillStyle = '#7a828e';
    ctx.font = `bold ${bRect.isNarrow ? 12 : 14}px system-ui, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText('✕', bRect.x + bRect.w - 10, titleY);

    ctx.fillStyle = '#1d1d1f';
    ctx.font = `${bRect.fontSize}px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    const firstLineY = bRect.y + (bRect.isNarrow ? 28 : 38);
    bRect.lines.forEach((line, i) => {
      ctx.fillText(line, bRect.x + padX, firstLineY + i * bRect.lineH);
    });
    ctx.restore();
  }

  function npcBalloon(n) {
    const id = currentStepId();
    if (!id) return null;
    if (n.role === 'publisher') {
      if (state.activeRole === 'helpdesk') return 'On the phone…';
      if (id === 'accessReview') return 'Waiting for access…';
      if (id === 'review' || id === 'coReview') return 'Waiting for approval…';
    }
    if (n.role === 'secretary' && id === 'coReview') return 'Sent to the circuit overseer';
    return null;
  }

  function drawQuestMarker(cx, top) {
    const yy = top - 16 + Math.sin(performance.now() / 250) * 4;
    ctx.fillStyle = '#f0c040';
    ctx.beginPath();
    ctx.arc(cx, yy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a5a00';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#3b2a00';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', cx, yy + 1);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function drawTalkMarker(cx, yFeet, now) {
    const y = yFeet - 70 + Math.sin(now / 220) * 2;
    ctx.save();
    ctx.fillStyle = 'rgba(35, 79, 135, .94)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('…', cx, y - 1);
    ctx.restore();
  }

  function drawDestination() {
    if (!autoPath || autoPath.cutscene) return;
    const p = autoPath.points[autoPath.points.length - 1];
    const r = 8 + Math.sin(performance.now() / 150) * 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 14, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawFocus(now) {
    if (!focus) return;
    if (now > focus.until) { focus = null; return; }
    const alpha = Math.min(1, (focus.until - now) / 400) * 0.6;
    const g = ctx.createRadialGradient(focus.x, focus.y, 50, focus.x, focus.y, 230);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${alpha})`);
    ctx.fillStyle = g;
    ctx.fillRect(cam.x, cam.y, VW, VH);
  }

  function drawFloaters(now) {
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      const p = (now - f.start) / 1400;
      if (p >= 1) { floaters.splice(i, 1); continue; }
      ctx.globalAlpha = 1 - p;
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#3b2a00';
      const text = translate(f.text);
      ctx.strokeText(text, f.x, f.y - p * 30);
      ctx.fillStyle = '#ffd54f';
      ctx.fillText(text, f.x, f.y - p * 30);
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    }
  }

  function drawClock(now) {
    if (!clockAnim) return;
    const p = Math.min(1, (now - clockAnim.start) / clockAnim.dur);
    const cx = VW / 2;
    const cy = HUD_H + VH / 2;
    ctx.fillStyle = 'rgba(10, 12, 20, 0.6)';
    ctx.fillRect(0, HUD_H, VW, VH);
    ctx.fillStyle = '#fdf8ec';
    ctx.beginPath(); ctx.arc(cx, cy, 70, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58);
      ctx.lineTo(cx + Math.cos(a) * 66, cy + Math.sin(a) * 66);
      ctx.stroke();
    }
    const hand = (angle, len, width) => {
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
      ctx.stroke();
    };
    hand(-Math.PI / 2 + (2 / 12) * Math.PI * 2 + p * (Math.PI / 12), 32, 5);
    hand(-Math.PI / 2 + p * Math.PI, 52, 3);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(translate('30 minutes later…'), cx, cy - 92);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(translate(p > 0.85 ? 'The lock has ended. Log in again.' : 'Waiting for the lock to end'), cx, cy + 100);
    ctx.textAlign = 'left';
    const ticks = Math.floor(p * 10);
    if (ticks > clockAnim.ticks) { clockAnim.ticks = ticks; SFX.tick(); }
    if (p >= 1) {
      const done = clockAnim.done;
      clockAnim = null;
      done();
    }
  }

  // Shrinks text with an ellipsis until it fits in maxW (uses the current ctx.font).
  function fitText(text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    let t = text;
    while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return t.trimEnd() + '…';
  }

  let hintButtonRect = null;

  function drawHUD(role, target) {
    const id = currentStepId();
    const step = id ? STEPS[id] : null;
    const flow = flowSequence();
    const doneCount = flow.filter(sid => state.done[sid]).length;
    const compact = VW < 480;

    ctx.fillStyle = '#1c1f26';
    ctx.fillRect(0, 0, VW, HUD_H);

    // Two status cards share the full width: character on the left, quest progress on the right.
    const cardY = 6, cardH = 50, gap = 8;
    const leftW = Math.floor((VW - 12 - gap) * (compact ? 0.42 : 0.34));
    const qx = 6 + leftW + gap;
    const qw = VW - 6 - qx;

    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(6, cardY, leftW, cardH, 10);
    ctx.fill();
    ctx.fillStyle = ROLE_COLOR[role];
    ctx.beginPath();
    ctx.arc(26, cardY + cardH / 2, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f0c040';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = role === 'secretary' ? '#1c1f26' : '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${level()}`, 26, cardY + cardH / 2 + 5);
    ctx.textAlign = 'left';
    const nameX = 48;
    const nameW = leftW - (nameX - 6) - 8;
    let roleText = translate(ROLE_LABEL[role]);
    if (compact) roleText = roleText.replace(/\s*\(.*\)\s*$/, '');
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(fitText(roleText, nameW), nameX, cardY + 21);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#cfd8e3';
    ctx.fillText(fitText(translate(`Lv ${level()} · ${state.xp} XP`), nameW), nameX, cardY + 40);

    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(qx, cardY, qw, cardH, 10);
    ctx.fill();
    ctx.fillStyle = '#f0c040';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(fitText(translate(`[QUEST] ${step ? step.title : 'Complete'}`), qw - 20), qx + 10, cardY + 21);
    const countText = `${doneCount}/${flow.length}`;
    ctx.font = 'bold 12px system-ui, sans-serif';
    const countW = ctx.measureText(countText).width;
    const barW = Math.max(36, qw - 20 - countW - 10);
    const barY = cardY + 31;
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    roundRect(qx + 10, barY, barW, 9, 4.5);
    ctx.fill();
    if (doneCount > 0) {
      ctx.fillStyle = '#7bd389';
      roundRect(qx + 10, barY, Math.max(9, barW * (doneCount / flow.length)), 9, 4.5);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillText(countText, qx + 10 + barW + 10, barY + 9);

    drawObjectivePanel(!!step, target);
  }

  let lastObjectiveText = null;
  let objectiveChangedAt = 0;

  function drawObjectivePanel(canHint, target) {
    const compact = VW < 480;
    const panelW = VW - 12;
    const panelH = 48;
    const x = 6;
    const y = 62;
    ctx.save();
    ctx.fillStyle = 'rgba(35, 48, 66, 0.96)';
    roundRect(x, y, panelW, panelH, 11);
    ctx.fill();
    // The border pulses briefly whenever the objective text changes.
    const message = translate(instructionText || 'Explore the village and follow your quest.');
    const nowMs = performance.now();
    if (message !== lastObjectiveText) {
      if (lastObjectiveText !== null) objectiveChangedAt = nowMs;
      lastObjectiveText = message;
    }
    const pulse = Math.max(0, 1 - (nowMs - objectiveChangedAt) / 1600);
    const wave = pulse * (0.5 + 0.5 * Math.sin((nowMs - objectiveChangedAt) / 110));
    ctx.strokeStyle = `rgba(255, 214, 90, ${0.72 + 0.28 * wave})`;
    ctx.lineWidth = 1 + 2.5 * wave;
    ctx.stroke();
    ctx.fillStyle = '#f0c040';
    roundRect(x + 8, y + 8, 3, panelH - 16, 2);
    ctx.fill();

    const badgeSize = compact ? 28 : 32;
    drawJwHubBadge(x + 18, y + (panelH - badgeSize) / 2, badgeSize);

    const hintSize = 34;
    hintButtonRect = canHint ? { x: x + panelW - hintSize - 10, y: y + (panelH - hintSize) / 2, size: hintSize } : null;
    const textX = x + badgeSize + 32;
    // Direction and distance to the next place get their own slot beside the text.
    const station = target && STATIONS[target];
    let distance = 0;
    if (state.insideHome && station && stationVisible(target)) {
      const dx = station.rect.x + station.rect.w / 2 - state.pos.x;
      const dy = station.rect.y + station.rect.h / 2 - state.pos.y;
      distance = Math.hypot(dx, dy) / T;
    }
    const showDistance = distance >= 1.5;
    const textW = panelW - badgeSize - 44 - (canHint ? hintSize + 10 : 0) - (showDistance ? 52 : 0);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Longest font that fits the message in two lines.
    const maxLines = 2;
    let size = compact ? 14 : 16;
    let lines;
    for (;;) {
      ctx.font = `${size}px system-ui, sans-serif`;
      lines = wrapLines(message, textW);
      if (lines.length <= maxLines || size <= 10) break;
      size -= 1;
    }
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = fitText(lines[maxLines - 1] + ' …', textW);
    }
    const lineH = Math.round(size * 1.2);
    const top = y + (panelH - lines.length * lineH) / 2;
    ctx.fillStyle = '#f4f6fa';
    // Highlight the target place name in yellow.
    let hs = -1, he = -1;
    const curId = currentStepId();
    const candidates = [station && station.label, curId && STEPS[curId].title]
      .filter(Boolean).map(t => translate(t)).sort((p, q) => q.length - p.length);
    for (const label of candidates) {
      const at = message.toLowerCase().indexOf(label.toLowerCase());
      if (at >= 0) { hs = at; he = at + label.length; break; }
    }
    let offset = 0;
    lines.forEach((line, i) => {
      const ly = top + lineH * (i + 0.5);
      const a = Math.max(hs, offset), b = Math.min(he, offset + line.length);
      if (hs >= 0 && a < b && !line.endsWith('…')) {
        const pre = line.slice(0, a - offset), mid = line.slice(a - offset, b - offset), post = line.slice(b - offset);
        const preW = ctx.measureText(pre).width;
        ctx.fillStyle = '#f4f6fa';
        ctx.fillText(pre, textX, ly);
        ctx.font = `bold ${size}px system-ui, sans-serif`;
        ctx.fillStyle = '#ffd23f';
        ctx.fillText(mid, textX + preW, ly);
        const midW = ctx.measureText(mid).width;
        ctx.font = `${size}px system-ui, sans-serif`;
        ctx.fillStyle = '#f4f6fa';
        ctx.fillText(post, textX + preW + midW, ly);
      } else {
        ctx.fillStyle = '#f4f6fa';
        ctx.fillText(line, textX, ly);
      }
      offset += line.length + 1;
    });

    // Direction arrow and distance to the next place (inside the village only).
    if (showDistance) {
      const ddx = station.rect.x + station.rect.w / 2 - state.pos.x;
      const ddy = station.rect.y + station.rect.h / 2 - state.pos.y;
      const right = (hintButtonRect ? hintButtonRect.x : x + panelW - 10) - 8;
      const cy = y + panelH / 2;
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffd23f';
      const txt = `${Math.round(distance)} m`;
      ctx.fillText(txt, right, cy);
      const tw = ctx.measureText(txt).width;
      ctx.save();
      ctx.translate(right - tw - 11, cy);
      ctx.rotate(Math.atan2(ddy, ddx));
      ctx.beginPath();
      ctx.moveTo(6, 0); ctx.lineTo(-4, -5); ctx.lineTo(-1.5, 0); ctx.lineTo(-4, 5); ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.textAlign = 'left';
    }

    if (hintButtonRect) {
      const r = hintButtonRect;
      ctx.fillStyle = 'rgba(240, 192, 64, 0.18)';
      ctx.beginPath(); ctx.arc(r.x + r.size / 2, r.y + r.size / 2, r.size / 2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(240, 192, 64, 0.8)';
      ctx.stroke();
      // Light bulb icon drawn as vectors so it looks the same on every platform.
      const cx = r.x + r.size / 2, cy = r.y + r.size / 2;
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.arc(cx, cy - 2, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a227';
      roundRect(cx - 3.5, cy + 4, 7, 3, 1.5); ctx.fill();
      roundRect(cx - 2.5, cy + 8, 5, 2.5, 1.2); ctx.fill();
      ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx - 1, cy - 3, 4, Math.PI * 1.1, Math.PI * 1.55); ctx.stroke();
    }
    ctx.restore();
  }

  // Big "new mission" call-out drawn straight over the playfield whenever the objective changes.
  const MISSION_MS = 4000;
  const MISSION_FONT = '"Luckiest Guy", "Comic Sans MS", system-ui, sans-serif';
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let missionText = '';
  let missionElapsed = 0;
  let missionFrameAt = 0;
  if (document.fonts) document.fonts.load(`32px ${MISSION_FONT}`).catch(() => {});

  function drawMissionBanner(now) {
    const delta = Math.min(100, now - missionFrameAt);
    missionFrameAt = now;
    // The countdown only runs while nothing else is covering the playfield.
    const covered = !$('#language-screen').hidden || isModalOpen() || clockAnim || gateTransition;

    if (resultBanner) {
      if (covered) return;
      const { text, stars, done } = resultBanner;
      resultBanner.elapsed += delta;
      if (resultBanner.elapsed >= MISSION_MS) {
        resultBanner = null;
        missionText = ''; // announce the next mission, even if its text repeats
        done();
        return;
      }
      drawBanner(stars ? translate('Chapter complete!') : '', translate(text), stars, resultBanner.elapsed);
      return;
    }

    const message = translate(instructionText);
    if (message !== missionText) {
      missionText = message;
      missionElapsed = 0;
    }
    if (covered || !message || missionElapsed >= MISSION_MS) return;
    missionElapsed += delta;
    drawBanner(translate('NEW MISSION!'), message, 0, missionElapsed);
  }

  // Outlined text straight on the playfield: optional stars, optional heading, then the message.
  function drawBanner(title, message, stars, elapsed) {
    const compact = VW < 480;
    const titleSize = compact ? 22 : 28;
    const size = compact ? 30 : 42;
    const starSize = compact ? 52 : 72;
    // Pop in with a small overshoot, then fade away at the end.
    const t = Math.min(1, elapsed / 350) - 1;
    const scale = reducedMotionQuery.matches ? 1 : 1 + 2.7 * t * t * t + 1.7 * t * t;
    const alpha = clamp(Math.min(elapsed / 150, (MISSION_MS - elapsed) / 400), 0, 1);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1c1f26';
    ctx.font = `${size}px ${MISSION_FONT}`;
    const lines = wrapLines(message, VW - 56);
    const lineH = size * 1.15;
    const starsH = stars ? starSize * 1.2 : 0;
    const titleH = title ? titleSize * 1.4 : 0;
    const blockH = starsH + titleH + lines.length * lineH;
    // Slightly above the middle, so the character stays visible.
    ctx.translate(VW / 2, HUD_H + VH * 0.34);
    ctx.scale(scale, scale);
    const write = (text, x, y, fontSize, color) => {
      ctx.font = `${fontSize}px ${MISSION_FONT}`;
      ctx.lineWidth = fontSize * 0.24;
      ctx.strokeText(text, x, y);
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
    };
    let top = -blockH / 2;
    if (stars) {
      for (let i = 0; i < 3; i++) {
        write('★', (i - 1) * starSize, top + starsH / 2, starSize, i < stars ? '#ffd23f' : '#8b93a1');
      }
      top += starsH;
    }
    if (title) {
      write(title, 0, top + titleSize / 2, titleSize, '#ffd23f');
      top += titleH;
    }
    lines.forEach((line, i) => write(line, 0, top + lineH * (i + 0.5), size, '#ffffff'));
    ctx.restore();
  }

  function drawEntryScene(now) {
    const height = CANVAS_H;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#a9d9ef');
    sky.addColorStop(0.58, '#e4efcf');
    sky.addColorStop(0.59, '#77ad56');
    sky.addColorStop(1, '#527e3e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VW, height);

    ctx.fillStyle = 'rgba(255,255,255,.4)';
    ctx.beginPath(); ctx.ellipse(VW * .2, height * .19, 58, 20, -.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(VW * .25, height * .18, 42, 16, .08, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b9a4e';
    ctx.beginPath(); ctx.ellipse(VW * .08, height * .59, VW * .42, height * .18, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(VW * .94, height * .57, VW * .4, height * .2, 0, Math.PI, Math.PI * 2); ctx.fill();

    const path = ctx.createLinearGradient(0, height * .55, 0, height);
    path.addColorStop(0, '#dec99b'); path.addColorStop(1, '#bba477');
    ctx.fillStyle = path;
    ctx.beginPath();
    ctx.moveTo(VW * .39, height * .48); ctx.lineTo(VW * .61, height * .48);
    ctx.lineTo(VW * .86, height); ctx.lineTo(VW * .14, height); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,249,225,.48)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(VW * .42, height * .52); ctx.lineTo(VW * .25, height); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(VW * .58, height * .52); ctx.lineTo(VW * .75, height); ctx.stroke();

    // The entrance plaza has only the account pavilion and the gate.
    const kioskX = VW * .24, kioskY = height * .42;
    ctx.fillStyle = 'rgba(30,45,26,.22)';
    ctx.beginPath(); ctx.ellipse(kioskX, kioskY + 48, 62, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f3e7ca'; ctx.fillRect(kioskX - 42, kioskY - 8, 84, 50);
    ctx.fillStyle = '#a94d36'; ctx.beginPath(); ctx.moveTo(kioskX - 50, kioskY - 8); ctx.lineTo(kioskX, kioskY - 39); ctx.lineTo(kioskX + 50, kioskY - 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7d3828'; ctx.fillRect(kioskX - 8, kioskY + 15, 16, 27);
    const plaqueX = kioskX + Math.min(82, VW * .22);
    const plaqueY = kioskY + 51;
    const plaqueW = Math.min(136, Math.max(96, VW * .17));
    ctx.save();
    ctx.translate(plaqueX, plaqueY);
    ctx.rotate(-0.045);
    // A small flat plaque resting on the pavement beside the registration kiosk.
    ctx.fillStyle = 'rgba(35, 30, 22, .28)';
    ctx.beginPath(); ctx.ellipse(2, 8, plaqueW * .49, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#704b32';
    ctx.beginPath();
    ctx.moveTo(-plaqueW / 2, -9); ctx.lineTo(plaqueW / 2 - 3, -15);
    ctx.lineTo(plaqueW / 2, 6); ctx.lineTo(-plaqueW / 2 + 3, 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f5e8c9';
    ctx.beginPath();
    ctx.moveTo(-plaqueW / 2 + 4, -7); ctx.lineTo(plaqueW / 2 - 7, -11);
    ctx.lineTo(plaqueW / 2 - 5, 3); ctx.lineTo(-plaqueW / 2 + 6, 8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, .55)'; ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#61432e';
    ctx.font = `bold ${VW < 480 ? 8 : 9}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(translate('Account Registration Desk'), 0, 0, plaqueW - 16);
    ctx.restore();

    const gx = VW * .73, gy = height * .44;
    const opening = gateOpeningAmount(now);
    const gateWidth = VW * .22;
    ctx.fillStyle = 'rgba(20,28,23,.28)';
    ctx.beginPath(); ctx.ellipse(gx, gy + 61, gateWidth * .75, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#715538'; ctx.fillRect(gx - gateWidth / 2, gy - 24, gateWidth, 86);
    ctx.fillStyle = '#d6bc7e'; ctx.fillRect(gx - gateWidth / 2 + 7, gy - 15, gateWidth - 14, 69);
    ctx.fillStyle = '#344b3b'; ctx.fillRect(gx - gateWidth / 2 + 15, gy - 7, gateWidth - 30, 61);
    ctx.fillStyle = '#80603a';
    const leafW = (gateWidth - 32) / 2;
    ctx.save(); ctx.translate(gx - 16, gy + 53); ctx.rotate(-opening * .85); ctx.fillRect(-leafW, -60, leafW, 60); ctx.restore();
    ctx.save(); ctx.translate(gx + 16, gy + 53); ctx.rotate(opening * .85); ctx.fillRect(0, -60, leafW, 60); ctx.restore();
    // Illuminated LOG IN marquee mounted above the entrance gate.
    const marqueeW = Math.min(154, Math.max(92, gateWidth * .9));
    const marqueeY = gy - 54;
    ctx.save();
    ctx.shadowColor = 'rgba(87, 255, 225, .8)';
    ctx.shadowBlur = 13;
    ctx.fillStyle = '#182c2d';
    roundRect(gx - marqueeW / 2, marqueeY, marqueeW, 23, 5); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#b4c8ad'; ctx.lineWidth = 2;
    roundRect(gx - marqueeW / 2, marqueeY, marqueeW, 23, 5); ctx.stroke();
    ctx.fillStyle = '#9affed';
    ctx.font = `900 ${VW < 480 ? 11 : 14}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = '#4fffe1'; ctx.shadowBlur = 10;
    ctx.fillText('LOG IN', gx, marqueeY + 12, marqueeW - 12);
    ctx.restore();
    if (opening > 0) {
      const glow = ctx.createRadialGradient(gx, gy + 10, 2, gx, gy + 10, gateWidth * (0.4 + opening));
      glow.addColorStop(0, `rgba(255,244,194,${0.72 * (1 - opening * .35)})`);
      glow.addColorStop(1, 'rgba(255,220,130,0)');
      ctx.fillStyle = glow; ctx.fillRect(gx - gateWidth, gy - 55, gateWidth * 2, 145);
    }

    ctx.fillStyle = 'rgba(51,39,24,.78)';
    roundRect(VW * .5 - 145, 14, 290, 54, 13); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(translate('Welcome to the entrance plaza'), VW / 2, 38);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(translate(state.done.create ? 'Sign in at the gate to enter the Home Page.' : 'Create an account, then sign in at the gate.'), VW / 2, 56);

    drawCharacter(state.activeRole, VW / 2, height * .84, { facing: 'up', t: now, seed: 0 });
    ctx.textAlign = 'left';
  }

  function draw() {
    const now = performance.now();
    const hot = hotColor();
    const target = targetStation();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, HUD_H, VW, VH);
    ctx.clip();
    ctx.translate(-Math.round(cam.x), HUD_H - Math.round(cam.y));
    drawTerrain(hot, target);
    drawDestination();

    const ambientConversations = state.insideHome && state.activeRole === 'publisher' ? [
      { role: 'secretary', partner: 'villager1', x: 440, y: 300 },
      { role: 'overseer', partner: 'villager2', x: 920, y: 300 }
    ] : [];
    const publisherSad = state.app?.status === 'disapproved';
    const conversationFor = role => ambientConversations.find(c => c.role === role);
    const people = (state.insideHome ? state.npcs : []).map((n, i) => {
      const conversation = conversationFor(n.role);
      const sad = n.role === 'publisher' && publisherSad;
      return {
        role: n.role, x: n.x, y: n.y, npc: n,
        anim: {
          facing: sad ? 'down' : (conversation ? 'right' : (n.facing || 'down')),
          t: now, seed: i + 1, sad,
          celebrating: n.role === 'publisher' && !sad && now < celebrateUntil
        }
      };
    });
    for (const [i, conversation] of ambientConversations.entries()) {
      const parked = state.npcs.find(n => n.role === conversation.role);
      const x = parked ? parked.x : conversation.x;
      const y = parked ? parked.y : conversation.y;
      if (!parked) people.push({
        role: conversation.role, x, y,
        anim: { facing: 'right', t: now, seed: 20 + i }
      });
      people.push({
        role: conversation.partner, x: x + 36, y, anim: { facing: 'left', t: now, seed: 22 + i }
      });
    }
    if (state.insideHome) wanderers.forEach((w, i) => people.push({
        role: w.role, x: w.x, y: w.y, wanderer: w,
        anim: { facing: w.facing, walking: w.walking, phase: w.phase, t: now, seed: i + 5 }
      }));
    if (state.insideHome) people.push({
      role: 'secretary', x: 565, y: 285,
      anim: { facing: 'left', t: now, seed: 31 }
    });
    people.push({
      role: state.activeRole, x: state.pos.x, y: state.pos.y, isPlayer: true,
      anim: {
        facing: state.activeRole === 'publisher' && publisherSad ? 'down' : motion.facing,
        walking: motion.walking, phase: motion.phase, t: now, seed: 0,
        sad: state.activeRole === 'publisher' && publisherSad,
        celebrating: state.activeRole === 'publisher' && !publisherSad && now < celebrateUntil
      }
    });
    people.sort((a, b) => a.y - b.y);
    for (const p of people) drawCharacter(p.role, p.x, p.y, p.anim);

    // The raised login marquee is a foreground overhead element: characters
    // pass beneath it, while the sign itself never blocks movement.
    drawLoginMarquee(STATIONS.login.rect);

    // The Home Page board is a foreground layer, so characters crossing the
    // open space between its supports are visibly underneath the sign.
    if (state.insideHome && state.accessLinked) {
      drawAreaPlaques({ onlyHome: true });
    }

    const near = !state.insideHome || isModalOpen() ? null : nearestWanderer();
    for (const p of people) {
      if (p.role === 'publisher' && now < celebrateUntil && !wrongAlert) {
        drawBalloon('Application approved!', p.x, p.y - 62);
      } else if (p.npc) {
        const text = npcBalloon(p.npc);
        if (text) drawBalloon(text, p.x, p.y - 62);
      } else if (p.wanderer && p.wanderer === near && !wrongAlert) {
        drawTalkMarker(p.x, p.y, now);
      }
    }

    drawFloaters(now);
    drawFocus(now);
    ctx.restore();

    drawClock(now);
    drawHUD(state.activeRole, target);
    if (!isModalOpen() && !clockAnim && !resultBanner) {
      drawInGameSpeechBubble();
    }
    drawMissionBanner(now);
  }

  // ============================================================
  // 12. PANEL
  // ============================================================
  function refresh() {
    const id = currentStepId();
    const step = id ? STEPS[id] : null;
    const target = targetStation();
    const awaitingRoleSelection = !!step && (step.viaPhone
      ? state.helpDeskCalled && state.activeRole !== 'helpdesk'
      : step.role !== state.activeRole);
    // Keep the playfield in view when a different role is required; do not auto-open the chapter panel.
    syncInstructionBubble();
    $('#chapter').textContent = translate(step
      ? `Chapter ${step.chapter}: ${CHAPTER_TITLES[step.chapter]}`
      : 'Training complete');
    $('#goal').textContent = translate(!step
      ? 'You finished every chapter! Open the Notice Board to review what you learned.'
      : step.viaPhone && state.helpDeskCalled && state.activeRole !== 'helpdesk'
        ? 'The Help Desk is ready. Select Help Desk using the character buttons, then walk to the computer.'
      : step.viaPhone && state.activeRole === 'helpdesk'
        ? 'Walk to the Computer to process the request.'
        : step.goal);
    const wrongRole = !!step && !step.viaPhone && step.role !== state.activeRole;
    $('#where').textContent = translate(!target ? ''
      : (wrongRole
        ? `Switch to ${ROLE_LABEL[step.role]} first, then head to: ${STATIONS[target].label}`
        : step?.viaPhone && state.helpDeskCalled && state.activeRole !== 'helpdesk'
          ? `Select ${ROLE_LABEL.helpdesk} below, then head to: ${STATIONS.helpdeskPhone.label}`
        : `Next stop: ${STATIONS[target].label}`));

    const roleButtons = MEDAL_ROLES.map((role, i) => {
      const active = role === state.activeRole;
      const needed = !!step && step.role === role && (!step.viaPhone || state.helpDeskCalled);
      const parked = state.npcs.some(n => n.role === role);
      const label = ROLE_LABEL[role];
      const pt = language === 'pt-BR';
      const fullLabels = pt
        ? { publisher: playerName(), secretary: 'Secretário', overseer: 'Sup. Circuito', helpdesk: 'Help Desk Betel' }
        : { publisher: playerName(), secretary: 'Secretary', overseer: 'Circuit Ov.', helpdesk: 'Bethel Help Desk' };
      const shortLabels = pt
        ? { publisher: playerName(), secretary: 'Sec.', overseer: 'SC', helpdesk: 'Suporte' }
        : { publisher: playerName(), secretary: 'Sec', overseer: 'CO', helpdesk: 'Helpdesk' };
      const status = translate(active ? 'Playing now' : (needed ? 'Needed for the next step' : (parked ? 'Waiting on the map' : 'Not on the map yet')));
      const avatarColors = {
        publisher: selectedCharacter === 'sofia'
          ? ['#4a3027', '#b64f83', '#e0b48a']
          : ['#5a3b22', '#d12d35', '#e0b48a'],
        secretary: ['#8d8f93', '#f4f4f4', '#e0b48a'],
        overseer: ['#5b5f66', '#262b38', '#e0b48a'],
        helpdesk: ['#4a2c1d', '#8e5bb5', '#e0b48a'],
        villager1: ['#2b1d14', '#e07a5f', '#e0b48a'],
        villager2: ['#1d1410', '#81b29a', '#a8754f'],
        villager3: ['#8a5a2b', '#f2cc8f', '#e0b48a']
      };
      const [hairColor, shirtColor, skinColor] = avatarColors[role] || ['#34251c', '#668b75', '#e0b48a'];
      const button = (compact) => {
        const buttonLabel = compact ? shortLabels[role] : fullLabels[role];
        const btn = h('button', {
          class: `role-btn${needed && !active ? ' needed' : ''}${active && performance.now() - roleSwitchedAt < 1400 ? ' just-switched' : ''}`, type: 'button', 'aria-pressed': String(active),
          'aria-label': `${i + 1}. ${label}: ${status}`,
          onclick: () => switchCharacter(role)
        });
        btn.append(
          h('span', { class: 'role-avatar', 'data-role': role, 'data-character': role === 'publisher' ? selectedCharacter : role, style: `--avatar-hair:${hairColor};--avatar-shirt:${shirtColor};--avatar-skin:${skinColor}`, 'aria-hidden': 'true' },
            h('span', { class: 'role-avatar-hair' }),
            h('span', { class: 'role-avatar-head' }),
            h('span', { class: 'role-avatar-body' }),
            h('span', { class: 'role-avatar-shirt' }),
            h('span', { class: 'role-avatar-tie' })),
          h('span', { class: 'role-name' }, compact ? buttonLabel : `${i + 1}. ${buttonLabel}`, h('small', {}, status))
        );
        return btn;
      };
      return [button(false), button(true)];
    });
    $('#roles').replaceChildren(...roleButtons.map(buttons => buttons[0]));
    $('#mobile-roles').replaceChildren(...roleButtons.map(buttons => buttons[1]));
    $('#score').textContent = translate(`XP ${state.xp} · Level ${level()} · Medals ${state.medals.length}/4`);
    $('#hint-btn').disabled = !step;

    const items = flowSequence().map(sid => {
      const done = !!state.done[sid];
      const cls = done ? 'done' : (sid === id ? 'current' : '');
      const stars = done && state.stars[STEPS[sid].chapter] && sid === lastStepOfChapter(STEPS[sid].chapter)
        ? ` ${starText(state.stars[STEPS[sid].chapter])}` : '';
      return h('li', { class: cls }, (done ? '✔ ' : '') + STEPS[sid].title + stars);
    });
    if (state.detour) {
      items.push(h('li', { class: 'current' }, STEPS[state.detour].title));
    }
    $('#progress').replaceChildren(...items);
    syncSceneControls();
  }

  function lastStepOfChapter(ch) {
    const ids = flowSequence().filter(id => STEPS[id].chapter === ch);
    return ids[ids.length - 1];
  }

  let lastFrame = performance.now();
  function loop() {
    const now = performance.now();
    let budget = Math.min(30, (now - lastFrame) / (1000 / 60));
    lastFrame = now;
    while (budget > 0) {
      dt = Math.min(3, budget);
      update();
      updateCamera(false);
      budget -= dt;
    }
    updateQuickInteractButton();
    draw();
    requestAnimationFrame(loop);
  }

  // ============================================================
  // 13. START
  // ============================================================
  updateSoundButton();
  applyPortraitLayout(false);
  refresh();
  let introSelectedCharacter = null;

  function setIntroCopy() {
    const pt = language === 'pt-BR';
    $('#language-title').textContent = pt ? 'Escolha o idioma' : 'Choose your language';
    $('#language-description').textContent = pt
      ? 'Selecione o idioma e depois escolha seu personagem.'
      : 'Select a language, then choose your character.';
    $('#character-title').textContent = pt ? 'Com quem você vai jogar?' : 'Who would you like to play as?';
    $('#character-description').textContent = pt
      ? 'Escolha quem vai acompanhar você nesta aventura.'
      : 'Choose who will join you on this adventure.';
    $('#pedrinho-choice-name').textContent = pt ? 'Pedrinho' : 'Caleb';
    $('#sofia-choice-name').textContent = pt ? 'Sofia' : 'Sophia';
    $('#character-back').textContent = pt ? 'Voltar' : 'Back';
    $('#character-start').textContent = pt ? 'Começar jogo' : 'Start game';
    document.querySelector('[data-character="pedrinho"] svg').setAttribute('aria-label', pt ? 'Avatar do Pedrinho' : 'Caleb avatar');
    document.querySelector('[data-character="sofia"] svg').setAttribute('aria-label', pt ? 'Avatar da Sofia' : 'Sophia avatar');
  }

  function openCharacterStep() {
    introSelectedCharacter = null;
    document.querySelectorAll('[data-character]').forEach(button => button.setAttribute('aria-pressed', 'false'));
    $('#character-start').disabled = true;
    $('#language-step').hidden = true;
    $('#character-step').hidden = false;
    $('#language-screen').setAttribute('aria-labelledby', 'character-title');
    $('#language-screen').hidden = false;
  }

  function chooseLanguage(value, remember) {
    language = value;
    window.JWHubI18n.setLanguage(language);
    document.documentElement.lang = language;
    setIntroCopy();
    openCharacterStep();
    if (remember) {
      try { localStorage.setItem(LANGUAGE_KEY, language); } catch (e) { /* storage unavailable */ }
    }
  }

  function startGameWithCharacter(value, remember) {
    selectedCharacter = value === 'sofia' ? 'sofia' : 'pedrinho';
    if (PERSON_RECORDS[0]) PERSON_RECORDS[0].name = `${playerName()} Test`;
    window.JWHubI18n.setLanguage(language);
    window.JWHubI18n.setCharacter(selectedCharacter);
    document.documentElement.lang = language;
    $('#language-screen').hidden = true;
    translateStaticText();
    document.title = translate('JW Hub Applications Training');
    updateSoundButton();
    refresh();
    syncSceneControls();
    if (remember) {
      try { localStorage.setItem(CHARACTER_KEY, selectedCharacter); } catch (e) { /* storage unavailable */ }
    }
  }

  document.querySelectorAll('[data-language]').forEach(button => {
    button.addEventListener('click', () => chooseLanguage(button.dataset.language, true));
  });
  document.querySelectorAll('[data-character]').forEach(button => {
    button.addEventListener('click', () => {
      introSelectedCharacter = button.dataset.character;
      document.querySelectorAll('[data-character]').forEach(option => {
        option.setAttribute('aria-pressed', String(option === button));
      });
      $('#character-start').disabled = false;
    });
  });
  $('#character-back').addEventListener('click', () => {
    $('#character-step').hidden = true;
    $('#language-step').hidden = false;
    $('#language-screen').setAttribute('aria-labelledby', 'language-title');
  });
  $('#character-start').addEventListener('click', () => {
    if (introSelectedCharacter) startGameWithCharacter(introSelectedCharacter, true);
  });

  let savedLanguage = null;
  let savedCharacter = null;
  try {
    savedLanguage = localStorage.getItem(LANGUAGE_KEY);
    savedCharacter = localStorage.getItem(CHARACTER_KEY);
  } catch (e) { /* storage unavailable */ }
  if (savedLanguage === 'en' || savedLanguage === 'pt-BR') {
    language = savedLanguage;
    window.JWHubI18n.setLanguage(language);
    document.documentElement.lang = language;
    setIntroCopy();
    if (savedCharacter === 'pedrinho' || savedCharacter === 'sofia') {
      startGameWithCharacter(savedCharacter, false);
    } else {
      openCharacterStep();
    }
  }
  syncSceneControls();
  requestAnimationFrame(loop);
})();
