import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { createServer as createViteServer } from 'vite';
import type {
  CodingProblem,
  Difficulty,
  McqQuestion,
  MockInterviewSession,
  PrepLevel,
  ProgrammingLanguage,
  StudyPlan,
} from './src/types/index.ts';
import { TECHNICAL_TOPICS, AIML_MODULES } from './src/data/technicalAndAiMl.ts';
import { EXTRA_MULTI_FORMAT_QUESTIONS } from './src/data/aptitudeAndTests.ts';
import {
  calculateReadinessScore,
  evaluateCodeStatically,
  generateDeterministicStudyTasks,
  gradeTestSubmission,
  rescheduleIncompleteTasks,
} from './src/lib/scoring.ts';
import {
  hashPassword,
  isValidEmail,
  signToken,
  verifyPassword,
  verifyToken,
} from './server/auth-utils.ts';
import {
  ensureUserProgress,
  getAllAptitudeQuestions,
  getAllCodingProblems,
  getAllCompanies,
  getDb,
  logDailyActivity,
  newId,
  sanitizeProfile,
  saveDb,
  type StoredUserRecord,
} from './server/store.ts';
import {
  evaluateCodeWithAi,
  evaluateHrAnswer,
  evaluateInterviewResponse,
  generateAiAptitudeQuestions,
  generateAiMlRevisionNotes,
  generateAiStudyPlan,
  generateCoachReply,
  generateInterviewQuestion,
  isLiveAiConfigured,
  reviewCodeWithAi,
} from './server/ai.ts';

interface AuthRequest extends Request {
  user?: StoredUserRecord;
}

const SESSION_COOKIE = 'prepai_session';

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function setSessionCookie(req: Request, res: Response, token: string) {
  const isSecure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${7 * 24 * 60 * 60}`,
  ];
  if (isSecure) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(res: Response) {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
}

const app = express();
app.use(express.json({ limit: '1mb' }));

function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  let token = header && header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    const cookies = parseCookies(req.headers.cookie);
    token = cookies[SESSION_COOKIE] ?? '';
  }
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
  const db = getDb();
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user) {
    return res.status(401).json({ error: 'Account not found' });
  }
  req.user = user;
  return next();
}

function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Server-verified administrator access required' });
  }
  return next();
}

// ---------- SYSTEM / HEALTH ----------
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/status', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: isLiveAiConfigured(),
    sandboxConfigured: Boolean(process.env.CODE_SANDBOX_URL?.trim()),
    paymentsConfigured: false,
  });
});

// ---------- AUTH ROUTES ----------
app.post('/api/auth/signup', (req, res) => {
  const { email, password, fullName } = req.body ?? {};
  if (typeof email !== 'string' || !isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }
  if (typeof fullName !== 'string' || fullName.trim().length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const db = getDb();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const now = new Date().toISOString();
  const user: StoredUserRecord = {
    id: newId('usr'),
    email: normalizedEmail,
    fullName: fullName.trim(),
    role: 'student',
    college: '',
    degree: 'B.Tech',
    branch: 'Computer Science',
    graduationYear: 2027,
    currentSemester: 7,
    targetCompanies: [],
    preferredLanguage: 'java',
    prepLevel: 'Intermediate',
    onboardingCompleted: false,
    plan: 'free',
    passwordHash: hashPassword(password),
    createdAt: now,
    updatedAt: now,
  };

  db.users.push(user);
  db.preferences.push({
    userId: user.id,
    theme: 'dark',
    dailyGoalCoding: 2,
    dailyGoalAptitude: 10,
    dailyGoalTechConcepts: 5,
    dailyGoalInterview: 1,
    emailNotifications: true,
    streakReminders: true,
    updatedAt: now,
  });
  ensureUserProgress(db, user.id);
  saveDb();

  const token = signToken(user.id, user.email);
  setSessionCookie(req, res, token);
  return res.status(201).json({ token, user: sanitizeProfile(user) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const db = getDb();
  const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const token = signToken(user.id, user.email);
  setSessionCookie(req, res, token);
  return res.json({ token, user: sanitizeProfile(user) });
});

app.post('/api/auth/demo', (req, res) => {
  const db = getDb();
  const demoUser = db.users.find((u) => u.email === 'demo@prepai.edu');
  if (!demoUser) {
    return res.status(404).json({ error: 'Demo student profile unavailable.' });
  }
  const token = signToken(demoUser.id, demoUser.email);
  setSessionCookie(req, res, token);
  return res.json({ token, user: sanitizeProfile(demoUser) });
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  return res.json({ ok: true });
});

app.get('/api/auth/session', (req, res) => {
  const header = req.headers.authorization;
  let token = header && header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    const cookies = parseCookies(req.headers.cookie);
    token = cookies[SESSION_COOKIE] ?? '';
  }
  const aiConfigured = isLiveAiConfigured();
  if (!token) {
    return res.json({ authenticated: false, user: null, preferences: null, aiConfigured });
  }
  const payload = verifyToken(token);
  if (!payload) {
    clearSessionCookie(res);
    return res.json({ authenticated: false, user: null, preferences: null, aiConfigured });
  }
  const db = getDb();
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user) {
    clearSessionCookie(res);
    return res.json({ authenticated: false, user: null, preferences: null, aiConfigured });
  }
  const preferences = db.preferences.find((p) => p.userId === user.id) ?? null;
  return res.json({
    authenticated: true,
    user: sanitizeProfile(user),
    preferences,
    aiConfigured,
  });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body ?? {};
  if (typeof email !== 'string' || !isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  const normalized = email.trim().toLowerCase();
  const db = getDb();
  const user = db.users.find((u) => u.email.toLowerCase() === normalized);
  if (!user) {
    return res.json({
      message: 'If an account matches that email, a password reset code has been generated.',
    });
  }
  const resetCode = Math.random().toString(36).slice(2, 8).toUpperCase();
  db.passwordResets = db.passwordResets.filter((r) => r.email !== normalized);
  db.passwordResets.push({
    email: normalized,
    token: resetCode,
    expiresAt: Date.now() + 15 * 60 * 1000,
  });
  saveDb();
  return res.json({
    message: 'Reset code generated (preview mode — no external email server configured).',
    previewResetCode: resetCode,
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const { email, resetCode, newPassword } = req.body ?? {};
  if (typeof email !== 'string' || typeof resetCode !== 'string' || typeof newPassword !== 'string') {
    return res.status(400).json({ error: 'Email, reset code, and new password are required.' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
  }
  const normalized = email.trim().toLowerCase();
  const db = getDb();
  const record = db.passwordResets.find(
    (r) =>
      r.email === normalized &&
      r.token.toUpperCase() === resetCode.trim().toUpperCase() &&
      r.expiresAt > Date.now()
  );
  if (!record) {
    return res.status(400).json({ error: 'Invalid or expired reset code.' });
  }
  const user = db.users.find((u) => u.email.toLowerCase() === normalized);
  if (!user) {
    return res.status(404).json({ error: 'Account not found.' });
  }
  user.passwordHash = hashPassword(newPassword);
  user.updatedAt = new Date().toISOString();
  db.passwordResets = db.passwordResets.filter((r) => r.email !== normalized);
  saveDb();
  return res.json({ message: 'Password updated successfully. You can now sign in.' });
});

app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const prefs = db.preferences.find((p) => p.userId === req.user!.id);
  return res.json({
    user: sanitizeProfile(req.user!),
    preferences: prefs ?? null,
    aiConfigured: isLiveAiConfigured(),
  });
});

// ---------- PROFILE & SETTINGS ----------
app.put('/api/profile', requireAuth, (req: AuthRequest, res) => {
  const user = req.user!;
  const body = req.body ?? {};

  if (typeof body.fullName === 'string' && body.fullName.trim().length >= 2) {
    user.fullName = body.fullName.trim();
  }
  if (typeof body.college === 'string') user.college = body.college.trim().slice(0, 120);
  if (typeof body.degree === 'string') user.degree = body.degree.trim().slice(0, 60);
  if (typeof body.branch === 'string') user.branch = body.branch.trim().slice(0, 80);
  if (typeof body.graduationYear === 'number' && body.graduationYear >= 2020 && body.graduationYear <= 2035) {
    user.graduationYear = Math.round(body.graduationYear);
  }
  if (typeof body.currentSemester === 'number' && body.currentSemester >= 1 && body.currentSemester <= 10) {
    user.currentSemester = Math.round(body.currentSemester);
  }
  if (Array.isArray(body.targetCompanies)) {
    user.targetCompanies = body.targetCompanies
      .filter((c: unknown): c is string => typeof c === 'string')
      .map((c: string) => c.trim())
      .filter(Boolean)
      .slice(0, 10);
  }
  if (['java', 'python', 'cpp', 'javascript'].includes(body.preferredLanguage)) {
    user.preferredLanguage = body.preferredLanguage as ProgrammingLanguage;
  }
  if (['Beginner', 'Intermediate', 'Advanced'].includes(body.prepLevel)) {
    user.prepLevel = body.prepLevel as PrepLevel;
  }
  if (typeof body.onboardingCompleted === 'boolean') {
    user.onboardingCompleted = body.onboardingCompleted;
  }
  user.updatedAt = new Date().toISOString();
  saveDb();

  return res.json({ user: sanitizeProfile(user) });
});

app.put('/api/preferences', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const userId = req.user!.id;
  let pref = db.preferences.find((p) => p.userId === userId);
  const now = new Date().toISOString();
  if (!pref) {
    pref = {
      userId,
      theme: 'dark',
      dailyGoalCoding: 2,
      dailyGoalAptitude: 10,
      dailyGoalTechConcepts: 5,
      dailyGoalInterview: 1,
      emailNotifications: true,
      streakReminders: true,
      updatedAt: now,
    };
    db.preferences.push(pref);
  }
  const b = req.body ?? {};
  if (b.theme === 'dark' || b.theme === 'light') pref.theme = b.theme;
  if (typeof b.emailNotifications === 'boolean') pref.emailNotifications = b.emailNotifications;
  if (typeof b.streakReminders === 'boolean') pref.streakReminders = b.streakReminders;
  if (typeof b.dailyGoalCoding === 'number' && b.dailyGoalCoding >= 1 && b.dailyGoalCoding <= 20) {
    pref.dailyGoalCoding = Math.round(b.dailyGoalCoding);
  }
  if (typeof b.dailyGoalAptitude === 'number' && b.dailyGoalAptitude >= 5 && b.dailyGoalAptitude <= 100) {
    pref.dailyGoalAptitude = Math.round(b.dailyGoalAptitude);
  }
  if (typeof b.dailyGoalTechConcepts === 'number' && b.dailyGoalTechConcepts >= 1 && b.dailyGoalTechConcepts <= 30) {
    pref.dailyGoalTechConcepts = Math.round(b.dailyGoalTechConcepts);
  }
  if (typeof b.dailyGoalInterview === 'number' && b.dailyGoalInterview >= 1 && b.dailyGoalInterview <= 10) {
    pref.dailyGoalInterview = Math.round(b.dailyGoalInterview);
  }
  pref.updatedAt = now;
  saveDb();
  return res.json({ preferences: pref });
});

app.post('/api/auth/change-password', requireAuth, (req: AuthRequest, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
    return res.status(400).json({ error: 'Current and new passwords are required.' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }
  if (!verifyPassword(currentPassword, req.user!.passwordHash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  req.user!.passwordHash = hashPassword(newPassword);
  req.user!.updatedAt = new Date().toISOString();
  saveDb();
  return res.json({ message: 'Password changed successfully.' });
});

app.get('/api/profile/export', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const uid = req.user!.id;
  return res.json({
    exportedAt: new Date().toISOString(),
    profile: sanitizeProfile(req.user!),
    preferences: db.preferences.find((p) => p.userId === uid) ?? null,
    progress: ensureUserProgress(db, uid),
    codingSubmissions: db.codingSubmissions.filter((s) => s.userId === uid),
    testAttempts: db.testAttempts.filter((t) => t.userId === uid),
    mockInterviews: db.mockInterviews.filter((m) => m.userId === uid),
    studyPlans: db.studyPlans.filter((p) => p.userId === uid),
    dailyActivity: db.dailyActivity[uid] ?? [],
    hrPractice: db.hrPractice.filter((h) => h.userId === uid),
  });
});

// ---------- DASHBOARD & ANALYTICS ----------
app.get('/api/dashboard', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const uid = req.user!.id;
  const progress = ensureUserProgress(db, uid);
  const allProblems = getAllCodingProblems(db);
  const userSubs = db.codingSubmissions.filter((s) => s.userId === uid);
  const userTests = db.testAttempts.filter((t) => t.userId === uid);
  const userInterviews = db.mockInterviews.filter((m) => m.userId === uid);
  const userPlans = db.studyPlans.filter((p) => p.userId === uid);
  const activePlan = userPlans[userPlans.length - 1] ?? null;
  const activities = db.dailyActivity[uid] ?? [];
  const hrCount = db.hrPractice.filter((h) => h.userId === uid).length;

  const readiness = calculateReadinessScore({
    solvedProblemIds: progress.solvedProblemIds,
    totalAvailableProblems: allProblems.length,
    codingSubmissions: userSubs,
    completedTechTopicIds: progress.completedTechTopicIds,
    totalTechTopics: TECHNICAL_TOPICS.length,
    completedAiMlTopicIds: progress.completedAiMlTopicIds,
    totalAiMlTopics: AIML_MODULES.length,
    testAttempts: userTests,
    mockInterviews: userInterviews,
    dailyActivities: activities,
    studyTasks: activePlan?.tasks ?? [],
    hrEvaluationsCount: hrCount,
  });

  // Build 7-day chart array
  const weeklyActivity = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const found = activities.find((a) => a.date === iso);
    weeklyActivity.push({
      date: iso,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      questions:
        (found?.codingSolved ?? 0) +
        (found?.aptitudeSolved ?? 0) +
        (found?.techConceptsRevised ?? 0),
      minutes: found?.studyMinutes ?? 0,
    });
  }

  const today = new Date().toISOString().slice(0, 10);
  const todayEntry = activities.find((a) => a.date === today) ?? {
    date: today,
    codingSolved: 0,
    aptitudeSolved: 0,
    techConceptsRevised: 0,
    interviewsCompleted: 0,
    studyMinutes: 0,
  };

  // Recommendations based on lowest radar skills
  const sortedWeak = [...readiness.skillRadar].sort((a, b) => a.score - b.score).slice(0, 3);
  const recommendations = sortedWeak.map((item) => {
    const routeMap: Record<string, { route: string; action: string }> = {
      DSA: { route: 'dsa', action: 'Solve 2 Medium DSA problems' },
      Java: { route: 'technical', action: 'Revise Core Java OOP & Collections' },
      SQL: { route: 'technical', action: 'Practice DBMS Normalization & SQL Joins' },
      Aptitude: { route: 'aptitude', action: 'Take a 10-question timed Aptitude Sprint' },
      'AI/ML': { route: 'aiml', action: 'Complete AI/ML Foundations & RAG module' },
      Communication: { route: 'hr', action: 'Evaluate 2 STAR HR answers with AI' },
      Interview: { route: 'interviews', action: 'Run a 3-question AI Mock Interview' },
    };
    const rec = routeMap[item.skill] ?? { route: 'dsa', action: 'Start targeted practice' };
    return {
      skill: item.skill,
      currentScore: item.score,
      action: rec.action,
      route: rec.route,
    };
  });

  // Difficulty distribution for analytics
  const solvedSet = new Set(progress.solvedProblemIds);
  const difficultyDistribution = (['Easy', 'Medium', 'Hard'] as Difficulty[]).map((diff) => {
    const total = allProblems.filter((p) => p.difficulty === diff).length;
    const solved = allProblems.filter((p) => p.difficulty === diff && solvedSet.has(p.id)).length;
    return { difficulty: diff, solved, total };
  });

  const topicAccuracy = userTests
    .flatMap((t) => t.topicBreakdown)
    .reduce<Record<string, { correct: number; total: number }>>((acc, item) => {
      const prev = acc[item.topic] ?? { correct: 0, total: 0 };
      prev.correct += item.correct;
      prev.total += item.total;
      acc[item.topic] = prev;
      return acc;
    }, {});

  const topicPerformance = Object.entries(topicAccuracy).map(([topic, stats]) => ({
    topic,
    accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    total: stats.total,
  }));

  return res.json({
    readiness,
    weeklyActivity,
    todayActivity: todayEntry,
    recentItems: progress.recentItems.slice(0, 4),
    recommendations,
    activePlan,
    difficultyDistribution,
    topicPerformance,
    accuracyTrend: userTests.slice(-8).map((t, i) => ({
      attempt: `Test ${i + 1}`,
      accuracy: t.accuracy,
      scorePct: t.maxScore > 0 ? Math.round((t.score / t.maxScore) * 100) : 0,
    })),
    totalStudyMinutes: activities.reduce((sum, a) => sum + a.studyMinutes, 0),
    preferences: db.preferences.find((p) => p.userId === uid) ?? null,
  });
});

// ---------- DSA CODING PRACTICE ----------
app.get('/api/coding/problems', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const uid = req.user!.id;
  const progress = ensureUserProgress(db, uid);
  const problems = getAllCodingProblems(db);

  // Compute real acceptance rates from recorded submissions when available
  const enriched = problems.map((p) => {
    const subs = db.codingSubmissions.filter((s) => s.problemId === p.id);
    const accepted = subs.filter((s) => s.status === 'Accepted').length;
    return {
      ...p,
      solved: progress.solvedProblemIds.includes(p.id),
      submissionCount: subs.length,
      acceptanceRate: subs.length > 0 ? Math.round((accepted / subs.length) * 100) : null,
    };
  });

  const userSubmissions = db.codingSubmissions
    .filter((s) => s.userId === uid)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return res.json({
    problems: enriched,
    submissions: userSubmissions,
    sandboxConfigured: Boolean(process.env.CODE_SANDBOX_URL?.trim()),
  });
});

app.post('/api/coding/run', requireAuth, async (req: AuthRequest, res) => {
  const { problemId, language, code, customInput } = req.body ?? {};
  const db = getDb();
  const problem = getAllCodingProblems(db).find((p) => p.id === problemId);
  if (!problem) return res.status(404).json({ error: 'Coding problem not found.' });
  if (!['java', 'python', 'cpp', 'javascript'].includes(language)) {
    return res.status(400).json({ error: 'Unsupported language.' });
  }
  if (typeof code !== 'string') return res.status(400).json({ error: 'Code is required.' });

  const start = Date.now();
  // Try live AI semantic + dry-run test-case evaluator first when GEMINI_API_KEY is configured
  const aiEval = await evaluateCodeWithAi({
    problemTitle: problem.title,
    statement: problem.statement,
    language,
    code,
    testCases: problem.testCases,
    customInput: typeof customInput === 'string' ? customInput : undefined,
  });

  if (aiEval) {
    return res.json({
      ...aiEval,
      executionMode: 'ai-evaluator',
      runtimeMs: Math.max(12, Date.now() - start),
    });
  }

  const evaluation = evaluateCodeStatically(problem, language as ProgrammingLanguage, code);
  return res.json({
    ...evaluation,
    executionMode: 'static-analysis',
    runtimeMs: Math.max(4, Date.now() - start + 7),
  });
});

app.post('/api/coding/review', requireAuth, async (req: AuthRequest, res) => {
  const { problemId, language, code } = req.body ?? {};
  const db = getDb();
  const problem = getAllCodingProblems(db).find((p) => p.id === problemId);
  if (!problem) return res.status(404).json({ error: 'Coding problem not found.' });
  if (!['java', 'python', 'cpp', 'javascript'].includes(language)) {
    return res.status(400).json({ error: 'Unsupported language.' });
  }
  if (typeof code !== 'string' || !code.trim()) {
    return res.status(400).json({ error: 'Code is required for review.' });
  }
  const result = await reviewCodeWithAi({
    problemTitle: problem.title,
    statement: problem.statement,
    language,
    code,
  });
  return res.json(result);
});

app.post('/api/coding/submit', requireAuth, async (req: AuthRequest, res) => {
  const { problemId, language, code, customInput, sandboxResult } = req.body ?? {};
  const db = getDb();
  const uid = req.user!.id;
  const problem = getAllCodingProblems(db).find((p) => p.id === problemId);
  if (!problem) return res.status(404).json({ error: 'Coding problem not found.' });
  if (!['java', 'python', 'cpp', 'javascript'].includes(language)) {
    return res.status(400).json({ error: 'Unsupported language.' });
  }
  if (typeof code !== 'string') return res.status(400).json({ error: 'Code is required.' });

  const start = Date.now();
  let evaluation: {
    status: 'Accepted' | 'Needs Review' | 'Failed Checks';
    passedTests: number;
    totalTests: number;
    feedback: string;
    caseResults: {
      input: string;
      expectedOutput: string;
      actualOutput?: string;
      passed: boolean;
      note: string;
    }[];
  };
  let executionMode: 'sandbox' | 'ai-evaluator' | 'static-analysis' = 'static-analysis';
  let runtimeMs = 12;

  // Prefer verified isolated JS sandbox result when provided for JavaScript submissions
  if (
    language === 'javascript' &&
    sandboxResult &&
    typeof sandboxResult === 'object' &&
    Array.isArray(sandboxResult.caseResults) &&
    typeof sandboxResult.passedTests === 'number' &&
    typeof sandboxResult.totalTests === 'number'
  ) {
    const passed = Math.max(0, Math.min(problem.testCases.length, Math.round(sandboxResult.passedTests)));
    const total = problem.testCases.length;
    evaluation = {
      status: passed === total ? 'Accepted' : passed > 0 ? 'Needs Review' : 'Failed Checks',
      passedTests: passed,
      totalTests: total,
      feedback: String(sandboxResult.feedback || `${passed}/${total} test cases passed in JS sandbox.`),
      caseResults: sandboxResult.caseResults,
    };
    executionMode = 'sandbox';
    runtimeMs = Math.max(1, Math.round(Number(sandboxResult.runtimeMs) || 8));
  } else {
    const aiEval = await evaluateCodeWithAi({
      problemTitle: problem.title,
      statement: problem.statement,
      language,
      code,
      testCases: problem.testCases,
      customInput: typeof customInput === 'string' ? customInput : undefined,
    });
    if (aiEval) {
      evaluation = aiEval;
      executionMode = 'ai-evaluator';
      runtimeMs = Math.max(12, Date.now() - start);
    } else {
      evaluation = evaluateCodeStatically(problem, language as ProgrammingLanguage, code);
      executionMode = 'static-analysis';
      runtimeMs = Math.max(4, Date.now() - start + 7);
    }
  }

  const now = new Date().toISOString();
  const submission = {
    id: newId('sub'),
    userId: uid,
    problemId: problem.id,
    language: language as ProgrammingLanguage,
    code,
    status: evaluation.status,
    passedTests: evaluation.passedTests,
    totalTests: evaluation.totalTests,
    executionMode,
    feedback: evaluation.feedback,
    runtimeMs,
    createdAt: now,
  };
  db.codingSubmissions.push(submission);

  const progress = ensureUserProgress(db, uid);
  progress.recentItems = [
    { title: `${problem.title} (${problem.category})`, module: 'DSA Practice', route: 'dsa', accessedAt: now },
    ...progress.recentItems.filter((r) => !r.title.startsWith(problem.title)),
  ].slice(0, 6);

  if (evaluation.status === 'Accepted') {
    if (!progress.solvedProblemIds.includes(problem.id)) {
      progress.solvedProblemIds.push(problem.id);
    }
    logDailyActivity(db, uid, { codingSolved: 1, studyMinutes: 20 });
  } else {
    logDailyActivity(db, uid, { studyMinutes: 8 });
  }

  saveDb();
  return res.status(201).json({ submission, caseResults: evaluation.caseResults });
});

// ---------- APTITUDE & MOCK TESTS ----------
app.get('/api/aptitude/questions', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const uid = req.user!.id;
  const questions = getAllAptitudeQuestions(db);
  const attempts = db.testAttempts
    .filter((t) => t.userId === uid && t.testType.toLowerCase().includes('aptitude'))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return res.json({ questions, attempts, aiConfigured: isLiveAiConfigured() });
});

app.post('/api/aptitude/practice-answer', requireAuth, (req: AuthRequest, res) => {
  const { questionId, isCorrect, topic } = req.body ?? {};
  if (typeof questionId !== 'string') {
    return res.status(400).json({ error: 'Question ID is required.' });
  }
  const db = getDb();
  const uid = req.user!.id;
  logDailyActivity(db, uid, {
    aptitudeSolved: isCorrect ? 1 : 0,
    studyMinutes: 2,
  });
  const progress = ensureUserProgress(db, uid);
  progress.recentItems = [
    {
      title: `Aptitude Practice (${typeof topic === 'string' && topic ? topic : 'General'})`,
      module: 'Aptitude',
      route: 'aptitude',
      accessedAt: new Date().toISOString(),
    },
    ...progress.recentItems.filter((r) => r.module !== 'Aptitude'),
  ].slice(0, 6);
  saveDb();
  return res.json({ ok: true });
});

app.post('/api/aptitude/generate', requireAuth, async (req: AuthRequest, res) => {
  const { section = 'Quantitative Aptitude', topic = 'All', difficulty = 'Medium', count = 5 } = req.body ?? {};
  const generated = await generateAiAptitudeQuestions({
    section: String(section),
    topic: String(topic),
    difficulty: String(difficulty),
    count: Number(count) || 5,
  });
  if (!generated) {
    return res.status(503).json({
      error: 'Live Gemini AI is not configured or temporarily unavailable. Practice from the curated question bank.',
    });
  }
  const db = getDb();
  const created: McqQuestion[] = generated.questions.map((q) => ({
    id: newId('aiq'),
    module: 'aptitude',
    section: String(section),
    topic: q.topic,
    difficulty: q.difficulty,
    format: 'single-mcq',
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
  }));
  db.customMcqQuestions.push(...created);
  saveDb();
  return res.status(201).json({ questions: created, aiMode: generated.aiMode });
});

app.get('/api/tests/catalog', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const uid = req.user!.id;
  const aptQs = getAllAptitudeQuestions(db);
  const techQs = TECHNICAL_TOPICS.flatMap((t) => t.mcqs);
  const aimlQs = AIML_MODULES.flatMap((m) => m.mcqs);

  const blueprints = [
    {
      id: 'test-aptitude-full',
      testType: 'Aptitude Assessment',
      title: 'Campus Aptitude Sprint (Quant + Logical + Verbal)',
      description: 'Timed mixed aptitude mock covering percentages, time & work, puzzles, and grammar.',
      durationMins: 15,
      defaultNegativeMarking: 0.25,
      questions: [...aptQs.slice(0, 4), ...aptQs.slice(13, 16), ...aptQs.slice(22, 25)],
    },
    {
      id: 'test-tech-mcq',
      testType: 'Technical MCQ',
      title: 'Core CS & Java/SQL Technical Assessment',
      description: 'Tests Core Java, DBMS Normalization, SQL Queries, OS Deadlocks, and Computer Networks.',
      durationMins: 15,
      defaultNegativeMarking: 0,
      questions: [...techQs, ...EXTRA_MULTI_FORMAT_QUESTIONS.slice(0, 3)],
    },
    {
      id: 'test-aiml',
      testType: 'AI/ML Assessment',
      title: 'AI, Machine Learning & Generative AI Check',
      description: 'Evaluates ML metrics, classical algorithms, Transformers, and RAG engineering.',
      durationMins: 10,
      defaultNegativeMarking: 0,
      questions: aimlQs,
    },
    {
      id: 'test-coding-logic',
      testType: 'Coding Assessment',
      title: 'Algorithmic Complexity & Coding Logic Test',
      description: 'Multi-format coding logic assessment including numerical complexity and data structure selection.',
      durationMins: 12,
      defaultNegativeMarking: 0.25,
      questions: [...EXTRA_MULTI_FORMAT_QUESTIONS, ...techQs.slice(0, 3)],
    },
    {
      id: 'test-full-placement',
      testType: 'Full Placement Mock Test',
      title: 'Full-Length Campus Placement Simulation',
      description: 'Comprehensive placement mock combining Aptitude, Technical CS, AI/ML, and Coding Logic.',
      durationMins: 25,
      defaultNegativeMarking: 0.25,
      questions: [
        ...aptQs.slice(0, 3),
        ...aptQs.slice(13, 15),
        ...techQs.slice(0, 4),
        ...aimlQs.slice(0, 2),
        ...EXTRA_MULTI_FORMAT_QUESTIONS.slice(0, 3),
      ],
    },
    {
      id: 'test-company-tcs',
      testType: 'Company-Specific Mock Test',
      title: 'IT Services Campus Pattern Practice (TCS / Infosys Style)',
      description: 'Original practice set modeled on general aptitude, verbal, and core CS rounds.',
      durationMins: 18,
      defaultNegativeMarking: 0,
      companyName: 'TCS',
      questions: [...aptQs.slice(0, 4), ...aptQs.slice(22, 25), ...techQs.slice(0, 4)],
    },
  ];

  const requestedCompany = typeof req.query.company === 'string' ? req.query.company.trim() : '';
  if (requestedCompany) {
    const matchedCompany = getAllCompanies(db).find(
      (c) => c.name.toLowerCase() === requestedCompany.toLowerCase()
    );
    if (matchedCompany) {
      const isGlobal = matchedCompany.category === 'Global Tech';
      const companyQs = isGlobal
        ? [...techQs.slice(0, 4), ...EXTRA_MULTI_FORMAT_QUESTIONS, ...aimlQs.slice(0, 2)]
        : [...aptQs.slice(0, 4), ...aptQs.slice(13, 15), ...techQs.slice(0, 4), ...EXTRA_MULTI_FORMAT_QUESTIONS.slice(0, 2)];
      blueprints.unshift({
        id: `test-company-${matchedCompany.slug}`,
        testType: 'Company-Specific Mock Test',
        title: `${matchedCompany.name} Targeted Placement Practice Mock`,
        description: `Original practice assessment tailored to ${matchedCompany.name} (${matchedCompany.category}) interview focus areas.`,
        durationMins: 20,
        defaultNegativeMarking: isGlobal ? 0.25 : 0,
        companyName: matchedCompany.name,
        questions: companyQs,
      });
    }
  }

  const attempts = db.testAttempts
    .filter((t) => t.userId === uid)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return res.json({ blueprints, attempts });
});

app.post('/api/tests/submit', requireAuth, (req: AuthRequest, res) => {
  const { testType, title, questionIds, answers, negativeMarking = 0, timeTakenSec = 0 } = req.body ?? {};
  if (!Array.isArray(questionIds) || questionIds.length === 0) {
    return res.status(400).json({ error: 'Question list is required.' });
  }
  const db = getDb();
  const uid = req.user!.id;

  const allQuestionPool: McqQuestion[] = [
    ...getAllAptitudeQuestions(db),
    ...TECHNICAL_TOPICS.flatMap((t) => t.mcqs),
    ...AIML_MODULES.flatMap((m) => m.mcqs),
    ...EXTRA_MULTI_FORMAT_QUESTIONS,
  ];
  const poolMap = new Map(allQuestionPool.map((q) => [q.id, q]));
  const selectedQuestions = questionIds
    .map((id: string) => poolMap.get(id))
    .filter((q): q is McqQuestion => Boolean(q));

  if (selectedQuestions.length === 0) {
    return res.status(400).json({ error: 'No matching questions found.' });
  }

  const neg = typeof negativeMarking === 'number' && negativeMarking >= 0 && negativeMarking <= 1 ? negativeMarking : 0;
  const graded = gradeTestSubmission(selectedQuestions, answers ?? {}, neg);
  const now = new Date().toISOString();

  const attempt = {
    id: newId('tst'),
    userId: uid,
    testType: typeof testType === 'string' ? testType : 'Aptitude Assessment',
    title: typeof title === 'string' ? title : 'Practice Assessment',
    totalQuestions: selectedQuestions.length,
    correctCount: graded.correctCount,
    incorrectCount: graded.incorrectCount,
    unattemptedCount: graded.unattemptedCount,
    negativeMarking: neg,
    score: graded.score,
    maxScore: graded.maxScore,
    accuracy: graded.accuracy,
    timeTakenSec: Math.max(1, Math.round(Number(timeTakenSec) || 1)),
    topicBreakdown: graded.topicBreakdown,
    createdAt: now,
  };

  db.testAttempts.push(attempt);
  logDailyActivity(db, uid, {
    aptitudeSolved: graded.correctCount,
    studyMinutes: Math.max(5, Math.round(attempt.timeTakenSec / 60)),
  });

  const progress = ensureUserProgress(db, uid);
  progress.recentItems = [
    { title: attempt.title, module: attempt.testType, route: 'tests', accessedAt: now },
    ...progress.recentItems.filter((r) => r.title !== attempt.title),
  ].slice(0, 6);

  saveDb();

  return res.status(201).json({
    attempt,
    questionResults: graded.questionResults,
  });
});

// ---------- TECHNICAL & AI/ML PROGRESS ----------
app.get('/api/learning/progress', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const progress = ensureUserProgress(db, req.user!.id);
  return res.json({
    completedTechTopicIds: progress.completedTechTopicIds,
    completedAiMlTopicIds: progress.completedAiMlTopicIds,
    companyChecklistDone: progress.companyChecklistDone,
  });
});

app.post('/api/learning/toggle-topic', requireAuth, (req: AuthRequest, res) => {
  const { kind, topicId, title } = req.body ?? {};
  if ((kind !== 'technical' && kind !== 'aiml') || typeof topicId !== 'string') {
    return res.status(400).json({ error: 'Invalid topic payload.' });
  }
  const db = getDb();
  const uid = req.user!.id;
  const progress = ensureUserProgress(db, uid);
  const list = kind === 'technical' ? progress.completedTechTopicIds : progress.completedAiMlTopicIds;
  const idx = list.indexOf(topicId);
  let completed = false;
  if (idx >= 0) {
    list.splice(idx, 1);
  } else {
    list.push(topicId);
    completed = true;
    logDailyActivity(db, uid, { techConceptsRevised: 1, studyMinutes: 15 });
  }
  if (typeof title === 'string' && title.trim()) {
    progress.recentItems = [
      {
        title: title.trim(),
        module: kind === 'technical' ? 'Technical Prep' : 'AI & ML',
        route: kind === 'technical' ? 'technical' : 'aiml',
        accessedAt: new Date().toISOString(),
      },
      ...progress.recentItems.filter((r) => r.title !== title.trim()),
    ].slice(0, 6);
  }
  saveDb();
  return res.json({ completed, completedTechTopicIds: progress.completedTechTopicIds, completedAiMlTopicIds: progress.completedAiMlTopicIds });
});

app.post('/api/aiml/revision-notes', requireAuth, async (req: AuthRequest, res) => {
  const { topicTitle } = req.body ?? {};
  if (typeof topicTitle !== 'string' || !topicTitle.trim()) {
    return res.status(400).json({ error: 'Topic title is required.' });
  }
  const result = await generateAiMlRevisionNotes(topicTitle.trim());
  return res.json(result);
});

// ---------- COMPANY TRACKS ----------
app.get('/api/companies', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const progress = ensureUserProgress(db, req.user!.id);
  return res.json({
    companies: getAllCompanies(db),
    companyChecklistDone: progress.companyChecklistDone,
  });
});

app.post('/api/companies/checklist', requireAuth, (req: AuthRequest, res) => {
  const { companyId, item } = req.body ?? {};
  if (typeof companyId !== 'string' || typeof item !== 'string') {
    return res.status(400).json({ error: 'Company ID and checklist item are required.' });
  }
  const db = getDb();
  const uid = req.user!.id;
  const progress = ensureUserProgress(db, uid);
  const current = progress.companyChecklistDone[companyId] ?? [];
  const idx = current.indexOf(item);
  if (idx >= 0) current.splice(idx, 1);
  else {
    current.push(item);
    logDailyActivity(db, uid, { studyMinutes: 10 });
  }
  progress.companyChecklistDone[companyId] = current;
  saveDb();
  return res.json({ companyChecklistDone: progress.companyChecklistDone });
});

// ---------- AI PLACEMENT COACH ----------
app.get('/api/ai/coach/sessions', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const sessions = db.chatSessions
    .filter((s) => s.userId === req.user!.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return res.json({ sessions, aiConfigured: isLiveAiConfigured() });
});

app.post('/api/ai/coach/message', requireAuth, async (req: AuthRequest, res) => {
  const { sessionId, message } = req.body ?? {};
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Message cannot be empty.' });
  }
  const db = getDb();
  const uid = req.user!.id;
  const now = new Date().toISOString();

  let session = sessionId
    ? db.chatSessions.find((s) => s.id === sessionId && s.userId === uid)
    : undefined;

  if (!session) {
    session = {
      id: newId('chat'),
      userId: uid,
      title: message.trim().slice(0, 48),
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    db.chatSessions.push(session);
  }

  const userMsg = {
    id: newId('msg'),
    role: 'user' as const,
    content: message.trim(),
    createdAt: now,
  };
  session.messages.push(userMsg);

  const aiResult = await generateCoachReply({
    history: session.messages.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
    message: message.trim(),
    profile: sanitizeProfile(req.user!),
  });

  const aiMsg = {
    id: newId('msg'),
    role: 'assistant' as const,
    content: aiResult.reply,
    aiMode: aiResult.aiMode,
    createdAt: new Date().toISOString(),
  };
  session.messages.push(aiMsg);
  session.updatedAt = aiMsg.createdAt;
  logDailyActivity(db, uid, { studyMinutes: 5 });
  saveDb();

  return res.json({ session, aiMode: aiResult.aiMode });
});

app.delete('/api/ai/coach/sessions/:id', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const uid = req.user!.id;
  db.chatSessions = db.chatSessions.filter((s) => !(s.id === req.params.id && s.userId === uid));
  saveDb();
  return res.json({ ok: true });
});

// ---------- AI MOCK INTERVIEW ----------
app.get('/api/interviews', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const interviews = db.mockInterviews
    .filter((m) => m.userId === req.user!.id)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  return res.json({ interviews, aiConfigured: isLiveAiConfigured() });
});

app.post('/api/interviews/start', requireAuth, async (req: AuthRequest, res) => {
  const { interviewType, companyName, difficulty = 'Medium', totalQuestions = 3 } = req.body ?? {};
  if (typeof interviewType !== 'string' || !interviewType.trim()) {
    return res.status(400).json({ error: 'Interview type is required.' });
  }
  const qCount = Math.max(2, Math.min(8, Math.round(Number(totalQuestions) || 3)));
  const diff: Difficulty = ['Easy', 'Medium', 'Hard'].includes(difficulty) ? difficulty : 'Medium';

  const first = await generateInterviewQuestion({
    interviewType: interviewType.trim(),
    companyName: typeof companyName === 'string' && companyName.trim() ? companyName.trim() : undefined,
    difficulty: diff,
    questionIndex: 0,
    totalQuestions: qCount,
    priorMessages: [],
  });

  const now = new Date().toISOString();
  const session: MockInterviewSession = {
    id: newId('int'),
    userId: req.user!.id,
    interviewType: interviewType.trim(),
    companyName: typeof companyName === 'string' && companyName.trim() ? companyName.trim() : undefined,
    difficulty: diff,
    totalQuestions: qCount,
    currentQuestionIndex: 0,
    status: 'in_progress',
    aiMode: first.aiMode,
    messages: [
      {
        id: newId('im'),
        role: 'interviewer',
        content: first.question,
        createdAt: now,
      },
    ],
    startedAt: now,
    durationSec: 0,
  };

  const db = getDb();
  db.mockInterviews.push(session);
  saveDb();
  return res.status(201).json({ session });
});

app.post('/api/interviews/:id/respond', requireAuth, async (req: AuthRequest, res) => {
  const { answer, durationSec = 0 } = req.body ?? {};
  if (typeof answer !== 'string' || answer.trim().length < 3) {
    return res.status(400).json({ error: 'Please write a response before submitting.' });
  }
  const db = getDb();
  const uid = req.user!.id;
  const session = db.mockInterviews.find((m) => m.id === req.params.id && m.userId === uid);
  if (!session) return res.status(404).json({ error: 'Interview session not found.' });
  if (session.status === 'completed') {
    return res.status(400).json({ error: 'This interview is already completed.' });
  }

  const lastQuestion =
    [...session.messages].reverse().find((m) => m.role === 'interviewer')?.content ?? '';

  const evalResult = await evaluateInterviewResponse({
    interviewType: session.interviewType,
    difficulty: session.difficulty,
    question: lastQuestion,
    answer: answer.trim(),
  });

  if (evalResult.aiMode === 'live') {
    session.aiMode = 'live';
  }

  const now = new Date().toISOString();
  session.messages.push({
    id: newId('im'),
    role: 'candidate',
    content: answer.trim(),
    evaluation: {
      technicalCorrectness: evalResult.technicalCorrectness,
      conceptClarity: evalResult.conceptClarity,
      communication: evalResult.communication,
      structureScore: evalResult.structureScore,
      relevance: evalResult.relevance,
      feedback: evalResult.feedback,
      idealAnswer: evalResult.idealAnswer,
    },
    createdAt: now,
  });
  session.durationSec = Math.max(session.durationSec, Math.round(Number(durationSec) || 0));
  session.currentQuestionIndex += 1;

  if (session.currentQuestionIndex < session.totalQuestions) {
    const nextQ = await generateInterviewQuestion({
      interviewType: session.interviewType,
      companyName: session.companyName,
      difficulty: session.difficulty,
      questionIndex: session.currentQuestionIndex,
      totalQuestions: session.totalQuestions,
      priorMessages: session.messages,
    });
    session.messages.push({
      id: newId('im'),
      role: 'interviewer',
      content: nextQ.question,
      createdAt: new Date().toISOString(),
    });
  } else {
    // Compile final interview report
    const evals = session.messages
      .map((m) => m.evaluation)
      .filter((e): e is NonNullable<typeof e> => Boolean(e));
    const avg = (fn: (e: (typeof evals)[number]) => number) =>
      evals.length > 0 ? Math.round(evals.reduce((s, e) => s + fn(e), 0) / evals.length) : 0;

    const tech = avg((e) => e.technicalCorrectness);
    const clarity = avg((e) => e.conceptClarity);
    const comm = avg((e) => e.communication);
    const struct = avg((e) => e.structureScore);
    const rel = avg((e) => e.relevance);
    const problemSolving = Math.round((tech + rel) / 2);
    const overallScore = Math.round((tech + clarity + comm + problemSolving + struct + rel) / 6);

    const metrics = [
      { label: 'Technical Correctness', score: tech },
      { label: 'Concept Clarity', score: clarity },
      { label: 'Written Communication', score: comm },
      { label: 'Problem Solving', score: problemSolving },
      { label: 'Answer Structure', score: struct },
      { label: 'Relevance', score: rel },
    ].sort((a, b) => b.score - a.score);

    session.status = 'completed';
    session.completedAt = new Date().toISOString();
    session.report = {
      overallScore,
      skillScores: {
        technicalCorrectness: tech,
        conceptClarity: clarity,
        communication: comm,
        problemSolving,
        answerStructure: struct,
        relevance: rel,
      },
      strongAreas: metrics.slice(0, 2).map((m) => `${m.label} (${m.score}/100)`),
      weakAreas: metrics.slice(-2).map((m) => `${m.label} (${m.score}/100)`),
      suggestedImprovements: [
        'Lead with a direct 1-sentence thesis before diving into implementation details.',
        'Include concrete time/space complexities or measurable project metrics in every technical answer.',
        'State at least one edge case proactively before the interviewer asks.',
      ],
      recommendedTopics: [
        `${session.interviewType} core fundamentals`,
        'Structured STAR & trade-off explanations',
        'Timed edge-case dry runs',
      ],
      modalityNote:
        'Evaluation reflects written response correctness, clarity, structure, and relevance only. Text-based evaluation does not measure vocal confidence, tone, or body language.',
    };

    logDailyActivity(db, uid, {
      interviewsCompleted: 1,
      studyMinutes: Math.max(10, Math.round(session.durationSec / 60)),
    });
  }

  saveDb();
  return res.json({ session });
});

// ---------- HR INTERVIEW PREP ----------
app.get('/api/hr/history', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const records = db.hrPractice
    .filter((h) => h.userId === req.user!.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return res.json({ records, aiConfigured: isLiveAiConfigured() });
});

app.post('/api/hr/evaluate', requireAuth, async (req: AuthRequest, res) => {
  const { category, question, userAnswer } = req.body ?? {};
  if (typeof category !== 'string' || typeof question !== 'string' || typeof userAnswer !== 'string' || userAnswer.trim().length < 10) {
    return res.status(400).json({ error: 'Please write at least a short paragraph before requesting evaluation.' });
  }
  const result = await evaluateHrAnswer({
    category: category.trim(),
    question: question.trim(),
    userAnswer: userAnswer.trim(),
  });

  const db = getDb();
  const uid = req.user!.id;
  const record = {
    id: newId('hr'),
    userId: uid,
    category: category.trim(),
    question: question.trim(),
    userAnswer: userAnswer.trim(),
    ...result,
    createdAt: new Date().toISOString(),
  };
  db.hrPractice.push(record);
  logDailyActivity(db, uid, { studyMinutes: 10 });
  saveDb();

  return res.status(201).json({ record });
});

// ---------- PERSONALIZED STUDY PLANNER ----------
app.get('/api/study-plans', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const plans = db.studyPlans
    .filter((p) => p.userId === req.user!.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return res.json({ plans });
});

app.post('/api/study-plans/generate', requireAuth, async (req: AuthRequest, res) => {
  const {
    targetCompany = 'TCS',
    placementDate,
    dailyHours = 3,
    durationDays = 7,
    prepLevel = 'Intermediate',
    weakSubjects = ['DSA', 'SQL'],
  } = req.body ?? {};

  const days = Math.max(3, Math.min(60, Math.round(Number(durationDays) || 7)));
  const hours = Math.max(1, Math.min(10, Number(dailyHours) || 3));
  const planId = newId('plan');
  const cleanCompany = String(targetCompany).trim() || 'Campus Placement';
  const cleanLevel: PrepLevel = ['Beginner', 'Intermediate', 'Advanced'].includes(prepLevel)
    ? (prepLevel as PrepLevel)
    : 'Intermediate';
  const cleanWeak = Array.isArray(weakSubjects) ? weakSubjects.map(String) : ['DSA'];

  // Use live Gemini AI study plan generator when available; fallback to deterministic generator cleanly
  const aiPlan = await generateAiStudyPlan({
    planId,
    targetCompany: cleanCompany,
    durationDays: days,
    dailyHours: hours,
    prepLevel: cleanLevel,
    weakSubjects: cleanWeak,
  });

  const tasks =
    aiPlan?.tasks ??
    generateDeterministicStudyTasks({
      planId,
      targetCompany: cleanCompany,
      durationDays: days,
      dailyHours: hours,
      prepLevel: cleanLevel,
      weakSubjects: cleanWeak,
    });

  const plan: StudyPlan = {
    id: planId,
    userId: req.user!.id,
    title: `${days}-Day ${cleanCompany} Study Plan`,
    targetCompany: cleanCompany,
    placementDate:
      typeof placementDate === 'string' && placementDate
        ? placementDate
        : tasks[tasks.length - 1]?.scheduledDate ?? '',
    dailyHours: hours,
    durationDays: days,
    prepLevel: cleanLevel,
    weakSubjects: cleanWeak,
    aiMode: aiPlan ? 'live' : 'demo',
    tasks,
    createdAt: new Date().toISOString(),
  };

  const db = getDb();
  db.studyPlans.push(plan);
  saveDb();
  return res.status(201).json({ plan });
});

app.post('/api/study-plans/:planId/tasks', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const uid = req.user!.id;
  const plan = db.studyPlans.find((p) => p.id === req.params.planId && p.userId === uid);
  if (!plan) return res.status(404).json({ error: 'Study plan not found.' });

  const { title, description = '', category = 'DSA', scheduledDate, durationMins = 45 } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Task title is required.' });
  }
  const validCategories = new Set(['DSA', 'Aptitude', 'Technical', 'AI/ML', 'Interview', 'Company Prep']);
  const taskDate =
    typeof scheduledDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(scheduledDate)
      ? scheduledDate
      : new Date().toISOString().slice(0, 10);

  plan.tasks.push({
    id: newId('tsk'),
    planId: plan.id,
    dayNumber: plan.tasks.length + 1,
    scheduledDate: taskDate,
    category: (validCategories.has(String(category)) ? String(category) : 'DSA') as StudyPlan['tasks'][number]['category'],
    title: title.trim().slice(0, 120),
    description: String(description).trim().slice(0, 220) || 'Custom placement study task',
    durationMins: Math.max(10, Math.min(240, Math.round(Number(durationMins) || 45))),
    completed: false,
  });
  saveDb();
  return res.status(201).json({ plan });
});

app.delete('/api/study-plans/:planId', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const uid = req.user!.id;
  db.studyPlans = db.studyPlans.filter((p) => !(p.id === req.params.planId && p.userId === uid));
  saveDb();
  return res.json({ ok: true });
});

app.post('/api/study-plans/:planId/tasks/:taskId/toggle', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const uid = req.user!.id;
  const plan = db.studyPlans.find((p) => p.id === req.params.planId && p.userId === uid);
  if (!plan) return res.status(404).json({ error: 'Study plan not found.' });
  const task = plan.tasks.find((t) => t.id === req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found.' });

  task.completed = !task.completed;
  task.completedAt = task.completed ? new Date().toISOString() : undefined;
  if (task.completed) {
    logDailyActivity(db, uid, { studyMinutes: task.durationMins });
  }
  saveDb();
  return res.json({ plan });
});

app.post('/api/study-plans/:planId/reschedule', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const uid = req.user!.id;
  const plan = db.studyPlans.find((p) => p.id === req.params.planId && p.userId === uid);
  if (!plan) return res.status(404).json({ error: 'Study plan not found.' });
  const today = new Date().toISOString().slice(0, 10);
  plan.tasks = rescheduleIncompleteTasks(plan.tasks, today);
  saveDb();
  return res.json({ plan });
});

// ---------- ADMIN DASHBOARD (SERVER-VERIFIED ROLE) ----------
app.get('/api/admin/status', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
  const claimedHashSet = Boolean(db.adminPasscodeHash);
  return res.json({
    isAdmin: req.user!.role === 'admin',
    needsFirstRunClaim: !envPasscodeSet && !claimedHashSet,
    envPasscodeConfigured: envPasscodeSet,
  });
});

app.post('/api/admin/claim', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode || db.adminPasscodeHash) {
    return res.status(409).json({ error: 'Admin passcode is already configured. Use Admin Sign-In instead.' });
  }
  const { passcode } = req.body ?? {};
  if (typeof passcode !== 'string' || passcode.trim().length < 8) {
    return res.status(400).json({ error: 'Choose an admin passcode of at least 8 characters.' });
  }
  db.adminPasscodeHash = hashPassword(passcode.trim());
  req.user!.role = 'admin';
  req.user!.updatedAt = new Date().toISOString();
  saveDb();
  return res.json({ user: sanitizeProfile(req.user!), message: 'Administrator role claimed and locked.' });
});

app.post('/api/admin/unlock', requireAuth, (req: AuthRequest, res) => {
  const db = getDb();
  const { passcode } = req.body ?? {};
  if (typeof passcode !== 'string' || !passcode.trim()) {
    return res.status(400).json({ error: 'Admin passcode is required.' });
  }
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  let valid = false;
  if (envPasscode) {
    valid = passcode.trim() === envPasscode;
  } else if (db.adminPasscodeHash) {
    valid = verifyPassword(passcode.trim(), db.adminPasscodeHash);
  }
  if (!valid) {
    return res.status(403).json({ error: 'Invalid administrator passcode.' });
  }
  req.user!.role = 'admin';
  req.user!.updatedAt = new Date().toISOString();
  saveDb();
  return res.json({ user: sanitizeProfile(req.user!), message: 'Administrator access granted.' });
});

app.get('/api/admin/overview', requireAuth, requireAdmin, (_req: AuthRequest, res) => {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  const activeUsers = Object.entries(db.dailyActivity).filter(([, arr]) =>
    arr.some((a) => a.date === today)
  ).length;

  return res.json({
    stats: {
      totalUsers: db.users.length,
      activeUsersToday: activeUsers,
      totalCodingProblems: getAllCodingProblems(db).length,
      totalAptitudeQuestions: getAllAptitudeQuestions(db).length,
      totalCompanies: getAllCompanies(db).length,
      totalSubmissions: db.codingSubmissions.length,
      totalTestAttempts: db.testAttempts.length,
      totalMockInterviews: db.mockInterviews.length,
    },
    users: db.users.map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      college: u.college,
      plan: u.plan,
      createdAt: u.createdAt,
    })),
    customCodingProblems: db.customCodingProblems,
    customMcqQuestions: db.customMcqQuestions,
  });
});

app.post('/api/admin/questions/mcq', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const { section, topic, difficulty, question, options, correctAnswer, explanation } = req.body ?? {};
  if (
    typeof question !== 'string' ||
    !question.trim() ||
    !Array.isArray(options) ||
    options.length < 2 ||
    typeof correctAnswer !== 'string'
  ) {
    return res.status(400).json({ error: 'Question, at least 2 options, and correct answer are required.' });
  }
  const db = getDb();
  const item: McqQuestion = {
    id: newId('mcq'),
    module: 'aptitude',
    section: typeof section === 'string' ? section : 'Quantitative Aptitude',
    topic: typeof topic === 'string' && topic.trim() ? topic.trim() : 'General',
    difficulty: ['Easy', 'Medium', 'Hard'].includes(difficulty) ? difficulty : 'Medium',
    format: 'single-mcq',
    question: question.trim(),
    options: options.map((o: unknown) => String(o).trim()).filter(Boolean),
    correctAnswer: correctAnswer.trim(),
    explanation: typeof explanation === 'string' ? explanation.trim() : 'Verified solution.',
  };
  db.customMcqQuestions.push(item);
  saveDb();
  return res.status(201).json({ question: item });
});

app.post('/api/admin/questions/coding', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const { title, category, difficulty, statement, companyTags, timeComplexity } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim() || typeof statement !== 'string' || !statement.trim()) {
    return res.status(400).json({ error: 'Problem title and statement are required.' });
  }
  const db = getDb();
  const prob: CodingProblem = {
    id: newId('dsa'),
    title: title.trim(),
    slug: title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    category: typeof category === 'string' ? category : 'Arrays',
    difficulty: ['Easy', 'Medium', 'Hard'].includes(difficulty) ? difficulty : 'Medium',
    companyTags: Array.isArray(companyTags) ? companyTags.map(String) : ['TCS'],
    sourceLabel: 'PrepAI Admin Curated Practice Problem',
    statement: statement.trim(),
    examples: [{ input: 'Sample input', output: 'Expected output' }],
    constraints: ['1 <= n <= 10^5'],
    hints: ['Analyze brute force first, then optimize time complexity.'],
    starterCode: {
      java: 'class Solution {\n    public int solve(int[] nums) {\n        // TODO\n        return 0;\n    }\n}',
      python: 'def solve(nums):\n    # TODO\n    pass',
      cpp: 'class Solution {\npublic:\n    int solve(vector<int>& nums) {\n        return 0;\n    }\n};',
      javascript: 'function solve(nums) {\n  // TODO\n  return 0;\n}',
    },
    solutions: {
      java: 'class Solution {\n    public int solve(int[] nums) {\n        return nums.length;\n    }\n}',
      python: 'def solve(nums):\n    return len(nums)',
      cpp: 'int solve(vector<int>& nums) { return nums.size(); }',
      javascript: 'function solve(nums) { return nums.length; }',
    },
    solutionExplanation: 'Admin-authored reference solution.',
    timeComplexity: typeof timeComplexity === 'string' && timeComplexity ? timeComplexity : 'O(n)',
    spaceComplexity: 'O(1)',
    testCases: [{ input: 'Sample case 1', expectedOutput: 'Expected', isSample: true }],
    requiredPatterns: {
      java: ['return'],
      python: ['return'],
      cpp: ['return'],
      javascript: ['return'],
    },
  };
  db.customCodingProblems.push(prob);
  saveDb();
  return res.status(201).json({ problem: prob });
});

app.delete('/api/admin/questions/mcq/:id', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const db = getDb();
  db.customMcqQuestions = db.customMcqQuestions.filter((q) => q.id !== req.params.id);
  saveDb();
  return res.json({ ok: true });
});

app.delete('/api/admin/questions/coding/:id', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const db = getDb();
  db.customCodingProblems = db.customCodingProblems.filter((p) => p.id !== req.params.id);
  saveDb();
  return res.json({ ok: true });
});

// ---------- VITE / STATIC SERVING ----------
async function startServer() {
  const PORT = 3000;
  const distDir = path.resolve(process.cwd(), 'dist');

  if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PrepAI full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
