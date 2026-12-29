/* CareerCompass — Editorial Career Guidance Portal (Vanilla JS SPA) */
(() => {
  const state = {
    view: 'home',
    streams: [],
    aptitudeLinks: [],
    scholarships: [],
    courseAlerts: [],
    placementDrives: [],
    quizQuestions: [],
    stats: {},
    currentUser: null,
    myInquiries: [],
    // Filters / UI state
    careerCategory: 'All',
    selectedStreamId: 'engineering-cs',
    aptitudeStreamId: 'engineering-cs',
    scholarshipQuery: '',
    scholarshipStream: 'all',
    scholarshipCategory: 'all',
    scholarshipStatus: 'all',
    placementsTab: 'courses',
    placementStream: 'all',
    // Quiz state
    quizStreamFilter: 'engineering-cs',
    quizAnswers: {},
    quizResult: null,
    // Admin state
    adminData: null,
    adminTab: 'overview',
    adminStudentQuery: '',
    adminStudentStream: 'all',
    // Auth token (also sent as HttpOnly cookie)
    token: localStorage.getItem('cc_token') || ''
  };

  // ---------------- HELPERS ----------------
  function esc(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(u) {
    try {
      const parsed = new URL(u);
      return (parsed.protocol === 'http:' || parsed.protocol === 'https:') ? parsed.href : '#';
    } catch {
      return '#';
    }
  }

  function getStream(id) {
    return state.streams.find(s => s.id === id);
  }

  function streamShort(id) {
    if (id === 'all') return 'All Streams';
    const s = getStream(id);
    return s ? s.shortName : id;
  }

  function daysUntil(dateStr) {
    if (!dateStr) return 999;
    const target = new Date(`${dateStr}T23:59:59`);
    const now = new Date();
    return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  }

  function formatDate(dateStr) {
    if (!dateStr) return 'Rolling';
    const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function iconSvg(name, size = 18) {
    const paths = {
      code: '<polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline>',
      cpu: '<rect x="4" y="4" width="16" height="16" rx="2"></rect><rect x="9" y="9" width="6" height="6"></rect><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"></path>',
      compass: '<circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>',
      heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>',
      scale: '<path d="M12 3v18"></path><path d="M5 7h14"></path><path d="M3 13l2-6 2 6a2 2 0 0 1-4 0z"></path><path d="M17 13l2-6 2 6a2 2 0 0 1-4 0z"></path>',
      chart: '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>',
      layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>',
      shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>',
      ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line>',
      bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>',
      arrow: '<line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>',
      plus: '<line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line>',
      bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path>'
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.compass}</svg>`;
  }

  function toast(msg, type = 'info') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    document.getElementById('toastRegion').appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  async function api(url, opts = {}) {
    const headers = { ...(opts.headers || {}) };
    if (opts.body && !(opts.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    const res = await fetch(url, {
      ...opts,
      headers,
      credentials: 'same-origin'
    });
    if (res.status === 204) return null;
    const isJson = (res.headers.get('content-type') || '').includes('application/json');
    const data = isJson ? await res.json() : await res.text();
    if (!res.ok) {
      throw new Error((data && data.error) || `Request failed (${res.status})`);
    }
    return data;
  }

  async function loadBootstrap() {
    const data = await api('/api/bootstrap');
    state.streams = data.streams;
    state.aptitudeLinks = data.aptitudeLinks;
    state.scholarships = data.scholarships;
    state.courseAlerts = data.courseAlerts;
    state.placementDrives = data.placementDrives;
    state.quizQuestions = data.quizQuestions;
    state.stats = data.stats;
    state.currentUser = data.currentUser;
    if (state.currentUser && state.currentUser.streamId) {
      state.selectedStreamId = state.currentUser.streamId;
      state.aptitudeStreamId = state.currentUser.streamId;
      state.quizStreamFilter = state.currentUser.streamId;
    }
    updateHeaderAuth();
  }

  async function loadAdminData() {
    const data = await api('/api/admin/overview');
    state.adminData = data;
    state.scholarships = data.scholarships;
    state.courseAlerts = data.courseAlerts;
    state.placementDrives = data.placementDrives;
    state.aptitudeLinks = data.aptitudeLinks;
  }

  async function loadMe() {
    if (!state.currentUser) return;
    try {
      const data = await api('/api/auth/me');
      state.currentUser = data.user;
      state.myInquiries = data.inquiries || [];
    } catch {
      state.currentUser = null;
      state.token = '';
      localStorage.removeItem('cc_token');
    }
  }

  // ---------------- NAVIGATION ----------------
  function setView(view, opts = {}) {
    state.view = view;
    if (opts.streamId) {
      state.selectedStreamId = opts.streamId;
      if (view === 'aptitude') state.aptitudeStreamId = opts.streamId;
      if (view === 'scholarships') state.scholarshipStream = opts.streamId;
      if (view === 'placements') state.placementStream = opts.streamId;
    }
    if (opts.tab && view === 'placements') state.placementsTab = opts.tab;
    if (opts.adminTab && view === 'admin') state.adminTab = opts.adminTab;

    document.querySelectorAll('.primary-nav .nav-link').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.nav === view);
    });
    document.getElementById('primaryNav').classList.remove('open');
    document.getElementById('mobileMenuBtn').setAttribute('aria-expanded', 'false');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (view === 'admin') {
      if (!state.currentUser || state.currentUser.role !== 'admin') {
        openAuthModal('login', 'admin');
        return;
      }
      renderAdminLoadingAndFetch();
      return;
    }
    if (view === 'student') {
      if (!state.currentUser) {
        openAuthModal('login', 'student');
        return;
      }
      loadMe().then(render);
      return;
    }
    render();
  }

  function updateHeaderAuth() {
    const actions = document.getElementById('headerActions');
    const menuBtn = `<button class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Toggle navigation menu" aria-expanded="false">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line>
      </svg></button>`;

    if (!state.currentUser) {
      actions.innerHTML = `
        <button class="btn btn-ghost btn-sm" id="btnSignIn">Sign In</button>
        <button class="btn btn-primary btn-sm" id="btnJoin">Student Join</button>
        ${menuBtn}
      `;
      document.getElementById('btnSignIn').onclick = () => openAuthModal('login');
      document.getElementById('btnJoin').onclick = () => openAuthModal('register');
    } else if (state.currentUser.role === 'admin') {
      actions.innerHTML = `
        <button class="btn btn-accent btn-sm" id="btnOpenAdmin">Admin Panel</button>
        <button class="btn btn-ghost btn-sm" id="btnLogout">Sign Out</button>
        ${menuBtn}
      `;
      document.getElementById('btnOpenAdmin').onclick = () => setView('admin');
      document.getElementById('btnLogout').onclick = logout;
    } else {
      const first = esc(state.currentUser.name.split(' ')[0]);
      actions.innerHTML = `
        <button class="btn btn-outline btn-sm" id="btnOpenStudent">${first}</button>
        <button class="btn btn-ghost btn-sm" id="btnLogout">Sign Out</button>
        ${menuBtn}
      `;
      document.getElementById('btnOpenStudent').onclick = () => setView('student');
      document.getElementById('btnLogout').onclick = logout;
    }

    document.getElementById('mobileMenuBtn').onclick = () => {
      const nav = document.getElementById('primaryNav');
      const open = nav.classList.toggle('open');
      document.getElementById('mobileMenuBtn').setAttribute('aria-expanded', String(open));
    };
  }

  async function logout() {
    try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
    state.currentUser = null;
    state.adminData = null;
    state.token = '';
    localStorage.removeItem('cc_token');
    updateHeaderAuth();
    toast('Signed out successfully.');
    setView('home');
  }

  // ---------------- MODAL ----------------
  function openModal(html, wide = false) {
    const backdrop = document.getElementById('modalBackdrop');
    const card = document.getElementById('modalCard');
    card.classList.toggle('wide', wide);
    document.getElementById('modalBody').innerHTML = html;
    backdrop.classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modalBackdrop').classList.add('hidden');
  }

  // ---------------- RENDER DISPATCHER ----------------
  function render() {
    const main = document.getElementById('appMain');
    if (state.view === 'home') main.innerHTML = renderHome();
    else if (state.view === 'careers') main.innerHTML = renderCareers();
    else if (state.view === 'aptitude') main.innerHTML = renderAptitude();
    else if (state.view === 'scholarships') main.innerHTML = renderScholarships();
    else if (state.view === 'placements') main.innerHTML = renderPlacements();
    else if (state.view === 'counsellor') main.innerHTML = renderCounsellor();
    else if (state.view === 'student') main.innerHTML = renderStudentPortal();
    else if (state.view === 'admin') main.innerHTML = renderAdmin();
    bindViewEvents();
  }

  // ---------------- HOME VIEW ----------------
  function renderHome() {
    const closingSoon = [...state.scholarships]
      .filter(s => s.active !== false)
      .sort((a, b) => daysUntil(a.deadline) - daysUntil(b.deadline))
      .slice(0, 3);

    const topAlerts = state.courseAlerts.slice(0, 3);
    const totalActiveSch = state.scholarships.filter(s => s.active !== false).length;

    return `
      <div class="view-enter">
        <section class="hero">
          <div class="container hero-grid">
            <div>
              <div class="hero-eyebrow">Independent Guidance · Every Stream</div>
              <h1 class="hero-title">Clarity for the career you choose next.</h1>
              <p class="hero-lead">Compare engineering branches (CS, EC, Mechanical, Civil), medical, law, finance, design, and public service — with curated aptitude test platforms, live scholarship updates, course alerts, and placement data in one calm workspace.</p>
              <div class="hero-actions">
                <button class="btn btn-primary btn-lg" data-nav="careers">Explore Career Fields ${iconSvg('arrow', 17)}</button>
                <button class="btn btn-outline btn-lg" id="btnStreamFinder">Take Stream Finder</button>
              </div>
              <div class="hero-stats">
                <div>
                  <div class="hero-stat-num">${state.streams.length}</div>
                  <div class="hero-stat-label">Career Streams</div>
                </div>
                <div>
                  <div class="hero-stat-num">${state.aptitudeLinks.length}+</div>
                  <div class="hero-stat-label">Test Platforms</div>
                </div>
                <div>
                  <div class="hero-stat-num">${totalActiveSch}</div>
                  <div class="hero-stat-label">Active Scholarships</div>
                </div>
                <div>
                  <div class="hero-stat-num">${state.placementDrives.length}</div>
                  <div class="hero-stat-label">Live Drives</div>
                </div>
              </div>
            </div>
            <div class="hero-art-wrap">
              <img src="./assets/hero.jpg" alt="Students exploring engineering, medical, legal, and creative career pathways" loading="eager" />
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="section-header">
              <div>
                <div class="section-kicker">Fields &amp; Specializations</div>
                <h2 class="section-title">Choose your career stream</h2>
                <p class="section-subtitle">Select a field to inspect its roadmap, entrance exams, top colleges, salary benchmarks, and matched aptitude portals.</p>
              </div>
              <button class="btn btn-outline btn-sm" data-nav="careers">View full roadmaps</button>
            </div>
            <div class="grid-4">
              ${state.streams.map(s => `
                <button class="card card-interactive stream-card" data-open-stream="${esc(s.id)}">
                  <div class="stream-icon" style="background:${esc(s.accent)}">${iconSvg(s.icon, 20)}</div>
                  <div class="stream-card-meta">${esc(s.category)}</div>
                  <h3>${esc(s.name)}</h3>
                  <p>${esc(s.tagline)}</p>
                  <div class="stream-card-footer">
                    <span class="mono">Avg ₹${s.avgSalaryLpa} LPA</span>
                    <span>Explore →</span>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="section-header">
              <div>
                <div class="section-kicker">Updated by Admin</div>
                <h2 class="section-title">Scholarships closing soon</h2>
              </div>
              <button class="btn btn-outline btn-sm" data-nav="scholarships">Browse all scholarships</button>
            </div>
            <div class="grid-3">
              ${closingSoon.map(renderScholarshipCard).join('')}
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="section-header">
              <div>
                <div class="section-kicker">Upcoming Deadlines</div>
                <h2 class="section-title">Course &amp; exam alerts</h2>
              </div>
              <button class="btn btn-outline btn-sm" data-nav="placements">See alerts &amp; placements</button>
            </div>
            <div class="grid-3">
              ${topAlerts.map(renderCourseCard).join('')}
            </div>

            <div class="callout">
              <div>
                <h3>Ready to practice on LeetCode, NTA, or CLAT?</h3>
                <p>Filter curated external aptitude portals by your exact career stream — or take our 10-question diagnostic quiz right now.</p>
              </div>
              <div style="display:flex;gap:10px;flex-wrap:wrap">
                <button class="btn btn-accent" data-nav="aptitude">Open Aptitude Hub</button>
                <button class="btn btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.3)" data-nav="counsellor">Ask a Counsellor</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // ---------------- CAREERS VIEW ----------------
  function renderCareers() {
    const categories = ['All', ...new Set(state.streams.map(s => s.category))];
    const filtered = state.careerCategory === 'All'
      ? state.streams
      : state.streams.filter(s => s.category === state.careerCategory);

    const active = getStream(state.selectedStreamId) || state.streams[0];

    return `
      <div class="container view-enter">
        <div class="page-head">
          <div class="section-kicker">Field-Wise Career Guidance</div>
          <h1>Explore career pathways &amp; roadmaps</h1>
          <p>Compare degrees, entrance exams, top colleges, skills, and hiring outcomes across Engineering (CS, EC, Mechanical, Civil), Medical, Law, Finance, Design, and Civil Services.</p>
        </div>

        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px">
          <div class="chip-row" style="margin-bottom:0">
            ${categories.map(cat => `
              <button class="chip ${state.careerCategory === cat ? 'active' : ''}" data-career-cat="${esc(cat)}">${esc(cat)}</button>
            `).join('')}
          </div>
          <button class="btn btn-accent btn-sm" id="btnStreamFinder">Not sure? Take Stream Finder</button>
        </div>

        <div class="grid-4" style="margin-bottom:26px">
          ${filtered.map(s => `
            <button class="card card-interactive stream-card" data-select-stream="${esc(s.id)}" style="${active && active.id === s.id ? `border-color:${esc(s.accent)};box-shadow:var(--shadow-md)` : ''}">
              <div class="stream-icon" style="background:${esc(s.accent)}">${iconSvg(s.icon, 19)}</div>
              <div class="stream-card-meta">${esc(s.category)}</div>
              <h3>${esc(s.shortName)}</h3>
              <p>${esc(s.tagline)}</p>
            </button>
          `).join('')}
        </div>

        ${active ? `
          <div class="detail-panel" id="streamDetailPanel">
            <div class="detail-header">
              <div style="max-width:680px">
                <div class="detail-title-row">
                  <div class="stream-icon" style="background:${esc(active.accent)};width:46px;height:46px">${iconSvg(active.icon, 22)}</div>
                  <div>
                    <span class="badge badge-neutral">${esc(active.category)}</span>
                    <h2>${esc(active.name)}</h2>
                  </div>
                </div>
                <p style="color:var(--muted)">${esc(active.description)}</p>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start">
                <button class="btn btn-primary btn-sm" data-jump-aptitude="${esc(active.id)}">Aptitude Tests ${iconSvg('ext', 14)}</button>
                <button class="btn btn-outline btn-sm" data-jump-scholarships="${esc(active.id)}">Scholarships</button>
                <button class="btn btn-outline btn-sm" data-jump-placements="${esc(active.id)}">Placements</button>
              </div>
            </div>

            <div class="detail-metrics">
              <div class="metric-box">
                <div class="label">Compensation Range</div>
                <div class="value">${esc(active.salaryRangeText)}</div>
              </div>
              <div class="metric-box">
                <div class="label">Average Campus Package</div>
                <div class="value mono">₹${active.avgSalaryLpa} LPA <span style="font-size:0.8rem;color:var(--muted);font-weight:500">(Peak ₹${active.highestSalaryLpa} LPA)</span></div>
              </div>
              <div class="metric-box">
                <div class="label">Outlook &amp; Placement</div>
                <div class="value">${esc(active.growthOutlook)} · ${active.placementRate}%</div>
              </div>
            </div>

            <div style="margin-bottom:26px">
              <h3 style="margin-bottom:12px">Step-by-Step Roadmap</h3>
              <div class="roadmap-list">
                ${active.roadmap.map(r => `
                  <div class="roadmap-step">
                    <div class="phase">${esc(r.phase)}</div>
                    <p>${esc(r.detail)}</p>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="grid-3" style="margin-bottom:22px">
              <div>
                <h4 style="margin-bottom:8px;font-size:0.9rem">Sub-Branches &amp; Specializations</h4>
                <div class="tag-list">${active.subBranches.map(b => `<span class="tag">${esc(b)}</span>`).join('')}</div>
              </div>
              <div>
                <h4 style="margin-bottom:8px;font-size:0.9rem">Core Degrees</h4>
                <ul class="list-clean">${active.degrees.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
              </div>
              <div>
                <h4 style="margin-bottom:8px;font-size:0.9rem">Entrance Exams</h4>
                <ul class="list-clean">${active.entranceExams.map(e => `<li>${esc(e)}</li>`).join('')}</ul>
              </div>
            </div>

            <div class="grid-3">
              <div>
                <h4 style="margin-bottom:8px;font-size:0.9rem">Top Colleges &amp; Hubs</h4>
                <ul class="list-clean">${active.topColleges.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
              </div>
              <div>
                <h4 style="margin-bottom:8px;font-size:0.9rem">Key Skills to Build</h4>
                <div class="tag-list">${active.keySkills.map(k => `<span class="tag">${esc(k)}</span>`).join('')}</div>
              </div>
              <div>
                <h4 style="margin-bottom:8px;font-size:0.9rem">Top Recruiters</h4>
                <div class="tag-list">${active.recruiters.map(r => `<span class="badge badge-sage">${esc(r)}</span>`).join('')}</div>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  // ---------------- APTITUDE VIEW ----------------
  function renderAptitude() {
    const filteredLinks = state.aptitudeStreamId === 'all'
      ? state.aptitudeLinks
      : state.aptitudeLinks.filter(l => l.streamIds.includes(state.aptitudeStreamId));

    const streamObj = getStream(state.aptitudeStreamId);
    const quizQs = getFilteredQuizQuestions();

    return `
      <div class="container view-enter">
        <div class="page-head">
          <div class="section-kicker">Stream-Specific Practice Portals</div>
          <h1>Aptitude tests &amp; external practice sites</h1>
          <p>Choose your career stream to jump directly to trusted external test platforms — LeetCode &amp; HackerRank for CS, GATE Overflow &amp; HDLBits for EC, NTA &amp; Marrow for Medical, CLAT Consortium for Law, and more.</p>
        </div>

        <div class="chip-row" aria-label="Filter aptitude portals by career stream">
          ${state.streams.map(s => `
            <button class="chip ${state.aptitudeStreamId === s.id ? 'active' : ''}" data-apt-stream="${esc(s.id)}">${esc(s.shortName)}</button>
          `).join('')}
          <button class="chip ${state.aptitudeStreamId === 'all' ? 'active' : ''}" data-apt-stream="all">All Platforms (${state.aptitudeLinks.length})</button>
        </div>

        <div class="section-header" style="margin-bottom:14px">
          <p style="color:var(--muted);font-size:0.92rem">
            Showing <strong>${filteredLinks.length}</strong> curated platform${filteredLinks.length === 1 ? '' : 's'}
            ${streamObj ? `recommended for <strong>${esc(streamObj.name)}</strong>` : 'across all career fields'}.
          </p>
        </div>

        <div class="grid-3">
          ${filteredLinks.map(l => `
            <article class="card item-card">
              <div class="item-top">
                <div>
                  <span class="badge ${l.highlight ? 'badge-terra' : 'badge-neutral'}">${esc(l.category)}</span>
                  <h3 style="margin-top:8px;font-size:1.1rem">${esc(l.title)}</h3>
                </div>
                <span class="badge badge-sage">${esc(l.cost)}</span>
              </div>
              <p class="item-desc">${esc(l.description)}</p>
              <div class="item-meta">
                <strong>Level:</strong> ${esc(l.difficulty)}<br/>
                <strong>Best for:</strong> ${l.streamIds.map(id => esc(streamShort(id))).join(', ')}
              </div>
              <div class="item-footer">
                <a class="btn btn-primary btn-sm" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">
                  Open ${esc(l.title.split(' ')[0])} ${iconSvg('ext', 14)}
                </a>
                ${l.highlight ? '<span style="font-size:0.78rem;color:var(--terracotta);font-weight:600">Top Pick</span>' : ''}
              </div>
            </article>
          `).join('')}
        </div>

        <section class="quiz-shell" id="miniQuizSection">
          <div class="section-header" style="margin-bottom:12px">
            <div>
              <div class="section-kicker">In-App Diagnostic</div>
              <h2 class="section-title" style="font-size:1.45rem">Quick Aptitude Check</h2>
              <p class="section-subtitle">Practice right here before opening external portals. Signed-in students have scores saved to their profile (visible to advisors/admin).</p>
            </div>
            <select class="select" id="quizStreamSelect" aria-label="Select quiz topic">
              <option value="all" ${state.quizStreamFilter === 'all' ? 'selected' : ''}>Mixed (All 10 Qs)</option>
              <option value="engineering-cs" ${state.quizStreamFilter === 'engineering-cs' ? 'selected' : ''}>CS &amp; General Aptitude</option>
              <option value="engineering-ec" ${state.quizStreamFilter === 'engineering-ec' ? 'selected' : ''}>EC &amp; General Aptitude</option>
              <option value="medical" ${state.quizStreamFilter === 'medical' ? 'selected' : ''}>Medical &amp; General Aptitude</option>
              <option value="law" ${state.quizStreamFilter === 'law' ? 'selected' : ''}>Law &amp; General Aptitude</option>
            </select>
          </div>

          <div id="quizBody">
            ${quizQs.map((q, qi) => {
              const resItem = state.quizResult?.results?.find(r => r.id === q.id);
              return `
                <div class="quiz-question">
                  <div style="font-weight:600;color:var(--navy)">
                    <span class="mono" style="color:var(--terracotta);margin-right:6px">Q${qi + 1}.</span>
                    ${esc(q.question)}
                    <span class="badge badge-neutral" style="margin-left:8px">${esc(q.category)}</span>
                  </div>
                  <div class="quiz-options">
                    ${q.options.map((opt, oi) => {
                      let cls = '';
                      if (resItem) {
                        if (oi === resItem.correctIndex) cls = 'correct';
                        else if (oi === resItem.selectedIndex && !resItem.correct) cls = 'wrong';
                      } else if (state.quizAnswers[q.id] === oi) {
                        cls = 'selected';
                      }
                      return `
                        <button type="button" class="quiz-opt ${cls}" data-quiz-q="${esc(q.id)}" data-quiz-opt="${oi}" ${resItem ? 'disabled' : ''}>
                          <span class="mono" style="font-weight:600">${String.fromCharCode(65 + oi)}.</span>
                          <span>${esc(opt)}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                  ${resItem ? `<div class="quiz-explanation"><strong>${resItem.correct ? 'Correct.' : 'Explanation:'}</strong> ${esc(resItem.explanation)}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>

          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:18px">
            <div id="quizScoreSummary">
              ${state.quizResult
                ? `<span class="badge badge-sage" style="font-size:0.9rem;padding:7px 14px">Score: ${state.quizResult.score} / ${state.quizResult.total} (${Math.round((state.quizResult.score / state.quizResult.total) * 100)}%)</span>`
                : `<span style="font-size:0.86rem;color:var(--muted)">Answered ${Object.keys(state.quizAnswers).filter(k => quizQs.some(q => q.id === k)).length} of ${quizQs.length} questions</span>`}
            </div>
            <div style="display:flex;gap:10px">
              ${state.quizResult
                ? `<button class="btn btn-outline btn-sm" id="btnQuizReset">Retake Quiz</button>`
                : `<button class="btn btn-primary btn-sm" id="btnQuizSubmit">Submit &amp; Check Score</button>`}
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function getFilteredQuizQuestions() {
    if (state.quizStreamFilter === 'all') return state.quizQuestions;
    return state.quizQuestions.filter(q => q.stream === state.quizStreamFilter || q.stream === 'general');
  }

  // ---------------- SCHOLARSHIPS VIEW ----------------
  function renderScholarshipCard(s) {
    const days = daysUntil(s.deadline);
    const statusBadge = days < 0
      ? '<span class="badge badge-danger">Closed</span>'
      : days <= 21
        ? `<span class="badge badge-amber">Closing in ${days}d</span>`
        : `<span class="badge badge-sage">Open · ${days}d left</span>`;
    const isSaved = state.currentUser?.savedScholarships?.includes(s.id);

    return `
      <article class="card item-card">
        <div class="item-top">
          <div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">
              <span class="badge badge-neutral">${esc(s.category)}</span>
              ${statusBadge}
              ${s.featured ? '<span class="badge badge-terra">Featured</span>' : ''}
            </div>
            <h3 style="font-size:1.05rem">${esc(s.title)}</h3>
            <div class="item-provider">${esc(s.provider)}</div>
          </div>
          <button class="icon-btn ${isSaved ? 'saved' : ''}" data-toggle-save="${esc(s.id)}" title="${isSaved ? 'Remove bookmark' : 'Save scholarship'}" aria-label="Bookmark scholarship">
            ${iconSvg('bookmark', 16)}
          </button>
        </div>
        <div class="item-amount">${esc(s.amount)}</div>
        <p class="item-desc">${esc(s.description)}</p>
        <div class="item-meta">
          <strong>Eligibility:</strong> ${esc(s.eligibility)}<br/>
          <strong>Deadline:</strong> <span class="mono">${formatDate(s.deadline)}</span> · <strong>For:</strong> ${s.streams.map(id => esc(streamShort(id))).join(', ')}
        </div>
        <div class="item-footer">
          <a class="btn btn-primary btn-sm" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">Official Site ${iconSvg('ext', 13)}</a>
          <span style="font-size:0.75rem;color:var(--subtle)">Updated ${formatDate(s.updatedAt)}</span>
        </div>
      </article>
    `;
  }

  function renderScholarships() {
    const categories = ['all', ...new Set(state.scholarships.map(s => s.category))];
    const q = state.scholarshipQuery.trim().toLowerCase();

    const list = state.scholarships.filter(s => {
      if (s.active === false) return false;
      if (state.scholarshipStream !== 'all' && !s.streams.includes('all') && !s.streams.includes(state.scholarshipStream)) return false;
      if (state.scholarshipCategory !== 'all' && s.category !== state.scholarshipCategory) return false;
      if (state.scholarshipStatus === 'closing' && (daysUntil(s.deadline) < 0 || daysUntil(s.deadline) > 25)) return false;
      if (q && !`${s.title} ${s.provider} ${s.eligibility} ${s.description}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => Number(b.featured) - Number(a.featured) || daysUntil(a.deadline) - daysUntil(b.deadline));

    const subscribed = state.currentUser?.subscribedAlerts?.includes('scholarships');

    return `
      <div class="container view-enter">
        <div class="page-head" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px">
          <div>
            <div class="section-kicker">Live &amp; Admin-Verified</div>
            <h1>Scholarships &amp; financial aid</h1>
            <p>Track government, merit, need-based, women-in-STEM, and international scholarships. Updated directly by the CareerCompass Admin team.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn ${subscribed ? 'btn-sage' : 'btn-outline'} btn-sm" id="btnSubScholarship">
              ${iconSvg('bell', 15)} ${subscribed ? 'Alerts Subscribed' : 'Get Scholarship Alerts'}
            </button>
            ${state.currentUser?.role === 'admin'
              ? `<button class="btn btn-accent btn-sm" data-nav="admin" id="btnManageSch">${iconSvg('plus', 15)} Update Scholarships</button>`
              : ''}
          </div>
        </div>

        <div class="filter-bar">
          <input class="input" type="search" id="schSearch" placeholder="Search scholarships, providers, eligibility..." value="${esc(state.scholarshipQuery)}" />
          <select class="select" id="schStream">
            <option value="all">All Streams</option>
            ${state.streams.map(s => `<option value="${esc(s.id)}" ${state.scholarshipStream === s.id ? 'selected' : ''}>${esc(s.shortName)}</option>`).join('')}
          </select>
          <select class="select" id="schCategory">
            ${categories.map(c => `<option value="${esc(c)}" ${state.scholarshipCategory === c ? 'selected' : ''}>${c === 'all' ? 'All Categories' : esc(c)}</option>`).join('')}
          </select>
          <select class="select" id="schStatus">
            <option value="all" ${state.scholarshipStatus === 'all' ? 'selected' : ''}>All Deadlines</option>
            <option value="closing" ${state.scholarshipStatus === 'closing' ? 'selected' : ''}>Closing Soon (≤25d)</option>
          </select>
        </div>

        ${list.length ? `
          <div class="grid-3">
            ${list.map(renderScholarshipCard).join('')}
          </div>
        ` : `<div class="empty-state">No scholarships match your current filters. Try clearing the search or switching streams.</div>`}
      </div>
    `;
  }

  // ---------------- ALERTS & PLACEMENTS VIEW ----------------
  function renderCourseCard(c) {
    const days = daysUntil(c.deadline);
    return `
      <article class="card item-card">
        <div class="item-top">
          <div>
            <span class="badge ${c.priority === 'Urgent' ? 'badge-terra' : 'badge-neutral'}">${esc(c.type)}</span>
            <h3 style="margin-top:8px;font-size:1.02rem">${esc(c.title)}</h3>
            <div class="item-provider">${esc(c.provider)}</div>
          </div>
          <span class="badge ${days <= 25 && days >= 0 ? 'badge-amber' : 'badge-sage'}">${esc(c.priority)}</span>
        </div>
        <p class="item-desc">${esc(c.description)}</p>
        <div class="item-meta">
          <strong>Deadline:</strong> <span class="mono">${formatDate(c.deadline)}</span> · <strong>Fee:</strong> ${esc(c.fee)}<br/>
          <strong>Streams:</strong> ${c.streams.map(id => esc(streamShort(id))).join(', ')}
        </div>
        <div class="item-footer">
          <a class="btn btn-outline btn-sm" href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener noreferrer">Open Notification ${iconSvg('ext', 13)}</a>
        </div>
      </article>
    `;
  }

  function renderPlacements() {
    const filteredCourses = state.placementStream === 'all'
      ? state.courseAlerts
      : state.courseAlerts.filter(c => c.streams.includes(state.placementStream));

    const filteredDrives = state.placementStream === 'all'
      ? state.placementDrives
      : state.placementDrives.filter(p => p.streamId === state.placementStream);

    const maxPeak = Math.max(...state.streams.map(s => s.highestSalaryLpa), 1);

    return `
      <div class="container view-enter">
        <div class="page-head">
          <div class="section-kicker">Opportunities &amp; Outcomes</div>
          <h1>Course alerts &amp; placement information</h1>
          <p>Stay ahead of entrance exam windows, free IIT/Harvard certification courses, campus &amp; off-campus hiring drives, and verified stream-wise salary benchmarks.</p>
        </div>

        <div class="subtabs">
          <button class="subtab ${state.placementsTab === 'courses' ? 'active' : ''}" data-plc-tab="courses">Course &amp; Exam Alerts (${state.courseAlerts.length})</button>
          <button class="subtab ${state.placementsTab === 'drives' ? 'active' : ''}" data-plc-tab="drives">Placement Drives (${state.placementDrives.length})</button>
          <button class="subtab ${state.placementsTab === 'salaries' ? 'active' : ''}" data-plc-tab="salaries">Salary Comparison</button>
        </div>

        ${state.placementsTab !== 'salaries' ? `
          <div class="chip-row">
            <button class="chip ${state.placementStream === 'all' ? 'active' : ''}" data-plc-stream="all">All Streams</button>
            ${state.streams.map(s => `
              <button class="chip ${state.placementStream === s.id ? 'active' : ''}" data-plc-stream="${esc(s.id)}">${esc(s.shortName)}</button>
            `).join('')}
          </div>
        ` : ''}

        ${state.placementsTab === 'courses' ? `
          <div class="grid-3">${filteredCourses.map(renderCourseCard).join('') || '<div class="empty-state">No course alerts for this stream yet.</div>'}</div>
        ` : ''}

        ${state.placementsTab === 'drives' ? `
          <div class="grid-2">
            ${filteredDrives.map(p => `
              <article class="card item-card">
                <div class="item-top">
                  <div>
                    <span class="badge badge-neutral">${esc(p.type)}</span>
                    <span class="badge badge-sage" style="margin-left:4px">${esc(streamShort(p.streamId))}</span>
                    <h3 style="margin-top:8px;font-size:1.12rem">${esc(p.company)}</h3>
                    <div class="item-provider">${esc(p.role)}</div>
                  </div>
                  <div class="item-amount" style="text-align:right">${esc(p.package)}</div>
                </div>
                <div class="item-meta">
                  <strong>Location:</strong> ${esc(p.location)}<br/>
                  <strong>Eligibility:</strong> ${esc(p.eligibility)}<br/>
                  <strong>Apply by:</strong> <span class="mono">${formatDate(p.deadline)}</span>
                </div>
                <div class="item-footer">
                  <a class="btn btn-primary btn-sm" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener noreferrer">Apply on Careers Page ${iconSvg('ext', 13)}</a>
                </div>
              </article>
            `).join('') || '<div class="empty-state">No placement drives listed for this stream.</div>'}
          </div>
        ` : ''}

        ${state.placementsTab === 'salaries' ? `
          <div class="chart-card">
            <h3 style="margin-bottom:6px">Average vs Peak Entry-to-Mid Packages (LPA)</h3>
            <p style="font-size:0.86rem;color:var(--muted);margin-bottom:20px">Indicative Indian campus &amp; early-career compensation benchmarks across streams. Solid navy = Average · Soft track = Peak tier-1 package.</p>
            ${state.streams.map(s => `
              <div class="bar-row">
                <div class="bar-label">${esc(s.shortName)}</div>
                <div class="bar-track" title="Peak: ₹${s.highestSalaryLpa} LPA | Avg: ₹${s.avgSalaryLpa} LPA">
                  <div class="bar-fill" style="width:${(s.highestSalaryLpa / maxPeak) * 100}%;background:var(--border);position:absolute;top:0;left:0"></div>
                  <div class="bar-fill" style="width:${(s.avgSalaryLpa / maxPeak) * 100}%;background:${esc(s.accent)};position:relative;z-index:1"></div>
                </div>
                <div class="bar-value">₹${s.avgSalaryLpa} / ${s.highestSalaryLpa}L</div>
              </div>
            `).join('')}
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Stream</th><th>Avg Package</th><th>Peak Package</th><th>Placement Rate</th><th>Growth Outlook</th><th>Key Recruiters</th></tr>
              </thead>
              <tbody>
                ${state.streams.map(s => `
                  <tr>
                    <td><strong>${esc(s.name)}</strong></td>
                    <td class="mono">₹${s.avgSalaryLpa} LPA</td>
                    <td class="mono">₹${s.highestSalaryLpa} LPA</td>
                    <td><span class="badge badge-sage">${s.placementRate}%</span></td>
                    <td>${esc(s.growthOutlook)}</td>
                    <td style="color:var(--muted);font-size:0.82rem">${esc(s.recruiters.slice(0, 4).join(', '))}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}
      </div>
    `;
  }

  // ---------------- ASK COUNSELLOR ----------------
  function renderCounsellor() {
    const u = state.currentUser;
    return `
      <div class="container view-enter">
        <div class="page-head">
          <div class="section-kicker">1-on-1 Guidance Desk</div>
          <h1>Ask a career counsellor</h1>
          <p>Unsure between CS and EC, preparing for NEET vs allied health, or need scholarship document help? Submit your question — our admin team replies directly in your portal.</p>
        </div>

        <div class="grid-2">
          <form class="card" id="inquiryForm">
            <h3 style="margin-bottom:14px">Submit an inquiry</h3>
            <div class="form-grid">
              <div class="field">
                <label for="inqName">Full Name</label>
                <input class="input" id="inqName" required value="${esc(u?.name || '')}" ${u ? 'readonly' : ''} placeholder="Your full name" />
              </div>
              <div class="field">
                <label for="inqEmail">Email Address</label>
                <input class="input" id="inqEmail" type="email" required value="${esc(u?.email || '')}" ${u ? 'readonly' : ''} placeholder="you@example.com" />
              </div>
              <div class="field full">
                <label for="inqStream">Career Stream</label>
                <select class="select" id="inqStream">
                  ${state.streams.map(s => `<option value="${esc(s.id)}" ${(u?.streamId || 'engineering-cs') === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
                </select>
              </div>
              <div class="field full">
                <label for="inqSubject">Topic / Subject</label>
                <input class="input" id="inqSubject" required placeholder="e.g., Scholarship eligibility or branch selection" />
              </div>
              <div class="field full">
                <label for="inqMsg">Your Question</label>
                <textarea class="textarea" id="inqMsg" required placeholder="Share your current class/year, goals, and what you need help deciding..."></textarea>
              </div>
            </div>
            <button type="submit" class="btn btn-primary" style="margin-top:16px">Send Question to Counsellor</button>
          </form>

          <div class="card" style="background:var(--surface-tint)">
            <h3 style="margin-bottom:12px">How guidance works</h3>
            <div class="roadmap-list" style="grid-template-columns:1fr;gap:16px">
              <div class="roadmap-step">
                <div class="phase">1. Submit your context</div>
                <p>Tell us your stream (Engineering CS/EC/Core, Medical, Law, etc.), graduation year, and question.</p>
              </div>
              <div class="roadmap-step">
                <div class="phase">2. Logged in Admin Queue</div>
                <p>Your inquiry appears immediately in the Admin dashboard alongside your chosen stream and profile.</p>
              </div>
              <div class="roadmap-step">
                <div class="phase">3. Tailored Roadmap Reply</div>
                <p>Signed-in students can view counsellor replies directly inside their Student Account page.</p>
              </div>
            </div>
            ${!u ? `
              <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border)">
                <p style="font-size:0.86rem;color:var(--muted);margin-bottom:10px">Create a free student account to track replies, bookmark scholarships, and save quiz attempts.</p>
                <button class="btn btn-outline btn-sm" id="btnCounsellorSignup">Create Student Account</button>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  // ---------------- STUDENT PORTAL ----------------
  function renderStudentPortal() {
    const u = state.currentUser;
    if (!u) return '';
    const savedList = state.scholarships.filter(s => (u.savedScholarships || []).includes(s.id));

    return `
      <div class="container view-enter">
        <div class="page-head" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px">
          <div>
            <div class="section-kicker">Student Account</div>
            <h1>Welcome, ${esc(u.name)}</h1>
            <p>${esc(streamShort(u.streamId))}${u.subBranch ? ` · ${esc(u.subBranch)}` : ''} · ${esc(u.educationLevel || 'Student')}</p>
          </div>
          <span class="badge badge-sage">${esc(u.email)}</span>
        </div>

        <div class="grid-2">
          <form class="card" id="studentProfileForm">
            <h3 style="margin-bottom:14px">Your Profile &amp; Career Preferences</h3>
            <div class="form-grid">
              <div class="field">
                <label>Full Name</label>
                <input class="input" id="pfName" value="${esc(u.name)}" required />
              </div>
              <div class="field">
                <label>Phone</label>
                <input class="input" id="pfPhone" value="${esc(u.phone || '')}" />
              </div>
              <div class="field">
                <label>City</label>
                <input class="input" id="pfCity" value="${esc(u.city || '')}" />
              </div>
              <div class="field">
                <label>Education Level</label>
                <input class="input" id="pfEdu" value="${esc(u.educationLevel || '')}" placeholder="e.g., B.Tech 3rd Year" />
              </div>
              <div class="field">
                <label>Chosen Stream</label>
                <select class="select" id="pfStream">
                  ${state.streams.map(s => `<option value="${esc(s.id)}" ${u.streamId === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label>Sub-Branch / Focus</label>
                <input class="input" id="pfSub" value="${esc(u.subBranch || '')}" placeholder="e.g., VLSI, Corporate Law, AI" />
              </div>
              <div class="field">
                <label>College / School</label>
                <input class="input" id="pfInst" value="${esc(u.institution || '')}" />
              </div>
              <div class="field">
                <label>Graduation Year</label>
                <input class="input" id="pfGrad" value="${esc(u.graduationYear || '')}" />
              </div>
              <div class="field full">
                <label>Career Goal</label>
                <textarea class="textarea" id="pfGoal">${esc(u.careerGoal || '')}</textarea>
              </div>
            </div>
            <button class="btn btn-primary btn-sm" style="margin-top:14px" type="submit">Save Profile Changes</button>
          </form>

          <div style="display:flex;flex-direction:column;gap:18px">
            <div class="card">
              <h3 style="margin-bottom:10px">Saved Scholarships (${savedList.length})</h3>
              ${savedList.length ? savedList.map(s => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--border);gap:10px">
                  <div>
                    <div style="font-weight:600;font-size:0.9rem">${esc(s.title)}</div>
                    <div style="font-size:0.78rem;color:var(--muted)">${esc(s.amount)} · Due ${formatDate(s.deadline)}</div>
                  </div>
                  <button class="btn btn-ghost btn-sm" data-toggle-save="${esc(s.id)}">Remove</button>
                </div>
              `).join('') : '<p style="font-size:0.87rem;color:var(--muted)">Bookmark scholarships to track deadlines here.</p>'}
            </div>

            <div class="card">
              <h3 style="margin-bottom:10px">Aptitude Quiz History (${(u.quizAttempts || []).length})</h3>
              ${(u.quizAttempts || []).length ? (u.quizAttempts || []).map(a => `
                <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);font-size:0.86rem">
                  <span>${esc(streamShort(a.stream))} · ${formatDate(a.date)}</span>
                  <span class="badge badge-sage mono">${a.score} / ${a.total}</span>
                </div>
              `).join('') : '<p style="font-size:0.87rem;color:var(--muted)">Take the Aptitude Check to record your scores.</p>'}
            </div>

            <div class="card">
              <h3 style="margin-bottom:10px">My Counselling Inquiries (${state.myInquiries.length})</h3>
              ${state.myInquiries.length ? state.myInquiries.map(i => `
                <div style="padding:10px 0;border-bottom:1px solid var(--border)">
                  <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
                    <strong style="font-size:0.9rem">${esc(i.subject)}</strong>
                    <span class="badge ${i.status === 'Responded' ? 'badge-sage' : 'badge-amber'}">${esc(i.status)}</span>
                  </div>
                  <p style="font-size:0.83rem;color:var(--muted);margin-top:4px">${esc(i.message)}</p>
                  ${i.adminReply ? `<div class="quiz-explanation"><strong>Counsellor Reply:</strong> ${esc(i.adminReply)}</div>` : ''}
                </div>
              `).join('') : '<p style="font-size:0.87rem;color:var(--muted)">No questions asked yet.</p>'}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ---------------- ADMIN DASHBOARD ----------------
  async function renderAdminLoadingAndFetch() {
    document.getElementById('appMain').innerHTML = `
      <div class="container loading-state"><div class="spinner"></div><p>Loading admin database...</p></div>
    `;
    try {
      await loadAdminData();
      render();
    } catch (err) {
      toast(err.message, 'error');
      setView('home');
    }
  }

  function renderAdmin() {
    const ad = state.adminData;
    if (!ad) return '<div class="container loading-state"><div class="spinner"></div></div>';
    const m = ad.metrics;

    const sq = state.adminStudentQuery.trim().toLowerCase();
    const filteredStudents = ad.students.filter(st => {
      if (state.adminStudentStream !== 'all' && st.streamId !== state.adminStudentStream) return false;
      if (sq && !`${st.name} ${st.email} ${st.city} ${st.institution} ${st.subBranch}`.toLowerCase().includes(sq)) return false;
      return true;
    });

    const maxStreamCount = Math.max(...Object.values(m.byStream || { a: 1 }), 1);

    return `
      <div class="container view-enter">
        <div class="page-head" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px">
          <div>
            <div class="section-kicker">Administrator Console</div>
            <h1>Student data &amp; portal management</h1>
            <p>Access all registered student records, update live scholarships, post course/placement alerts, manage aptitude portals, and reply to counselling inquiries.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-outline btn-sm" id="btnExportCsv">${iconSvg('download', 15)} Export Students CSV</button>
            <button class="btn btn-accent btn-sm" id="btnAdminNewSch">${iconSvg('plus', 15)} Add Scholarship</button>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Registered Students</div>
            <div class="kpi-val">${m.totalStudents}</div>
            <div class="kpi-sub">${m.totalQuizAttempts} total quiz attempts</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Active Scholarships</div>
            <div class="kpi-val">${m.activeScholarships}</div>
            <div class="kpi-sub">${m.inactiveScholarships} archived / paused</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Course &amp; Placement Items</div>
            <div class="kpi-val">${m.totalCourseAlerts + m.totalPlacements}</div>
            <div class="kpi-sub">${m.totalCourseAlerts} alerts · ${m.totalPlacements} drives</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Pending Inquiries</div>
            <div class="kpi-val">${m.pendingInquiries}</div>
            <div class="kpi-sub">${ad.inquiries.length} total student messages</div>
          </div>
        </div>

        <div class="subtabs">
          <button class="subtab ${state.adminTab === 'overview' ? 'active' : ''}" data-admin-tab="overview">Students Directory (${m.totalStudents})</button>
          <button class="subtab ${state.adminTab === 'scholarships' ? 'active' : ''}" data-admin-tab="scholarships">Scholarships (${ad.scholarships.length})</button>
          <button class="subtab ${state.adminTab === 'courses' ? 'active' : ''}" data-admin-tab="courses">Course Alerts (${ad.courseAlerts.length})</button>
          <button class="subtab ${state.adminTab === 'placements' ? 'active' : ''}" data-admin-tab="placements">Placements (${ad.placementDrives.length})</button>
          <button class="subtab ${state.adminTab === 'aptitude' ? 'active' : ''}" data-admin-tab="aptitude">Aptitude Links (${ad.aptitudeLinks.length})</button>
          <button class="subtab ${state.adminTab === 'inquiries' ? 'active' : ''}" data-admin-tab="inquiries">Inquiries (${m.pendingInquiries} pending)</button>
        </div>

        ${state.adminTab === 'overview' ? `
          <div class="chart-card">
            <h3 style="margin-bottom:14px">Registered Students by Career Stream</h3>
            ${state.streams.map(s => {
              const cnt = m.byStream[s.id] || 0;
              return `
                <div class="bar-row">
                  <div class="bar-label">${esc(s.shortName)}</div>
                  <div class="bar-track">
                    <div class="bar-fill" style="width:${(cnt / maxStreamCount) * 100}%;background:${esc(s.accent)}"></div>
                  </div>
                  <div class="bar-value">${cnt} student${cnt === 1 ? '' : 's'}</div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="filter-bar">
            <input class="input" type="search" id="adminStuSearch" placeholder="Search students by name, email, city, college..." value="${esc(state.adminStudentQuery)}" />
            <select class="select" id="adminStuStream">
              <option value="all">All Streams</option>
              ${state.streams.map(s => `<option value="${esc(s.id)}" ${state.adminStudentStream === s.id ? 'selected' : ''}>${esc(s.shortName)}</option>`).join('')}
            </select>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Student</th><th>Stream &amp; Focus</th><th>Institution &amp; Year</th><th>City &amp; Contact</th><th>Saved / Quizzes</th><th>Actions</th></tr>
              </thead>
              <tbody>
                ${filteredStudents.map(st => `
                  <tr>
                    <td>
                      <strong>${esc(st.name)}</strong><br/>
                      <span style="font-size:0.78rem;color:var(--muted)">${esc(st.email)}</span>
                    </td>
                    <td>
                      <span class="badge badge-neutral">${esc(streamShort(st.streamId))}</span><br/>
                      <span style="font-size:0.78rem;color:var(--muted)">${esc(st.subBranch || st.educationLevel)}</span>
                    </td>
                    <td>
                      ${esc(st.institution || '—')}<br/>
                      <span style="font-size:0.78rem;color:var(--muted)">${esc(st.educationLevel)} ${st.graduationYear ? `(${esc(st.graduationYear)})` : ''}</span>
                    </td>
                    <td>
                      ${esc(st.city || '—')}<br/>
                      <span class="mono" style="font-size:0.76rem;color:var(--muted)">${esc(st.phone || '—')}</span>
                    </td>
                    <td class="mono" style="font-size:0.82rem">
                      ${(st.savedScholarships || []).length} saved · ${(st.quizAttempts || []).length} quiz
                    </td>
                    <td>
                      <div style="display:flex;gap:6px">
                        <button class="btn btn-outline btn-sm" data-view-student="${esc(st.id)}">View</button>
                        <button class="btn btn-danger btn-sm" data-del-student="${esc(st.id)}">Delete</button>
                      </div>
                    </td>
                  </tr>
                `).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:26px">No students match this filter.</td></tr>'}
              </tbody>
            </table>
          </div>
        ` : ''}

        ${state.adminTab === 'scholarships' ? `
          <div style="display:flex;justify-content:flex-end;margin-bottom:14px">
            <button class="btn btn-primary btn-sm" id="btnAddSchTab">${iconSvg('plus', 15)} Add New Scholarship</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Scholarship</th><th>Amount</th><th>Streams</th><th>Deadline</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                ${ad.scholarships.map(s => `
                  <tr>
                    <td>
                      <strong>${esc(s.title)}</strong> ${s.featured ? '<span class="badge badge-terra">Featured</span>' : ''}<br/>
                      <span style="font-size:0.78rem;color:var(--muted)">${esc(s.provider)} · ${esc(s.category)}</span>
                    </td>
                    <td class="mono" style="font-size:0.83rem">${esc(s.amount)}</td>
                    <td style="font-size:0.8rem">${s.streams.map(id => esc(streamShort(id))).join(', ')}</td>
                    <td class="mono" style="font-size:0.82rem;white-space:nowrap">${formatDate(s.deadline)}</td>
                    <td>
                      <span class="badge ${s.active !== false ? 'badge-sage' : 'badge-danger'}">${s.active !== false ? 'Active' : 'Archived'}</span>
                    </td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:nowrap;white-space:nowrap">
                        <button class="btn btn-outline btn-sm" data-edit-sch="${esc(s.id)}">Edit</button>
                        <button class="btn btn-outline btn-sm" data-toggle-sch="${esc(s.id)}">${s.active !== false ? 'Archive' : 'Activate'}</button>
                        <button class="btn btn-danger btn-sm" data-del-sch="${esc(s.id)}">Delete</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}

        ${state.adminTab === 'courses' ? `
          <div style="display:flex;justify-content:flex-end;margin-bottom:14px">
            <button class="btn btn-primary btn-sm" id="btnAddCourse">${iconSvg('plus', 15)} Add Course Alert</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Course / Exam</th><th>Type</th><th>Streams</th><th>Deadline</th><th>Fee</th><th>Actions</th></tr></thead>
              <tbody>
                ${ad.courseAlerts.map(c => `
                  <tr>
                    <td><strong>${esc(c.title)}</strong><br/><span style="font-size:0.78rem;color:var(--muted)">${esc(c.provider)}</span></td>
                    <td><span class="badge badge-neutral">${esc(c.type)}</span></td>
                    <td style="font-size:0.8rem">${c.streams.map(id => esc(streamShort(id))).join(', ')}</td>
                    <td class="mono" style="font-size:0.82rem">${formatDate(c.deadline)}</td>
                    <td style="font-size:0.82rem">${esc(c.fee)}</td>
                    <td><button class="btn btn-danger btn-sm" data-del-course="${esc(c.id)}">Delete</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}

        ${state.adminTab === 'placements' ? `
          <div style="display:flex;justify-content:flex-end;margin-bottom:14px">
            <button class="btn btn-primary btn-sm" id="btnAddPlacement">${iconSvg('plus', 15)} Add Placement Drive</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Company &amp; Role</th><th>Stream</th><th>Package</th><th>Location</th><th>Deadline</th><th>Actions</th></tr></thead>
              <tbody>
                ${ad.placementDrives.map(p => `
                  <tr>
                    <td><strong>${esc(p.company)}</strong><br/><span style="font-size:0.78rem;color:var(--muted)">${esc(p.role)}</span></td>
                    <td><span class="badge badge-neutral">${esc(streamShort(p.streamId))}</span></td>
                    <td class="mono" style="font-size:0.82rem">${esc(p.package)}</td>
                    <td style="font-size:0.82rem">${esc(p.location)}</td>
                    <td class="mono" style="font-size:0.82rem">${formatDate(p.deadline)}</td>
                    <td><button class="btn btn-danger btn-sm" data-del-placement="${esc(p.id)}">Delete</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}

        ${state.adminTab === 'aptitude' ? `
          <div style="display:flex;justify-content:flex-end;margin-bottom:14px">
            <button class="btn btn-primary btn-sm" id="btnAddAptitude">${iconSvg('plus', 15)} Add Aptitude Platform</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Platform</th><th>Category</th><th>Streams</th><th>Cost</th><th>Actions</th></tr></thead>
              <tbody>
                ${ad.aptitudeLinks.map(a => `
                  <tr>
                    <td><a href="${esc(safeUrl(a.url))}" target="_blank" rel="noopener noreferrer" style="font-weight:600;color:var(--navy)">${esc(a.title)} ↗</a></td>
                    <td>${esc(a.category)}</td>
                    <td style="font-size:0.8rem">${a.streamIds.map(id => esc(streamShort(id))).join(', ')}</td>
                    <td><span class="badge badge-sage">${esc(a.cost)}</span></td>
                    <td><button class="btn btn-danger btn-sm" data-del-apt="${esc(a.id)}">Delete</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}

        ${state.adminTab === 'inquiries' ? `
          <div style="display:flex;flex-direction:column;gap:14px">
            ${ad.inquiries.map(inq => `
              <div class="card">
                <div class="item-top" style="margin-bottom:8px">
                  <div>
                    <span class="badge ${inq.status === 'Responded' ? 'badge-sage' : 'badge-amber'}">${esc(inq.status)}</span>
                    <span class="badge badge-neutral" style="margin-left:4px">${esc(streamShort(inq.streamId))}</span>
                    <h3 style="margin-top:6px">${esc(inq.subject)}</h3>
                    <div class="item-provider">${esc(inq.studentName)} (${esc(inq.studentEmail)}) · ${formatDate(inq.createdAt)}</div>
                  </div>
                </div>
                <p style="font-size:0.9rem;margin-bottom:12px">${esc(inq.message)}</p>
                <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end">
                  <textarea class="textarea" style="min-height:64px;flex:1" id="reply-${esc(inq.id)}" placeholder="Write counsellor reply...">${esc(inq.adminReply || '')}</textarea>
                  <button class="btn btn-primary btn-sm" data-reply-inq="${esc(inq.id)}">Send Reply</button>
                </div>
              </div>
            `).join('') || '<div class="empty-state">No counselling inquiries yet.</div>'}
          </div>
        ` : ''}
      </div>
    `;
  }

  // ---------------- MODALS ----------------
  function openAuthModal(mode = 'login', hintRole = 'student') {
    const html = `
      <h2 style="font-family:var(--font-display);font-size:1.55rem;margin-bottom:6px">${mode === 'login' ? 'Sign in to CareerCompass' : 'Create Student Account'}</h2>
      <p style="color:var(--muted);font-size:0.88rem;margin-bottom:16px">${mode === 'login' ? 'Students track scholarships & quiz scores. Admins manage student data & portal content.' : 'Personalize career roadmaps, bookmark scholarships, and receive stream-matched alerts.'}</p>

      <div class="subtabs" style="margin-bottom:16px">
        <button class="subtab ${mode === 'login' ? 'active' : ''}" id="authTabLogin">Sign In</button>
        <button class="subtab ${mode === 'register' ? 'active' : ''}" id="authTabRegister">Student Register</button>
      </div>

      <div id="authError" class="error-inline hidden"></div>

      ${mode === 'login' ? `
        <form id="loginForm">
          <div class="field" style="margin-bottom:12px">
            <label>Email</label>
            <input class="input" id="loginEmail" type="email" required placeholder="${hintRole === 'admin' ? 'admin@careercompass.edu' : 'you@example.com'}" />
          </div>
          <div class="field" style="margin-bottom:16px">
            <label>Password</label>
            <input class="input" id="loginPassword" type="password" required placeholder="••••••••" />
          </div>
          <button class="btn btn-primary" style="width:100%" type="submit">Sign In</button>
        </form>
        <div class="demo-box">
          <strong>Quick Demo Access:</strong>
          <div class="demo-btns">
            <button class="btn btn-outline btn-sm" type="button" id="fillDemoAdmin">Fill Demo Admin</button>
            <button class="btn btn-outline btn-sm" type="button" id="fillDemoStudent">Fill Demo Student</button>
          </div>
        </div>
      ` : `
        <form id="registerForm">
          <div class="form-grid">
            <div class="field">
              <label>Full Name</label>
              <input class="input" id="regName" required placeholder="Priya Nair" />
            </div>
            <div class="field">
              <label>Email</label>
              <input class="input" id="regEmail" type="email" required placeholder="priya@student.edu" />
            </div>
            <div class="field">
              <label>Password (min 6 chars)</label>
              <input class="input" id="regPassword" type="password" required minlength="6" />
            </div>
            <div class="field">
              <label>Phone</label>
              <input class="input" id="regPhone" placeholder="+91 98..." />
            </div>
            <div class="field">
              <label>Career Stream</label>
              <select class="select" id="regStream">
                ${state.streams.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label>Sub-Branch / Focus</label>
              <input class="input" id="regSub" placeholder="e.g., CS, EC, MBBS, Corporate Law" />
            </div>
            <div class="field">
              <label>Education Level</label>
              <input class="input" id="regEdu" value="Class 12 / UG 1st Year" />
            </div>
            <div class="field">
              <label>City</label>
              <input class="input" id="regCity" placeholder="e.g., Bengaluru" />
            </div>
            <div class="field full">
              <label>Institution / School</label>
              <input class="input" id="regInst" placeholder="School or college name" />
            </div>
          </div>
          <button class="btn btn-primary" style="width:100%;margin-top:16px" type="submit">Create Student Account</button>
        </form>
      `}
    `;

    openModal(html);
    document.getElementById('authTabLogin').onclick = () => openAuthModal('login');
    document.getElementById('authTabRegister').onclick = () => openAuthModal('register');

    if (mode === 'login') {
      document.getElementById('fillDemoAdmin').onclick = () => {
        document.getElementById('loginEmail').value = 'admin@careercompass.edu';
        document.getElementById('loginPassword').value = 'Admin@2026';
      };
      document.getElementById('fillDemoStudent').onclick = () => {
        document.getElementById('loginEmail').value = 'aarav.sharma@student.edu';
        document.getElementById('loginPassword').value = 'Student@2026';
      };
      document.getElementById('loginForm').onsubmit = async (e) => {
        e.preventDefault();
        const errBox = document.getElementById('authError');
        errBox.classList.add('hidden');
        try {
          const data = await api('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({
              email: document.getElementById('loginEmail').value,
              password: document.getElementById('loginPassword').value
            })
          });
          state.token = data.token;
          localStorage.setItem('cc_token', data.token);
          state.currentUser = data.user;
          updateHeaderAuth();
          closeModal();
          toast(`Welcome back, ${data.user.name}!`, 'success');
          if (data.user.role === 'admin') setView('admin');
          else setView('student');
        } catch (err) {
          errBox.textContent = err.message;
          errBox.classList.remove('hidden');
        }
      };
    } else {
      document.getElementById('registerForm').onsubmit = async (e) => {
        e.preventDefault();
        const errBox = document.getElementById('authError');
        errBox.classList.add('hidden');
        try {
          const data = await api('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({
              name: document.getElementById('regName').value,
              email: document.getElementById('regEmail').value,
              password: document.getElementById('regPassword').value,
              phone: document.getElementById('regPhone').value,
              streamId: document.getElementById('regStream').value,
              subBranch: document.getElementById('regSub').value,
              educationLevel: document.getElementById('regEdu').value,
              city: document.getElementById('regCity').value,
              institution: document.getElementById('regInst').value
            })
          });
          state.token = data.token;
          localStorage.setItem('cc_token', data.token);
          state.currentUser = data.user;
          updateHeaderAuth();
          closeModal();
          toast('Account created! Welcome to CareerCompass.', 'success');
          setView('student');
        } catch (err) {
          errBox.textContent = err.message;
          errBox.classList.remove('hidden');
        }
      };
    }
  }

  function openStreamFinderModal() {
    openModal(`
      <h2 style="font-family:var(--font-display);font-size:1.5rem;margin-bottom:6px">Quick Stream Finder</h2>
      <p style="color:var(--muted);font-size:0.88rem;margin-bottom:16px">Pick the activity you enjoy most to get a tailored career stream recommendation.</p>
      <form id="finderForm" style="display:flex;flex-direction:column;gap:14px">
        <div class="field">
          <label>1. What kind of problem excites you most?</label>
          <select class="select" id="f1">
            <option value="engineering-cs">Building software, apps, AI, or algorithms</option>
            <option value="engineering-ec">Designing chips, circuits, robots, or 5G hardware</option>
            <option value="engineering-core">Engineering vehicles, aircraft, bridges, or energy systems</option>
            <option value="medical">Diagnosing patients, biology, surgery, or saving lives</option>
            <option value="law">Debating justice, reading cases, contracts, or policy</option>
            <option value="commerce">Analyzing markets, accounting, business strategy, or finance</option>
            <option value="design">Designing intuitive products, visuals, or architecture</option>
            <option value="civil-services">Public administration, diplomacy, defence, or governance</option>
          </select>
        </div>
        <div class="field">
          <label>2. Preferred daily working style?</label>
          <select class="select" id="f2">
            <option value="engineering-cs">Deep problem-solving on code &amp; data</option>
            <option value="medical">Hands-on clinical care &amp; continuous learning</option>
            <option value="law">Reading, drafting, negotiating &amp; advocacy</option>
            <option value="engineering-ec">Prototyping hardware + embedded code</option>
            <option value="commerce">Numbers, spreadsheets, client advisory &amp; strategy</option>
            <option value="design">Sketching, prototyping &amp; user empathy</option>
            <option value="civil-services">Leadership, field impact &amp; national service</option>
            <option value="engineering-core">Physical systems, labs, CAD &amp; site execution</option>
          </select>
        </div>
        <button class="btn btn-accent" type="submit">Reveal My Recommended Stream</button>
      </form>
    `);

    document.getElementById('finderForm').onsubmit = (e) => {
      e.preventDefault();
      const sId = document.getElementById('f1').value;
      const st = getStream(sId);
      closeModal();
      toast(`Best match: ${st ? st.name : sId}`, 'success');
      setView('careers', { streamId: sId });
    };
  }

  function openScholarshipModal(existing = null) {
    const isEdit = Boolean(existing);
    const selectedStreams = existing ? existing.streams : ['all'];

    openModal(`
      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:14px">${isEdit ? 'Edit Scholarship' : 'Add New Scholarship'}</h2>
      <div id="schModalErr" class="error-inline hidden"></div>
      <form id="schAdminForm">
        <div class="form-grid">
          <div class="field full">
            <label>Scholarship Title</label>
            <input class="input" id="msTitle" required value="${esc(existing?.title || '')}" placeholder="e.g., National Merit Tech Grant 2027" />
          </div>
          <div class="field">
            <label>Provider / Organization</label>
            <input class="input" id="msProvider" required value="${esc(existing?.provider || '')}" placeholder="e.g., Ministry of Education" />
          </div>
          <div class="field">
            <label>Grant Amount</label>
            <input class="input" id="msAmount" required value="${esc(existing?.amount || '')}" placeholder="e.g., ₹50,000 / year" />
          </div>
          <div class="field">
            <label>Deadline</label>
            <input class="input" id="msDeadline" type="date" required value="${esc(existing?.deadline || '2027-03-31')}" />
          </div>
          <div class="field">
            <label>Category</label>
            <select class="select" id="msCategory">
              ${['Merit', 'Need-based', 'Government', 'Women in STEM', 'International'].map(c => `<option value="${c}" ${existing?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="field full">
            <label>Applicable Streams</label>
            <div class="checkbox-grid">
              <label class="check-pill"><input type="checkbox" name="msStream" value="all" ${selectedStreams.includes('all') ? 'checked' : ''} /> All Streams</label>
              ${state.streams.map(s => `<label class="check-pill"><input type="checkbox" name="msStream" value="${esc(s.id)}" ${selectedStreams.includes(s.id) ? 'checked' : ''} /> ${esc(s.shortName)}</label>`).join('')}
            </div>
          </div>
          <div class="field full">
            <label>Eligibility Criteria</label>
            <input class="input" id="msElig" value="${esc(existing?.eligibility || '')}" placeholder="e.g., UG 1st year, family income ≤ ₹5 Lakh" />
          </div>
          <div class="field full">
            <label>Description</label>
            <textarea class="textarea" id="msDesc">${esc(existing?.description || '')}</textarea>
          </div>
          <div class="field full">
            <label>Official Application URL</label>
            <input class="input" id="msUrl" type="url" value="${esc(existing?.url || 'https://scholarships.gov.in/')}" required />
          </div>
          <div class="field">
            <label class="check-pill" style="width:fit-content"><input type="checkbox" id="msActive" ${existing?.active === false ? '' : 'checked'} /> Published (Active)</label>
          </div>
          <div class="field">
            <label class="check-pill" style="width:fit-content"><input type="checkbox" id="msFeatured" ${existing?.featured ? 'checked' : ''} /> Feature on homepage</label>
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px">
          <button type="button" class="btn btn-outline btn-sm" id="msCancel">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm">${isEdit ? 'Save Changes' : 'Publish Scholarship'}</button>
        </div>
      </form>
    `, true);

    document.getElementById('msCancel').onclick = closeModal;
    document.getElementById('schAdminForm').onsubmit = async (e) => {
      e.preventDefault();
      const streams = [...document.querySelectorAll('input[name="msStream"]:checked')].map(el => el.value);
      const payload = {
        title: document.getElementById('msTitle').value,
        provider: document.getElementById('msProvider').value,
        amount: document.getElementById('msAmount').value,
        deadline: document.getElementById('msDeadline').value,
        category: document.getElementById('msCategory').value,
        streams: streams.length ? streams : ['all'],
        eligibility: document.getElementById('msElig').value,
        description: document.getElementById('msDesc').value,
        url: document.getElementById('msUrl').value,
        active: document.getElementById('msActive').checked,
        featured: document.getElementById('msFeatured').checked
      };
      try {
        if (isEdit) {
          await api(`/api/admin/scholarships/${existing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
          toast('Scholarship updated!', 'success');
        } else {
          await api('/api/admin/scholarships', { method: 'POST', body: JSON.stringify(payload) });
          toast('Scholarship published!', 'success');
        }
        closeModal();
        await loadAdminData();
        render();
      } catch (err) {
        const box = document.getElementById('schModalErr');
        box.textContent = err.message;
        box.classList.remove('hidden');
      }
    };
  }

  function openStudentDetailModal(st) {
    const savedNames = (st.savedScholarships || []).map(id => {
      const f = state.scholarships.find(s => s.id === id);
      return f ? f.title : id;
    });
    const inqs = (state.adminData?.inquiries || []).filter(i => i.studentId === st.id || i.studentEmail === st.email);
    openModal(`
      <h2 style="font-family:var(--font-display);font-size:1.5rem;margin-bottom:4px">${esc(st.name)}</h2>
      <p style="color:var(--muted);font-size:0.86rem;margin-bottom:16px">${esc(st.email)} · ${esc(st.phone || 'No phone')} · Joined ${formatDate(st.createdAt)}</p>
      <div class="detail-metrics" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:16px">
        <div class="metric-box"><div class="label">Career Stream</div><div class="value">${esc(streamShort(st.streamId))}</div><div style="font-size:0.78rem;color:var(--muted)">${esc(st.subBranch || 'General')}</div></div>
        <div class="metric-box"><div class="label">Education</div><div class="value">${esc(st.educationLevel || '—')}</div><div style="font-size:0.78rem;color:var(--muted)">${esc(st.institution || '')} ${esc(st.graduationYear || '')}</div></div>
      </div>
      <div style="margin-bottom:14px">
        <h4 style="font-size:0.84rem;margin-bottom:4px">Career Goal</h4>
        <p style="font-size:0.88rem;color:var(--muted)">${esc(st.careerGoal || 'Not specified')}</p>
      </div>
      <div style="margin-bottom:14px">
        <h4 style="font-size:0.84rem;margin-bottom:4px">Saved Scholarships (${savedNames.length})</h4>
        <div class="tag-list">${savedNames.length ? savedNames.map(n => `<span class="tag">${esc(n)}</span>`).join('') : '<span style="font-size:0.84rem;color:var(--muted)">None saved yet.</span>'}</div>
      </div>
      <div style="margin-bottom:14px">
        <h4 style="font-size:0.84rem;margin-bottom:4px">Alert Subscriptions</h4>
        <div class="tag-list">${(st.subscribedAlerts || []).map(a => `<span class="badge badge-sage">${esc(streamShort(a))}</span>`).join('') || '<span style="font-size:0.84rem;color:var(--muted)">None</span>'}</div>
      </div>
      <div style="margin-bottom:14px">
        <h4 style="font-size:0.84rem;margin-bottom:4px">Quiz Attempts (${(st.quizAttempts || []).length})</h4>
        ${(st.quizAttempts || []).length ? st.quizAttempts.map(a => `<div style="font-size:0.85rem;margin-bottom:4px">${esc(streamShort(a.stream))} — <strong class="mono">${a.score}/${a.total}</strong> on ${formatDate(a.date)}</div>`).join('') : '<p style="font-size:0.84rem;color:var(--muted)">No attempts yet.</p>'}
      </div>
      <div>
        <h4 style="font-size:0.84rem;margin-bottom:4px">Counselling Inquiries (${inqs.length})</h4>
        ${inqs.length ? inqs.map(i => `<div style="font-size:0.84rem;padding:8px;background:var(--surface-tint);border-radius:8px;margin-bottom:6px"><strong>${esc(i.subject)}</strong> (${esc(i.status)})<br/><span style="color:var(--muted)">${esc(i.message)}</span></div>`).join('') : '<p style="font-size:0.84rem;color:var(--muted)">None submitted.</p>'}
      </div>
    `, true);
  }

  function openAddCourseModal() {
    openModal(`
      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:14px">Add Course / Exam Alert</h2>
      <form id="mcForm">
        <div class="form-grid">
          <div class="field full"><label>Title</label><input class="input" id="mcTitle" required /></div>
          <div class="field"><label>Provider</label><input class="input" id="mcProv" required /></div>
          <div class="field"><label>Type</label><input class="input" id="mcType" value="Free Certification Course" /></div>
          <div class="field"><label>Deadline</label><input class="input" id="mcDate" type="date" value="2027-03-15" required /></div>
          <div class="field"><label>Fee</label><input class="input" id="mcFee" value="Free" /></div>
          <div class="field full"><label>URL</label><input class="input" id="mcUrl" type="url" required value="https://swayam.gov.in/" /></div>
          <div class="field full"><label>Description</label><textarea class="textarea" id="mcDesc"></textarea></div>
          <div class="field full"><label>Streams</label>
            <div class="checkbox-grid">${state.streams.map(s => `<label class="check-pill"><input type="checkbox" name="mcStr" value="${esc(s.id)}" ${s.id === 'engineering-cs' ? 'checked' : ''} /> ${esc(s.shortName)}</label>`).join('')}</div>
          </div>
        </div>
        <button class="btn btn-primary btn-sm" style="margin-top:16px" type="submit">Publish Alert</button>
      </form>
    `, true);
    document.getElementById('mcForm').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api('/api/admin/courses', {
          method: 'POST',
          body: JSON.stringify({
            title: document.getElementById('mcTitle').value,
            provider: document.getElementById('mcProv').value,
            type: document.getElementById('mcType').value,
            deadline: document.getElementById('mcDate').value,
            fee: document.getElementById('mcFee').value,
            url: document.getElementById('mcUrl').value,
            description: document.getElementById('mcDesc').value,
            streams: [...document.querySelectorAll('input[name="mcStr"]:checked')].map(el => el.value)
          })
        });
        closeModal(); toast('Course alert added!', 'success'); await loadAdminData(); render();
      } catch (err) { toast(err.message, 'error'); }
    };
  }

  function openAddPlacementModal() {
    openModal(`
      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:14px">Add Placement Drive</h2>
      <form id="mpForm">
        <div class="form-grid">
          <div class="field"><label>Company</label><input class="input" id="mpComp" required /></div>
          <div class="field"><label>Role</label><input class="input" id="mpRole" required /></div>
          <div class="field"><label>Stream</label><select class="select" id="mpStr">${state.streams.map(s => `<option value="${esc(s.id)}">${esc(s.shortName)}</option>`).join('')}</select></div>
          <div class="field"><label>Package</label><input class="input" id="mpPkg" required placeholder="₹10 – ₹15 LPA" /></div>
          <div class="field"><label>Location</label><input class="input" id="mpLoc" value="Bengaluru / Hybrid" /></div>
          <div class="field"><label>Deadline</label><input class="input" id="mpDate" type="date" value="2027-03-31" /></div>
          <div class="field full"><label>Eligibility</label><input class="input" id="mpElig" placeholder="2027 graduates, 60%+" /></div>
          <div class="field full"><label>Careers URL</label><input class="input" id="mpUrl" type="url" required value="https://www.linkedin.com/jobs/" /></div>
        </div>
        <button class="btn btn-primary btn-sm" style="margin-top:16px" type="submit">Post Placement Drive</button>
      </form>
    `, true);
    document.getElementById('mpForm').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api('/api/admin/placements', {
          method: 'POST',
          body: JSON.stringify({
            company: document.getElementById('mpComp').value,
            role: document.getElementById('mpRole').value,
            streamId: document.getElementById('mpStr').value,
            package: document.getElementById('mpPkg').value,
            location: document.getElementById('mpLoc').value,
            deadline: document.getElementById('mpDate').value,
            eligibility: document.getElementById('mpElig').value,
            url: document.getElementById('mpUrl').value
          })
        });
        closeModal(); toast('Placement drive posted!', 'success'); await loadAdminData(); render();
      } catch (err) { toast(err.message, 'error'); }
    };
  }

  function openAddAptitudeModal() {
    openModal(`
      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:14px">Add Aptitude Platform</h2>
      <form id="maForm">
        <div class="form-grid">
          <div class="field"><label>Platform Name</label><input class="input" id="maTitle" required placeholder="e.g., Exercism" /></div>
          <div class="field"><label>Category</label><input class="input" id="maCat" value="Practice Tests" /></div>
          <div class="field"><label>Cost</label><input class="input" id="maCost" value="Free" /></div>
          <div class="field"><label>Difficulty</label><input class="input" id="maDiff" value="All Levels" /></div>
          <div class="field full"><label>External URL</label><input class="input" id="maUrl" type="url" required placeholder="https://..." /></div>
          <div class="field full"><label>Description</label><textarea class="textarea" id="maDesc"></textarea></div>
          <div class="field full"><label>Recommended Streams</label>
            <div class="checkbox-grid">${state.streams.map(s => `<label class="check-pill"><input type="checkbox" name="maStr" value="${esc(s.id)}" ${s.id === 'engineering-cs' ? 'checked' : ''} /> ${esc(s.shortName)}</label>`).join('')}</div>
          </div>
        </div>
        <button class="btn btn-primary btn-sm" style="margin-top:16px" type="submit">Add Platform</button>
      </form>
    `, true);
    document.getElementById('maForm').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api('/api/admin/aptitude', {
          method: 'POST',
          body: JSON.stringify({
            title: document.getElementById('maTitle').value,
            category: document.getElementById('maCat').value,
            cost: document.getElementById('maCost').value,
            difficulty: document.getElementById('maDiff').value,
            url: document.getElementById('maUrl').value,
            description: document.getElementById('maDesc').value,
            streamIds: [...document.querySelectorAll('input[name="maStr"]:checked')].map(el => el.value)
          })
        });
        closeModal(); toast('Aptitude platform added!', 'success'); await loadAdminData(); render();
      } catch (err) { toast(err.message, 'error'); }
    };
  }

  // ---------------- EVENT BINDINGS ----------------
  function bindViewEvents() {
    document.querySelectorAll('[data-nav]').forEach(el => {
      el.onclick = () => setView(el.dataset.nav);
    });
    document.querySelectorAll('[data-open-stream]').forEach(el => {
      el.onclick = () => setView('careers', { streamId: el.dataset.openStream });
    });
    document.querySelectorAll('[data-select-stream]').forEach(el => {
      el.onclick = () => {
        state.selectedStreamId = el.dataset.selectStream;
        render();
        document.getElementById('streamDetailPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
    document.querySelectorAll('[data-career-cat]').forEach(el => {
      el.onclick = () => { state.careerCategory = el.dataset.careerCat; render(); };
    });
    document.querySelectorAll('[data-jump-aptitude]').forEach(el => {
      el.onclick = () => setView('aptitude', { streamId: el.dataset.jumpAptitude });
    });
    document.querySelectorAll('[data-jump-scholarships]').forEach(el => {
      el.onclick = () => setView('scholarships', { streamId: el.dataset.jumpScholarships });
    });
    document.querySelectorAll('[data-jump-placements]').forEach(el => {
      el.onclick = () => setView('placements', { streamId: el.dataset.jumpPlacements, tab: 'drives' });
    });
    document.querySelectorAll('[data-apt-stream]').forEach(el => {
      el.onclick = () => { state.aptitudeStreamId = el.dataset.aptStream; render(); };
    });
    document.querySelectorAll('[data-toggle-save]').forEach(el => {
      el.onclick = async (e) => {
        e.stopPropagation();
        if (!state.currentUser) {
          toast('Sign in as a student to save scholarships.');
          openAuthModal('login');
          return;
        }
        try {
          const res = await api(`/api/student/scholarships/${el.dataset.toggleSave}/toggle`, { method: 'POST' });
          state.currentUser.savedScholarships = res.savedScholarships;
          toast(res.saved ? 'Scholarship saved to your account.' : 'Removed from saved list.', 'success');
          render();
        } catch (err) { toast(err.message, 'error'); }
      };
    });

    const sfBtn = document.getElementById('btnStreamFinder');
    if (sfBtn) sfBtn.onclick = openStreamFinderModal;

    // Quiz bindings
    const qSel = document.getElementById('quizStreamSelect');
    if (qSel) qSel.onchange = () => { state.quizStreamFilter = qSel.value; state.quizResult = null; render(); };
    document.querySelectorAll('[data-quiz-q]').forEach(btn => {
      btn.onclick = () => {
        if (state.quizResult) return;
        state.quizAnswers[btn.dataset.quizQ] = Number(btn.dataset.quizOpt);
        render();
      };
    });
    const qSub = document.getElementById('btnQuizSubmit');
    if (qSub) qSub.onclick = async () => {
      const qs = getFilteredQuizQuestions();
      const answers = {};
      qs.forEach(q => { if (state.quizAnswers[q.id] !== undefined) answers[q.id] = state.quizAnswers[q.id]; });
      if (!Object.keys(answers).length) { toast('Please answer at least one question first.', 'error'); return; }
      try {
        const res = await api('/api/quiz/submit', { method: 'POST', body: JSON.stringify({ answers, stream: state.quizStreamFilter }) });
        state.quizResult = res;
        toast(`Quiz complete! You scored ${res.score}/${res.total}.`, 'success');
        if (state.currentUser) loadMe();
        render();
      } catch (err) { toast(err.message, 'error'); }
    };
    const qRes = document.getElementById('btnQuizReset');
    if (qRes) qRes.onclick = () => { state.quizAnswers = {}; state.quizResult = null; render(); };

    // Scholarship filters
    const schSearch = document.getElementById('schSearch');
    if (schSearch) {
      schSearch.oninput = () => {
        state.scholarshipQuery = schSearch.value;
        const pos = schSearch.selectionStart;
        render();
        const el = document.getElementById('schSearch');
        el.focus();
        el.setSelectionRange(pos, pos);
      };
    }
    const schStream = document.getElementById('schStream');
    if (schStream) schStream.onchange = () => { state.scholarshipStream = schStream.value; render(); };
    const schCat = document.getElementById('schCategory');
    if (schCat) schCat.onchange = () => { state.scholarshipCategory = schCat.value; render(); };
    const schStatus = document.getElementById('schStatus');
    if (schStatus) schStatus.onchange = () => { state.scholarshipStatus = schStatus.value; render(); };
    const subSch = document.getElementById('btnSubScholarship');
    if (subSch) subSch.onclick = async () => {
      if (!state.currentUser) { openAuthModal('register'); return; }
      try {
        const res = await api('/api/student/alerts/toggle', { method: 'POST', body: JSON.stringify({ topic: 'scholarships' }) });
        state.currentUser.subscribedAlerts = res.subscribedAlerts;
        toast(res.subscribed ? 'Subscribed to scholarship alerts!' : 'Unsubscribed from scholarship alerts.', 'success');
        render();
      } catch (err) { toast(err.message, 'error'); }
    };

    // Placements tabs & filters
    document.querySelectorAll('[data-plc-tab]').forEach(el => {
      el.onclick = () => { state.placementsTab = el.dataset.plcTab; render(); };
    });
    document.querySelectorAll('[data-plc-stream]').forEach(el => {
      el.onclick = () => { state.placementStream = el.dataset.plcStream; render(); };
    });

    // Counsellor inquiry
    const inqForm = document.getElementById('inquiryForm');
    if (inqForm) inqForm.onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api('/api/inquiries', {
          method: 'POST',
          body: JSON.stringify({
            studentName: document.getElementById('inqName').value,
            studentEmail: document.getElementById('inqEmail').value,
            streamId: document.getElementById('inqStream').value,
            subject: document.getElementById('inqSubject').value,
            message: document.getElementById('inqMsg').value
          })
        });
        toast('Question sent to counsellor! Check your portal for replies.', 'success');
        inqForm.reset();
        if (state.currentUser) {
          await loadMe();
        }
      } catch (err) { toast(err.message, 'error'); }
    };
    const csBtn = document.getElementById('btnCounsellorSignup');
    if (csBtn) csBtn.onclick = () => openAuthModal('register');

    // Student profile form
    const pfForm = document.getElementById('studentProfileForm');
    if (pfForm) pfForm.onsubmit = async (e) => {
      e.preventDefault();
      try {
        const res = await api('/api/student/profile', {
          method: 'PUT',
          body: JSON.stringify({
            name: document.getElementById('pfName').value,
            phone: document.getElementById('pfPhone').value,
            city: document.getElementById('pfCity').value,
            educationLevel: document.getElementById('pfEdu').value,
            streamId: document.getElementById('pfStream').value,
            subBranch: document.getElementById('pfSub').value,
            institution: document.getElementById('pfInst').value,
            graduationYear: document.getElementById('pfGrad').value,
            careerGoal: document.getElementById('pfGoal').value
          })
        });
        state.currentUser = res.user;
        updateHeaderAuth();
        toast('Profile saved!', 'success');
        render();
      } catch (err) { toast(err.message, 'error'); }
    };

    // Admin actions
    document.querySelectorAll('[data-admin-tab]').forEach(el => {
      el.onclick = () => { state.adminTab = el.dataset.adminTab; render(); };
    });
    const aStuQ = document.getElementById('adminStuSearch');
    if (aStuQ) {
      aStuQ.oninput = () => {
        state.adminStudentQuery = aStuQ.value;
        const pos = aStuQ.selectionStart;
        render();
        const el = document.getElementById('adminStuSearch');
        el.focus();
        el.setSelectionRange(pos, pos);
      };
    }
    const aStuS = document.getElementById('adminStuStream');
    if (aStuS) aStuS.onchange = () => { state.adminStudentStream = aStuS.value; render(); };

    const expBtn = document.getElementById('btnExportCsv');
    if (expBtn) expBtn.onclick = async () => {
      try {
        const res = await fetch('/api/admin/students/export', {
          headers: state.token ? { Authorization: `Bearer ${state.token}` } : {},
          credentials: 'same-origin'
        });
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'careercompass-students.csv';
        a.click();
        URL.revokeObjectURL(url);
        toast('Student directory exported as CSV.', 'success');
      } catch { toast('Export failed.', 'error'); }
    };

    const addSch1 = document.getElementById('btnAdminNewSch');
    if (addSch1) addSch1.onclick = () => openScholarshipModal();
    const addSch2 = document.getElementById('btnAddSchTab');
    if (addSch2) addSch2.onclick = () => openScholarshipModal();
    const addCrs = document.getElementById('btnAddCourse');
    if (addCrs) addCrs.onclick = openAddCourseModal;
    const addPlc = document.getElementById('btnAddPlacement');
    if (addPlc) addPlc.onclick = openAddPlacementModal;
    const addApt = document.getElementById('btnAddAptitude');
    if (addApt) addApt.onclick = openAddAptitudeModal;

    document.querySelectorAll('[data-view-student]').forEach(el => {
      el.onclick = () => {
        const st = state.adminData.students.find(s => s.id === el.dataset.viewStudent);
        if (st) openStudentDetailModal(st);
      };
    });
    document.querySelectorAll('[data-del-student]').forEach(el => {
      el.onclick = async () => {
        if (!confirm('Remove this student account permanently?')) return;
        await api(`/api/admin/students/${el.dataset.delStudent}`, { method: 'DELETE' });
        toast('Student removed.'); await loadAdminData(); render();
      };
    });
    document.querySelectorAll('[data-edit-sch]').forEach(el => {
      el.onclick = () => {
        const s = state.adminData.scholarships.find(x => x.id === el.dataset.editSch);
        if (s) openScholarshipModal(s);
      };
    });
    document.querySelectorAll('[data-toggle-sch]').forEach(el => {
      el.onclick = async () => {
        const s = state.adminData.scholarships.find(x => x.id === el.dataset.toggleSch);
        if (!s) return;
        await api(`/api/admin/scholarships/${s.id}`, { method: 'PUT', body: JSON.stringify({ active: s.active === false }) });
        toast(s.active === false ? 'Scholarship activated.' : 'Scholarship archived.', 'success');
        await loadAdminData(); render();
      };
    });
    document.querySelectorAll('[data-del-sch]').forEach(el => {
      el.onclick = async () => {
        if (!confirm('Delete this scholarship?')) return;
        await api(`/api/admin/scholarships/${el.dataset.delSch}`, { method: 'DELETE' });
        toast('Scholarship deleted.'); await loadAdminData(); render();
      };
    });
    document.querySelectorAll('[data-del-course]').forEach(el => {
      el.onclick = async () => {
        await api(`/api/admin/courses/${el.dataset.delCourse}`, { method: 'DELETE' });
        toast('Course alert removed.'); await loadAdminData(); render();
      };
    });
    document.querySelectorAll('[data-del-placement]').forEach(el => {
      el.onclick = async () => {
        await api(`/api/admin/placements/${el.dataset.delPlacement}`, { method: 'DELETE' });
        toast('Placement drive removed.'); await loadAdminData(); render();
      };
    });
    document.querySelectorAll('[data-del-apt]').forEach(el => {
      el.onclick = async () => {
        await api(`/api/admin/aptitude/${el.dataset.delApt}`, { method: 'DELETE' });
        toast('Aptitude link removed.'); await loadAdminData(); render();
      };
    });
    document.querySelectorAll('[data-reply-inq]').forEach(el => {
      el.onclick = async () => {
        const id = el.dataset.replyInq;
        const reply = document.getElementById(`reply-${id}`).value.trim();
        if (!reply) { toast('Write a reply before saving.', 'error'); return; }
        await api(`/api/admin/inquiries/${id}`, { method: 'PUT', body: JSON.stringify({ status: 'Responded', adminReply: reply }) });
        toast('Reply saved & marked Responded.', 'success');
        await loadAdminData(); render();
      };
    });
  }

  // ---------------- GLOBAL LISTENERS ----------------
  function initGlobal() {
    document.getElementById('modalClose').onclick = closeModal;
    document.getElementById('modalBackdrop').onclick = (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

    document.querySelectorAll('.site-footer [data-stream-jump]').forEach(btn => {
      btn.onclick = () => setView('careers', { streamId: btn.dataset.streamJump });
    });
    document.getElementById('footerStudentLogin').onclick = () => {
      if (state.currentUser?.role === 'student') setView('student');
      else openAuthModal('login', 'student');
    };
    document.getElementById('footerAdminLogin').onclick = () => {
      if (state.currentUser?.role === 'admin') setView('admin');
      else openAuthModal('login', 'admin');
    };
  }

  async function boot() {
    initGlobal();
    try {
      await loadBootstrap();
      render();
    } catch (err) {
      document.getElementById('appMain').innerHTML = `
        <div class="container loading-state">
          <h2>Unable to load portal</h2>
          <p style="margin-top:8px">${esc(err.message)}</p>
        </div>
      `;
    }
  }

  boot();
})();
