/* Client-side localStorage API adapter for GitHub Pages static deployment */
(() => {
  const DB_KEY = 'career_compass_gh_pages_v1';
  const origFetch = window.fetch.bind(window);

  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function uid(p) { return `${p}-${Math.random().toString(36).slice(2, 10)}`; }
  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const fresh = clone(window.CC_SEED);
    localStorage.setItem(DB_KEY, JSON.stringify(fresh));
    return fresh;
  }
  function saveDb(db) { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
  function safeUser(u) {
    if (!u) return null;
    const { demoPassword, passwordHash, ...rest } = u;
    return rest;
  }
  function getUser(db, opts) {
    const h = (opts && opts.headers) || {};
    const auth = h.Authorization || h.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : (localStorage.getItem('cc_token') || '');
    if (!token.startsWith('demo:')) return null;
    const id = token.slice(5);
    return db.users.find(u => u.id === id) || null;
  }
  function jsonRes(data, status = 200) {
    return new Response(JSON.stringify(data), {
      status,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  window.fetch = async (input, opts = {}) => {
    const urlStr = typeof input === 'string' ? input : input.url;
    let parsed;
    try { parsed = new URL(urlStr, window.location.origin); } catch { return origFetch(input, opts); }
    const p = parsed.pathname;
    if (!p.startsWith('/api/')) return origFetch(input, opts);

    const method = (opts.method || 'GET').toUpperCase();
    const body = opts.body && typeof opts.body === 'string' ? JSON.parse(opts.body) : {};
    const db = loadDb();
    const user = getUser(db, opts);

    // Health
    if (p === '/api/health') return jsonRes({ status: 'ok', mode: 'static-pages' });

    // Bootstrap
    if (p === '/api/bootstrap') {
      const isAdmin = user && user.role === 'admin';
      return jsonRes({
        streams: db.streams,
        aptitudeLinks: db.aptitudeLinks,
        scholarships: isAdmin ? db.scholarships : db.scholarships.filter(s => s.active !== false),
        courseAlerts: db.courseAlerts,
        placementDrives: db.placementDrives,
        quizQuestions: db.quizQuestions.map(({ answerIndex, ...q }) => q),
        stats: {
          totalStreams: db.streams.length,
          totalStudents: db.users.filter(u => u.role === 'student').length,
          activeScholarships: db.scholarships.filter(s => s.active !== false).length,
          totalAptitudeLinks: db.aptitudeLinks.length,
          openPlacements: db.placementDrives.length,
          courseAlerts: db.courseAlerts.length
        },
        currentUser: safeUser(user)
      });
    }

    // Auth
    if (p === '/api/auth/login' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const pw = String(body.password || '');
      const found = db.users.find(u => u.email.toLowerCase() === email && u.demoPassword === pw);
      if (!found) return jsonRes({ error: 'Invalid email or password.' }, 401);
      const token = `demo:${found.id}`;
      return jsonRes({ token, user: safeUser(found) });
    }
    if (p === '/api/auth/register' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      if (!body.name || !email || !body.password || body.password.length < 6) {
        return jsonRes({ error: 'Name, valid email, and password (min 6 chars) required.' }, 400);
      }
      if (db.users.some(u => u.email.toLowerCase() === email)) {
        return jsonRes({ error: 'An account with this email already exists.' }, 409);
      }
      const nu = {
        id: uid('stu'), role: 'student',
        name: String(body.name).trim(), email, demoPassword: String(body.password),
        phone: String(body.phone || ''), city: String(body.city || ''),
        streamId: body.streamId || 'engineering-cs', subBranch: String(body.subBranch || ''),
        educationLevel: String(body.educationLevel || 'Class 12'), institution: String(body.institution || ''),
        graduationYear: String(body.graduationYear || '2027'), careerGoal: String(body.careerGoal || ''),
        savedScholarships: [], subscribedAlerts: [body.streamId || 'engineering-cs', 'scholarships'],
        quizAttempts: [], createdAt: new Date().toISOString()
      };
      db.users.push(nu); saveDb(db);
      return jsonRes({ token: `demo:${nu.id}`, user: safeUser(nu) }, 201);
    }
    if (p === '/api/auth/logout' && method === 'POST') return jsonRes({ ok: true });
    if (p === '/api/auth/me') {
      if (!user) return jsonRes({ error: 'Unauthorized' }, 401);
      return jsonRes({ user: safeUser(user), inquiries: db.inquiries.filter(i => i.studentId === user.id || i.studentEmail === user.email) });
    }

    // Quiz
    if (p === '/api/quiz/submit' && method === 'POST') {
      const ans = body.answers || {};
      const results = []; let score = 0; let total = 0;
      for (const [qId, sel] of Object.entries(ans)) {
        const q = db.quizQuestions.find(x => x.id === qId);
        if (!q) continue;
        total++;
        const correct = Number(sel) === q.answerIndex;
        if (correct) score++;
        results.push({ id: q.id, question: q.question, selectedIndex: Number(sel), correctIndex: q.answerIndex, correct, explanation: q.explanation });
      }
      if (user && total > 0) {
        user.quizAttempts = user.quizAttempts || [];
        user.quizAttempts.unshift({ date: new Date().toISOString(), stream: body.stream || user.streamId, score, total });
        saveDb(db);
      }
      return jsonRes({ score, total, results });
    }

    // Student actions
    if (p === '/api/student/profile' && method === 'PUT') {
      if (!user) return jsonRes({ error: 'Unauthorized' }, 401);
      Object.assign(user, {
        name: body.name ?? user.name, phone: body.phone ?? user.phone, city: body.city ?? user.city,
        streamId: body.streamId ?? user.streamId, subBranch: body.subBranch ?? user.subBranch,
        educationLevel: body.educationLevel ?? user.educationLevel, institution: body.institution ?? user.institution,
        graduationYear: body.graduationYear ?? user.graduationYear, careerGoal: body.careerGoal ?? user.careerGoal
      });
      saveDb(db);
      return jsonRes({ user: safeUser(user) });
    }
    const toggleSchMatch = p.match(/^\/api\/student\/scholarships\/([^/]+)\/toggle$/);
    if (toggleSchMatch && method === 'POST') {
      if (!user) return jsonRes({ error: 'Unauthorized' }, 401);
      const id = toggleSchMatch[1];
      user.savedScholarships = user.savedScholarships || [];
      const idx = user.savedScholarships.indexOf(id);
      let saved = false;
      if (idx >= 0) user.savedScholarships.splice(idx, 1);
      else { user.savedScholarships.push(id); saved = true; }
      saveDb(db);
      return jsonRes({ saved, savedScholarships: user.savedScholarships });
    }
    if (p === '/api/student/alerts/toggle' && method === 'POST') {
      if (!user) return jsonRes({ error: 'Unauthorized' }, 401);
      user.subscribedAlerts = user.subscribedAlerts || [];
      const idx = user.subscribedAlerts.indexOf(body.topic);
      let subscribed = false;
      if (idx >= 0) user.subscribedAlerts.splice(idx, 1);
      else { user.subscribedAlerts.push(body.topic); subscribed = true; }
      saveDb(db);
      return jsonRes({ subscribed, subscribedAlerts: user.subscribedAlerts });
    }
    if (p === '/api/inquiries' && method === 'POST') {
      const inq = {
        id: uid('inq'), studentId: user ? user.id : null,
        studentName: user ? user.name : body.studentName,
        studentEmail: user ? user.email : body.studentEmail,
        streamId: body.streamId || 'engineering-cs',
        subject: body.subject, message: body.message,
        status: 'Pending', adminReply: '', createdAt: new Date().toISOString()
      };
      db.inquiries.unshift(inq); saveDb(db);
      return jsonRes(inq, 201);
    }

    // Admin gate
    if (p.startsWith('/api/admin/')) {
      if (!user || user.role !== 'admin') return jsonRes({ error: 'Admin privileges required.' }, 403);
      if (p === '/api/admin/overview') {
        const students = db.users.filter(u => u.role === 'student').map(safeUser);
        const byStream = {}; db.streams.forEach(s => { byStream[s.id] = 0; });
        students.forEach(st => { byStream[st.streamId] = (byStream[st.streamId] || 0) + 1; });
        return jsonRes({
          students, inquiries: db.inquiries, scholarships: db.scholarships,
          courseAlerts: db.courseAlerts, placementDrives: db.placementDrives, aptitudeLinks: db.aptitudeLinks,
          metrics: {
            totalStudents: students.length,
            activeScholarships: db.scholarships.filter(s => s.active !== false).length,
            inactiveScholarships: db.scholarships.filter(s => s.active === false).length,
            pendingInquiries: db.inquiries.filter(i => i.status === 'Pending').length,
            totalQuizAttempts: students.reduce((sum, st) => sum + (st.quizAttempts?.length || 0), 0),
            totalCourseAlerts: db.courseAlerts.length,
            totalPlacements: db.placementDrives.length,
            byStream
          }
        });
      }
      if (p === '/api/admin/students/export') {
        const students = db.users.filter(u => u.role === 'student');
        const map = Object.fromEntries(db.streams.map(s => [s.id, s.shortName]));
        const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const rows = [['Name','Email','Phone','City','Stream','Sub-Branch','Education','Institution','Grad Year'].map(esc).join(',')];
        students.forEach(st => rows.push([st.name,st.email,st.phone,st.city,map[st.streamId]||st.streamId,st.subBranch,st.educationLevel,st.institution,st.graduationYear].map(esc).join(',')));
        return new Response(rows.join('\n'), { status: 200, headers: { 'Content-Type': 'text/csv' } });
      }
      let m;
      if ((m = p.match(/^\/api\/admin\/students\/([^/]+)$/)) && method === 'DELETE') {
        db.users = db.users.filter(u => u.id !== m[1] || u.role === 'admin'); saveDb(db); return jsonRes({ ok: true });
      }
      if (p === '/api/admin/scholarships' && method === 'POST') {
        const item = { id: uid('sch'), ...body, active: body.active !== false, featured: Boolean(body.featured), updatedAt: new Date().toISOString() };
        db.scholarships.unshift(item); saveDb(db); return jsonRes(item, 201);
      }
      if ((m = p.match(/^\/api\/admin\/scholarships\/([^/]+)$/)) && method === 'PUT') {
        const item = db.scholarships.find(s => s.id === m[1]);
        if (!item) return jsonRes({ error: 'Not found' }, 404);
        Object.assign(item, body, { updatedAt: new Date().toISOString() }); saveDb(db); return jsonRes(item);
      }
      if ((m = p.match(/^\/api\/admin\/scholarships\/([^/]+)$/)) && method === 'DELETE') {
        db.scholarships = db.scholarships.filter(s => s.id !== m[1]); saveDb(db); return jsonRes({ ok: true });
      }
      if (p === '/api/admin/courses' && method === 'POST') {
        const item = { id: uid('crs'), priority: 'High', ...body }; db.courseAlerts.unshift(item); saveDb(db); return jsonRes(item, 201);
      }
      if ((m = p.match(/^\/api\/admin\/courses\/([^/]+)$/)) && method === 'DELETE') {
        db.courseAlerts = db.courseAlerts.filter(c => c.id !== m[1]); saveDb(db); return jsonRes({ ok: true });
      }
      if (p === '/api/admin/placements' && method === 'POST') {
        const item = { id: uid('plc'), type: 'Off-Campus Drive', ...body }; db.placementDrives.unshift(item); saveDb(db); return jsonRes(item, 201);
      }
      if ((m = p.match(/^\/api\/admin\/placements\/([^/]+)$/)) && method === 'DELETE') {
        db.placementDrives = db.placementDrives.filter(c => c.id !== m[1]); saveDb(db); return jsonRes({ ok: true });
      }
      if (p === '/api/admin/aptitude' && method === 'POST') {
        const item = { id: uid('apt'), ...body }; db.aptitudeLinks.unshift(item); saveDb(db); return jsonRes(item, 201);
      }
      if ((m = p.match(/^\/api\/admin\/aptitude\/([^/]+)$/)) && method === 'DELETE') {
        db.aptitudeLinks = db.aptitudeLinks.filter(c => c.id !== m[1]); saveDb(db); return jsonRes({ ok: true });
      }
      if ((m = p.match(/^\/api\/admin\/inquiries\/([^/]+)$/)) && method === 'PUT') {
        const inq = db.inquiries.find(i => i.id === m[1]);
        if (!inq) return jsonRes({ error: 'Not found' }, 404);
        Object.assign(inq, body); saveDb(db); return jsonRes(inq);
      }
    }

    return jsonRes({ error: 'Endpoint not found' }, 404);
  };
})();
