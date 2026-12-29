const express = require('express');
const path = require('path');
const crypto = require('crypto');
const { getDb, saveDb, publicUser } = require('./src/db');
const { hashPassword, verifyPassword, createToken, verifyToken } = require('./src/auth');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Ensure database is initialized at startup
getDb();

function genId(prefix) {
  return `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
}

function isValidHttpUrl(str) {
  if (!str) return false;
  try {
    const u = new URL(str);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function extractToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  const cookie = req.headers.cookie || '';
  const match = cookie.match(/(?:^|;\s*)cc_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

function attachUser(req, res, next) {
  const token = extractToken(req);
  if (!token) return next();
  const decoded = verifyToken(token);
  if (!decoded) return next();
  const db = getDb();
  const user = db.users.find(u => u.id === decoded.id);
  if (user) req.user = user;
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin privileges required.' });
  }
  next();
}

app.use(attachUser);

// Health check for hosting platforms
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// ---------------- PUBLIC CATALOG ENDPOINTS ----------------

app.get('/api/bootstrap', (req, res) => {
  const db = getDb();
  const isAdmin = req.user && req.user.role === 'admin';
  const activeScholarships = isAdmin
    ? db.scholarships
    : db.scholarships.filter(s => s.active !== false);

  res.json({
    streams: db.streams,
    aptitudeLinks: db.aptitudeLinks,
    scholarships: activeScholarships,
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
    currentUser: req.user ? publicUser(req.user) : null
  });
});

app.get('/api/streams', (req, res) => {
  res.json(getDb().streams);
});

app.get('/api/aptitude', (req, res) => {
  const { streamId } = req.query;
  const links = getDb().aptitudeLinks;
  if (streamId && streamId !== 'all') {
    return res.json(links.filter(l => l.streamIds.includes(streamId)));
  }
  res.json(links);
});

app.get('/api/scholarships', (req, res) => {
  const db = getDb();
  const { stream, category, includeInactive } = req.query;
  let items = db.scholarships;
  if (!(includeInactive === 'true' && req.user && req.user.role === 'admin')) {
    items = items.filter(s => s.active !== false);
  }
  if (stream && stream !== 'all') {
    items = items.filter(s => s.streams.includes('all') || s.streams.includes(stream));
  }
  if (category && category !== 'all') {
    items = items.filter(s => s.category.toLowerCase() === String(category).toLowerCase());
  }
  res.json(items);
});

app.get('/api/courses', (req, res) => {
  const db = getDb();
  const { stream } = req.query;
  let items = db.courseAlerts;
  if (stream && stream !== 'all') {
    items = items.filter(c => c.streams.includes(stream));
  }
  res.json(items);
});

app.get('/api/placements', (req, res) => {
  const db = getDb();
  const { stream } = req.query;
  let items = db.placementDrives;
  if (stream && stream !== 'all') {
    items = items.filter(p => p.streamId === stream);
  }
  res.json(items);
});

// Quiz submission & scoring
app.post('/api/quiz/submit', (req, res) => {
  const db = getDb();
  const { answers, stream } = req.body || {};
  if (!answers || typeof answers !== 'object') {
    return res.status(400).json({ error: 'Answers object is required.' });
  }
  const results = [];
  let score = 0;
  let total = 0;

  for (const [qId, selectedIdx] of Object.entries(answers)) {
    const q = db.quizQuestions.find(item => item.id === qId);
    if (!q) continue;
    total++;
    const correct = Number(selectedIdx) === q.answerIndex;
    if (correct) score++;
    results.push({
      id: q.id,
      question: q.question,
      selectedIndex: Number(selectedIdx),
      correctIndex: q.answerIndex,
      correct,
      explanation: q.explanation
    });
  }

  if (req.user && total > 0) {
    req.user.quizAttempts = req.user.quizAttempts || [];
    req.user.quizAttempts.unshift({
      date: new Date().toISOString(),
      stream: stream || req.user.streamId || 'general',
      score,
      total
    });
    saveDb(db);
  }

  res.json({ score, total, results });
});

// ---------------- AUTHENTICATION ----------------

app.post('/api/auth/register', (req, res) => {
  const db = getDb();
  const {
    name, email, password, phone = '', city = '',
    streamId = 'engineering-cs', subBranch = '',
    educationLevel = 'Class 12', institution = '',
    graduationYear = '2027', careerGoal = ''
  } = req.body || {};

  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (db.users.some(u => u.email.toLowerCase() === cleanEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const newUser = {
    id: genId('stu'),
    role: 'student',
    name: String(name).trim(),
    email: cleanEmail,
    passwordHash: hashPassword(String(password)),
    phone: String(phone).trim(),
    city: String(city).trim(),
    streamId: db.streams.some(s => s.id === streamId) ? streamId : 'engineering-cs',
    subBranch: String(subBranch).trim(),
    educationLevel: String(educationLevel).trim(),
    institution: String(institution).trim(),
    graduationYear: String(graduationYear).trim(),
    careerGoal: String(careerGoal).trim(),
    savedScholarships: [],
    subscribedAlerts: [streamId, 'scholarships'],
    quizAttempts: [],
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  saveDb(db);

  const token = createToken({ id: newUser.id, role: newUser.role });
  res.setHeader('Set-Cookie', `cc_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`);
  res.status(201).json({ token, user: publicUser(newUser) });
});

app.post('/api/auth/login', (req, res) => {
  const db = getDb();
  const { email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const user = db.users.find(u => u.email.toLowerCase() === cleanEmail);
  if (!user || !verifyPassword(String(password || ''), user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const token = createToken({ id: user.id, role: user.role });
  res.setHeader('Set-Cookie', `cc_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`);
  res.json({ token, user: publicUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  res.setHeader('Set-Cookie', 'cc_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const db = getDb();
  const myInquiries = db.inquiries.filter(i => i.studentId === req.user.id);
  res.json({ user: publicUser(req.user), inquiries: myInquiries });
});

// ---------------- STUDENT SELF-SERVICE ----------------

app.put('/api/student/profile', requireAuth, (req, res) => {
  const db = getDb();
  const {
    name, phone, city, streamId, subBranch,
    educationLevel, institution, graduationYear, careerGoal
  } = req.body || {};
  if (name) req.user.name = String(name).trim();
  if (phone !== undefined) req.user.phone = String(phone).trim();
  if (city !== undefined) req.user.city = String(city).trim();
  if (streamId && db.streams.some(s => s.id === streamId)) req.user.streamId = streamId;
  if (subBranch !== undefined) req.user.subBranch = String(subBranch).trim();
  if (educationLevel !== undefined) req.user.educationLevel = String(educationLevel).trim();
  if (institution !== undefined) req.user.institution = String(institution).trim();
  if (graduationYear !== undefined) req.user.graduationYear = String(graduationYear).trim();
  if (careerGoal !== undefined) req.user.careerGoal = String(careerGoal).trim();
  saveDb(db);
  res.json({ user: publicUser(req.user) });
});

app.post('/api/student/scholarships/:id/toggle', requireAuth, (req, res) => {
  const db = getDb();
  const schId = req.params.id;
  if (!db.scholarships.some(s => s.id === schId)) {
    return res.status(404).json({ error: 'Scholarship not found.' });
  }
  req.user.savedScholarships = req.user.savedScholarships || [];
  const idx = req.user.savedScholarships.indexOf(schId);
  let saved = false;
  if (idx >= 0) {
    req.user.savedScholarships.splice(idx, 1);
  } else {
    req.user.savedScholarships.push(schId);
    saved = true;
  }
  saveDb(db);
  res.json({ saved, savedScholarships: req.user.savedScholarships });
});

app.post('/api/student/alerts/toggle', requireAuth, (req, res) => {
  const db = getDb();
  const { topic } = req.body || {};
  if (!topic) return res.status(400).json({ error: 'Alert topic required.' });
  req.user.subscribedAlerts = req.user.subscribedAlerts || [];
  const idx = req.user.subscribedAlerts.indexOf(topic);
  let subscribed = false;
  if (idx >= 0) {
    req.user.subscribedAlerts.splice(idx, 1);
  } else {
    req.user.subscribedAlerts.push(topic);
    subscribed = true;
  }
  saveDb(db);
  res.json({ subscribed, subscribedAlerts: req.user.subscribedAlerts });
});

app.post('/api/inquiries', (req, res) => {
  const db = getDb();
  const { studentName, studentEmail, streamId, subject, message } = req.body || {};
  const finalName = req.user ? req.user.name : String(studentName || '').trim();
  const finalEmail = req.user ? req.user.email : String(studentEmail || '').trim();
  if (!finalName || !finalEmail || !subject || !message) {
    return res.status(400).json({ error: 'Name, email, subject, and message are required.' });
  }
  const inquiry = {
    id: genId('inq'),
    studentId: req.user ? req.user.id : null,
    studentName: finalName,
    studentEmail: finalEmail,
    streamId: streamId || (req.user ? req.user.streamId : 'engineering-cs'),
    subject: String(subject).trim(),
    message: String(message).trim(),
    status: 'Pending',
    adminReply: '',
    createdAt: new Date().toISOString()
  };
  db.inquiries.unshift(inquiry);
  saveDb(db);
  res.status(201).json(inquiry);
});

// ---------------- ADMIN ENDPOINTS ----------------

app.get('/api/admin/overview', requireAdmin, (req, res) => {
  const db = getDb();
  const students = db.users.filter(u => u.role === 'student').map(publicUser);
  const byStream = {};
  for (const s of db.streams) byStream[s.id] = 0;
  for (const st of students) {
    byStream[st.streamId] = (byStream[st.streamId] || 0) + 1;
  }
  res.json({
    students,
    inquiries: db.inquiries,
    scholarships: db.scholarships,
    courseAlerts: db.courseAlerts,
    placementDrives: db.placementDrives,
    aptitudeLinks: db.aptitudeLinks,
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
});

app.get('/api/admin/students/export', requireAdmin, (req, res) => {
  const db = getDb();
  const students = db.users.filter(u => u.role === 'student');
  const streamMap = Object.fromEntries(db.streams.map(s => [s.id, s.shortName]));
  const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const headers = ['ID', 'Name', 'Email', 'Phone', 'City', 'Stream', 'Sub-Branch', 'Education Level', 'Institution', 'Grad Year', 'Saved Scholarships', 'Quiz Attempts', 'Career Goal', 'Joined'];
  const rows = students.map(st => [
    st.id, st.name, st.email, st.phone, st.city,
    streamMap[st.streamId] || st.streamId,
    st.subBranch, st.educationLevel, st.institution, st.graduationYear,
    (st.savedScholarships || []).length,
    (st.quizAttempts || []).length,
    st.careerGoal,
    st.createdAt
  ].map(esc).join(','));

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="careercompass-students.csv"');
  res.send([headers.map(esc).join(','), ...rows].join('\n'));
});

app.delete('/api/admin/students/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const idx = db.users.findIndex(u => u.id === req.params.id && u.role === 'student');
  if (idx === -1) return res.status(404).json({ error: 'Student not found.' });
  db.users.splice(idx, 1);
  saveDb(db);
  res.json({ ok: true });
});

// Admin Scholarships CRUD
app.post('/api/admin/scholarships', requireAdmin, (req, res) => {
  const db = getDb();
  const { title, provider, amount, deadline, category, streams, eligibility, description, url, active = true, featured = false } = req.body || {};
  if (!title || !provider || !amount || !deadline) {
    return res.status(400).json({ error: 'Title, provider, amount, and deadline are required.' });
  }
  if (url && !isValidHttpUrl(url)) {
    return res.status(400).json({ error: 'Official URL must start with http:// or https://.' });
  }
  const item = {
    id: genId('sch'),
    title: String(title).trim(),
    provider: String(provider).trim(),
    amount: String(amount).trim(),
    deadline: String(deadline).trim(),
    category: String(category || 'Merit').trim(),
    streams: Array.isArray(streams) && streams.length ? streams : ['all'],
    eligibility: String(eligibility || '').trim(),
    description: String(description || '').trim(),
    url: url ? String(url).trim() : 'https://scholarships.gov.in/',
    active: Boolean(active),
    featured: Boolean(featured),
    updatedAt: new Date().toISOString()
  };
  db.scholarships.unshift(item);
  saveDb(db);
  res.status(201).json(item);
});

app.put('/api/admin/scholarships/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const item = db.scholarships.find(s => s.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Scholarship not found.' });
  const { title, provider, amount, deadline, category, streams, eligibility, description, url, active, featured } = req.body || {};
  if (url !== undefined && url !== '' && !isValidHttpUrl(url)) {
    return res.status(400).json({ error: 'Official URL must start with http:// or https://.' });
  }
  if (title !== undefined) item.title = String(title).trim();
  if (provider !== undefined) item.provider = String(provider).trim();
  if (amount !== undefined) item.amount = String(amount).trim();
  if (deadline !== undefined) item.deadline = String(deadline).trim();
  if (category !== undefined) item.category = String(category).trim();
  if (Array.isArray(streams)) item.streams = streams.length ? streams : ['all'];
  if (eligibility !== undefined) item.eligibility = String(eligibility).trim();
  if (description !== undefined) item.description = String(description).trim();
  if (url !== undefined && url !== '') item.url = String(url).trim();
  if (active !== undefined) item.active = Boolean(active);
  if (featured !== undefined) item.featured = Boolean(featured);
  item.updatedAt = new Date().toISOString();
  saveDb(db);
  res.json(item);
});

app.delete('/api/admin/scholarships/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const idx = db.scholarships.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Scholarship not found.' });
  db.scholarships.splice(idx, 1);
  saveDb(db);
  res.json({ ok: true });
});

// Admin Course Alerts CRUD
app.post('/api/admin/courses', requireAdmin, (req, res) => {
  const db = getDb();
  const { title, provider, type, streams, deadline, fee, description, url, priority = 'High' } = req.body || {};
  if (!title || !provider || !deadline) {
    return res.status(400).json({ error: 'Title, provider, and deadline are required.' });
  }
  if (url && !isValidHttpUrl(url)) {
    return res.status(400).json({ error: 'URL must start with http:// or https://.' });
  }
  const item = {
    id: genId('crs'),
    title: String(title).trim(),
    provider: String(provider).trim(),
    type: String(type || 'Course Alert').trim(),
    streams: Array.isArray(streams) && streams.length ? streams : ['engineering-cs'],
    deadline: String(deadline).trim(),
    fee: String(fee || 'Free').trim(),
    description: String(description || '').trim(),
    url: url ? String(url).trim() : 'https://swayam.gov.in/',
    priority: String(priority).trim()
  };
  db.courseAlerts.unshift(item);
  saveDb(db);
  res.status(201).json(item);
});

app.delete('/api/admin/courses/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const idx = db.courseAlerts.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Course alert not found.' });
  db.courseAlerts.splice(idx, 1);
  saveDb(db);
  res.json({ ok: true });
});

// Admin Placement Drives CRUD
app.post('/api/admin/placements', requireAdmin, (req, res) => {
  const db = getDb();
  const { company, role, streamId, package: pkg, location, deadline, eligibility, type = 'Off-Campus Drive', url } = req.body || {};
  if (!company || !role || !streamId || !pkg) {
    return res.status(400).json({ error: 'Company, role, stream, and package are required.' });
  }
  if (url && !isValidHttpUrl(url)) {
    return res.status(400).json({ error: 'URL must start with http:// or https://.' });
  }
  const item = {
    id: genId('plc'),
    company: String(company).trim(),
    role: String(role).trim(),
    streamId: String(streamId).trim(),
    package: String(pkg).trim(),
    location: String(location || 'Pan India').trim(),
    deadline: String(deadline || '2027-03-31').trim(),
    eligibility: String(eligibility || '').trim(),
    type: String(type).trim(),
    url: url ? String(url).trim() : 'https://www.linkedin.com/jobs/'
  };
  db.placementDrives.unshift(item);
  saveDb(db);
  res.status(201).json(item);
});

app.delete('/api/admin/placements/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const idx = db.placementDrives.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Placement drive not found.' });
  db.placementDrives.splice(idx, 1);
  saveDb(db);
  res.json({ ok: true });
});

// Admin Aptitude Links CRUD
app.post('/api/admin/aptitude', requireAdmin, (req, res) => {
  const db = getDb();
  const { title, streamIds, category, difficulty = 'All Levels', cost = 'Free', description, url, highlight = false } = req.body || {};
  if (!title || !url || !isValidHttpUrl(url)) {
    return res.status(400).json({ error: 'Title and valid http(s) URL are required.' });
  }
  const item = {
    id: genId('apt'),
    title: String(title).trim(),
    streamIds: Array.isArray(streamIds) && streamIds.length ? streamIds : ['engineering-cs'],
    category: String(category || 'Practice Test').trim(),
    difficulty: String(difficulty).trim(),
    cost: String(cost).trim(),
    description: String(description || '').trim(),
    url: String(url).trim(),
    highlight: Boolean(highlight)
  };
  db.aptitudeLinks.unshift(item);
  saveDb(db);
  res.status(201).json(item);
});

app.delete('/api/admin/aptitude/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const idx = db.aptitudeLinks.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Aptitude link not found.' });
  db.aptitudeLinks.splice(idx, 1);
  saveDb(db);
  res.json({ ok: true });
});

// Admin Inquiry reply
app.put('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const inq = db.inquiries.find(i => i.id === req.params.id);
  if (!inq) return res.status(404).json({ error: 'Inquiry not found.' });
  const { status, adminReply } = req.body || {};
  if (status) inq.status = String(status);
  if (adminReply !== undefined) inq.adminReply = String(adminReply).trim();
  saveDb(db);
  res.json(inq);
});

// Serve static frontend files
const PUBLIC_DIR = path.join(__dirname, 'public');
app.use(express.static(PUBLIC_DIR));

// SPA fallback (Express 5 safe)
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found.' });
  }
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`CareerCompass server running on http://localhost:${PORT}`);
});
