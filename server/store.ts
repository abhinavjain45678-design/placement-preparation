import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  ChatSession,
  CodingProblem,
  CodingSubmission,
  CompanyTrack,
  DailyActivity,
  HrPracticeRecord,
  McqQuestion,
  MockInterviewSession,
  StudyPlan,
  UserPreferences,
  UserProfile,
} from '../src/types/index.ts';
import { DSA_PROBLEMS } from '../src/data/dsaProblems.ts';
import { APTITUDE_QUESTIONS } from '../src/data/aptitudeAndTests.ts';
import { COMPANY_TRACKS } from '../src/data/companiesAndHr.ts';
import { generateDeterministicStudyTasks } from '../src/lib/scoring.ts';
import { hashPassword } from './auth-utils.ts';

export interface StoredUserRecord extends UserProfile {
  passwordHash: string;
}

export interface PasswordResetRecord {
  email: string;
  token: string;
  expiresAt: number;
}

export interface PrepAiDatabase {
  users: StoredUserRecord[];
  preferences: UserPreferences[];
  customCodingProblems: CodingProblem[];
  customMcqQuestions: McqQuestion[];
  customCompanies: CompanyTrack[];
  codingSubmissions: CodingSubmission[];
  testAttempts: {
    id: string;
    userId: string;
    testType: string;
    title: string;
    totalQuestions: number;
    correctCount: number;
    incorrectCount: number;
    unattemptedCount: number;
    negativeMarking: number;
    score: number;
    maxScore: number;
    accuracy: number;
    timeTakenSec: number;
    topicBreakdown: { topic: string; correct: number; total: number; accuracy: number }[];
    createdAt: string;
  }[];
  mockInterviews: MockInterviewSession[];
  studyPlans: StudyPlan[];
  userProgress: {
    userId: string;
    solvedProblemIds: string[];
    completedTechTopicIds: string[];
    completedAiMlTopicIds: string[];
    companyChecklistDone: Record<string, string[]>;
    recentItems: { title: string; module: string; route: string; accessedAt: string }[];
  }[];
  dailyActivity: Record<string, DailyActivity[]>;
  chatSessions: ChatSession[];
  hrPractice: HrPracticeRecord[];
  passwordResets: PasswordResetRecord[];
  adminPasscodeHash?: string;
}

const DATA_DIR = path.resolve(process.cwd(), '.prepai-data');
const DATA_FILE = path.resolve(DATA_DIR, 'store.json');

function todayIso(offsetDays = 0): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function createInitialSeedDatabase(): PrepAiDatabase {
  const now = new Date().toISOString();
  const demoUserId = 'demo-student-0001';
  const demoPlanId = 'demo-plan-0001';

  const demoTasks = generateDeterministicStudyTasks({
    planId: demoPlanId,
    targetCompany: 'Amazon',
    durationDays: 7,
    dailyHours: 3,
    prepLevel: 'Intermediate',
    weakSubjects: ['Dynamic Programming', 'SQL Joins', 'Aptitude'],
    startDateIso: todayIso(-2),
  });
  // Mark initial 5 demo tasks completed
  for (let i = 0; i < 5 && i < demoTasks.length; i++) {
    demoTasks[i].completed = true;
    demoTasks[i].completedAt = now;
  }

  const demoUser: StoredUserRecord = {
    id: demoUserId,
    email: 'demo@prepai.edu',
    fullName: 'Aarav Sharma (Demo)',
    role: 'student',
    college: 'National Institute of Technology',
    degree: 'B.Tech',
    branch: 'Computer Science & Engineering',
    graduationYear: 2027,
    currentSemester: 7,
    targetCompanies: ['Amazon', 'TCS', 'Infosys', 'Microsoft'],
    preferredLanguage: 'java',
    prepLevel: 'Intermediate',
    onboardingCompleted: true,
    isDemoAccount: true,
    plan: 'pro',
    passwordHash: hashPassword('DemoPrepAI!2026'),
    createdAt: now,
    updatedAt: now,
  };

  return {
    users: [demoUser],
    preferences: [
      {
        userId: demoUserId,
        theme: 'dark',
        dailyGoalCoding: 2,
        dailyGoalAptitude: 10,
        dailyGoalTechConcepts: 5,
        dailyGoalInterview: 1,
        emailNotifications: true,
        streakReminders: true,
        updatedAt: now,
      },
    ],
    customCodingProblems: [],
    customMcqQuestions: [],
    customCompanies: [],
    codingSubmissions: [
      {
        id: 'demo-sub-1',
        userId: demoUserId,
        problemId: DSA_PROBLEMS[0].id,
        language: 'java',
        code: DSA_PROBLEMS[0].solutions.java,
        status: 'Accepted',
        passedTests: 3,
        totalTests: 3,
        executionMode: 'static-analysis',
        feedback: 'All structural and edge-case checks passed in O(n) time.',
        runtimeMs: 14,
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'demo-sub-2',
        userId: demoUserId,
        problemId: DSA_PROBLEMS[1].id,
        language: 'java',
        code: DSA_PROBLEMS[1].solutions.java,
        status: 'Accepted',
        passedTests: 3,
        totalTests: 3,
        executionMode: 'static-analysis',
        feedback: 'Kadane’s O(n) optimal solution verified.',
        runtimeMs: 11,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'demo-sub-3',
        userId: demoUserId,
        problemId: DSA_PROBLEMS[2].id,
        language: 'java',
        code: DSA_PROBLEMS[2].solutions.java,
        status: 'Accepted',
        passedTests: 3,
        totalTests: 3,
        executionMode: 'static-analysis',
        feedback: 'O(n) frequency count verified.',
        runtimeMs: 9,
        createdAt: now,
      },
      {
        id: 'demo-sub-4',
        userId: demoUserId,
        problemId: DSA_PROBLEMS[4].id,
        language: 'java',
        code: DSA_PROBLEMS[4].solutions.java,
        status: 'Accepted',
        passedTests: 3,
        totalTests: 3,
        executionMode: 'static-analysis',
        feedback: 'Stack LIFO validation verified.',
        runtimeMs: 10,
        createdAt: now,
      },
    ],
    testAttempts: [
      {
        id: 'demo-test-1',
        userId: demoUserId,
        testType: 'Aptitude Assessment',
        title: 'Quantitative & Logical Sprint (Demo)',
        totalQuestions: 10,
        correctCount: 8,
        incorrectCount: 2,
        unattemptedCount: 0,
        negativeMarking: 0.25,
        score: 7.5,
        maxScore: 10,
        accuracy: 80,
        timeTakenSec: 420,
        topicBreakdown: [
          { topic: 'Percentages', correct: 3, total: 3, accuracy: 100 },
          { topic: 'Time and Work', correct: 2, total: 3, accuracy: 67 },
          { topic: 'Seating Arrangement', correct: 3, total: 4, accuracy: 75 },
        ],
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'demo-test-2',
        userId: demoUserId,
        testType: 'Technical MCQ',
        title: 'Core Java & SQL Foundations (Demo)',
        totalQuestions: 8,
        correctCount: 7,
        incorrectCount: 1,
        unattemptedCount: 0,
        negativeMarking: 0,
        score: 7,
        maxScore: 8,
        accuracy: 88,
        timeTakenSec: 310,
        topicBreakdown: [
          { topic: 'Core Java', correct: 4, total: 4, accuracy: 100 },
          { topic: 'DBMS & SQL', correct: 3, total: 4, accuracy: 75 },
        ],
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    mockInterviews: [
      {
        id: 'demo-int-1',
        userId: demoUserId,
        interviewType: 'Java Interview',
        difficulty: 'Medium',
        totalQuestions: 3,
        currentQuestionIndex: 3,
        status: 'completed',
        aiMode: 'demo',
        messages: [
          {
            id: 'm1',
            role: 'interviewer',
            content: 'How does Java HashMap handle hash collisions in Java 8 and later?',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
          {
            id: 'm2',
            role: 'candidate',
            content: 'HashMap uses separate chaining with linked lists in each bucket. Starting in Java 8, once a bucket exceeds 8 entries and table capacity is at least 64, it converts the linked list into a Red-Black Tree for O(log n) worst-case lookup.',
            evaluation: {
              technicalCorrectness: 90,
              conceptClarity: 86,
              communication: 84,
              structureScore: 85,
              relevance: 92,
              feedback: 'Accurate explanation of treeification threshold and complexity improvement. Mentioning the untreeify threshold (6) and load factor (0.75) would make it complete.',
              idealAnswer: 'Java 8 HashMap hashes keys into buckets using separate chaining. When collisions in a bucket exceed TREEIFY_THRESHOLD (8) and capacity >= 64, the bucket converts to a balanced Red-Black Tree (O(log n)). Resizing occurs at load factor 0.75.',
            },
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ],
        startedAt: new Date(Date.now() - 86400000).toISOString(),
        completedAt: new Date(Date.now() - 86400000 + 480000).toISOString(),
        durationSec: 480,
        report: {
          overallScore: 84,
          skillScores: {
            technicalCorrectness: 88,
            conceptClarity: 85,
            communication: 82,
            problemSolving: 83,
            answerStructure: 84,
            relevance: 86,
          },
          strongAreas: ['Java Collections internals', 'Time complexity reasoning', 'Clear structured definitions'],
          weakAreas: ['Edge-case concurrency details', 'SQL execution plan optimization'],
          suggestedImprovements: [
            'Quantify tradeoffs (load factor, space overhead) proactively.',
            'Include a 2-line code example when explaining OOP or multithreading.',
          ],
          recommendedTopics: ['ConcurrentHashMap internals', 'JVM Garbage Collection', 'SQL Composite Indexing'],
          modalityNote: 'Scores are derived strictly from written response content, clarity, and structure. Text-based evaluation does not measure vocal tone or body language.',
        },
      },
    ],
    studyPlans: [
      {
        id: demoPlanId,
        userId: demoUserId,
        title: '7-Day Amazon & Campus Sprint (Demo)',
        targetCompany: 'Amazon',
        placementDate: todayIso(30),
        dailyHours: 3,
        durationDays: 7,
        prepLevel: 'Intermediate',
        weakSubjects: ['Dynamic Programming', 'SQL Joins', 'Aptitude'],
        aiMode: 'demo',
        tasks: demoTasks,
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
    ],
    userProgress: [
      {
        userId: demoUserId,
        solvedProblemIds: [DSA_PROBLEMS[0].id, DSA_PROBLEMS[1].id, DSA_PROBLEMS[2].id, DSA_PROBLEMS[4].id],
        completedTechTopicIds: ['java-oop', 'java-collections', 'dbms-normalization', 'os-core'],
        completedAiMlTopicIds: ['aiml-foundations', 'aiml-rag-embeddings'],
        companyChecklistDone: {
          'comp-tcs': ['Complete Quant & Verbal timed sprint', 'Revise Core Java & SQL Joins'],
          'comp-amazon': ['Complete Trees, Graphs & DP practice'],
        },
        recentItems: [
          { title: 'Target Pair Indices (Arrays)', module: 'DSA Practice', route: 'dsa', accessedAt: now },
          { title: 'Collections Framework & Java 8', module: 'Technical Prep', route: 'technical', accessedAt: now },
          { title: 'RAG, Embeddings & Vector DBs', module: 'AI & ML', route: 'aiml', accessedAt: now },
        ],
      },
    ],
    dailyActivity: {
      [demoUserId]: [
        { date: todayIso(-6), codingSolved: 1, aptitudeSolved: 6, techConceptsRevised: 2, interviewsCompleted: 0, studyMinutes: 55 },
        { date: todayIso(-5), codingSolved: 2, aptitudeSolved: 8, techConceptsRevised: 3, interviewsCompleted: 0, studyMinutes: 75 },
        { date: todayIso(-4), codingSolved: 1, aptitudeSolved: 5, techConceptsRevised: 4, interviewsCompleted: 0, studyMinutes: 60 },
        { date: todayIso(-3), codingSolved: 2, aptitudeSolved: 10, techConceptsRevised: 2, interviewsCompleted: 0, studyMinutes: 90 },
        { date: todayIso(-2), codingSolved: 2, aptitudeSolved: 12, techConceptsRevised: 3, interviewsCompleted: 0, studyMinutes: 105 },
        { date: todayIso(-1), codingSolved: 2, aptitudeSolved: 8, techConceptsRevised: 5, interviewsCompleted: 1, studyMinutes: 120 },
        { date: todayIso(0), codingSolved: 2, aptitudeSolved: 6, techConceptsRevised: 3, interviewsCompleted: 0, studyMinutes: 80 },
      ],
    },
    chatSessions: [
      {
        id: 'demo-chat-1',
        userId: demoUserId,
        title: 'Java OOP & Placement Roadmap (Demo)',
        messages: [
          {
            id: 'cm-1',
            role: 'user',
            content: 'Explain OOP in Java with a concise placement-ready example.',
            createdAt: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            id: 'cm-2',
            role: 'assistant',
            aiMode: 'demo',
            content: `### Core OOP Pillars in Java\n\n1. **Encapsulation**: Keep fields \`private\` and expose validated methods.\n2. **Abstraction**: Define contracts using \`interface\` or \`abstract class\`.\n3. **Inheritance**: Share behavior via \`extends\`.\n4. **Polymorphism**: Same method call dispatches dynamically at runtime.\n\n\`\`\`java\ninterface Notification {\n    void send(String msg);\n}\nclass EmailNotification implements Notification {\n    public void send(String msg) { System.out.println("Email: " + msg); }\n}\n\`\`\`\n\n**Common Interview Follow-up:** Why does Java avoid multiple inheritance of classes? To eliminate the Diamond Problem ambiguity while still permitting multiple interface implementation.`,
            createdAt: new Date(Date.now() - 3590000).toISOString(),
          },
        ],
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        updatedAt: new Date(Date.now() - 3590000).toISOString(),
      },
    ],
    hrPractice: [
      {
        id: 'demo-hr-1',
        userId: demoUserId,
        category: 'Tell me about yourself',
        question: 'Tell me about yourself and what sparked your interest in software engineering.',
        userAnswer: 'I am a final-year B.Tech CSE student focused on Java backend development and DSA. I built a campus placement tracker using React and PostgreSQL that helped 120 seniors organize interview prep.',
        score: 86,
        strengths: ['Clear Present-Past structure', 'Quantified project impact (120 users)'],
        improvements: ['Connect your skills explicitly to the target company’s engineering mission in the closing sentence.'],
        polishedAnswer: 'I am a final-year B.Tech Computer Science student specializing in Java backend engineering and algorithmic problem solving. Recently, I designed and shipped a full-stack campus prep tracker used by 120 graduating seniors, improving study tracking across DSA and SQL rounds. I am excited to bring this ownership and systems thinking to your entry-level engineering team.',
        followUpQuestion: 'What was the hardest scaling or database schema challenge you solved in that project?',
        aiMode: 'demo',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    passwordResets: [],
  };
}

let memoryDb: PrepAiDatabase | null = null;

export function getDb(): PrepAiDatabase {
  if (memoryDb) return memoryDb;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      memoryDb = JSON.parse(raw) as PrepAiDatabase;
      return memoryDb;
    }
  } catch (err) {
    console.error('Failed reading store.json, recreating seed store:', err);
  }
  memoryDb = createInitialSeedDatabase();
  saveDb();
  return memoryDb;
}

export function saveDb(): void {
  if (!memoryDb) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(memoryDb, null, 2), 'utf8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (err) {
    console.error('Failed persisting store.json:', err);
  }
}

export function sanitizeProfile(user: StoredUserRecord): UserProfile {
  const { passwordHash: _ignored, ...profile } = user;
  return profile;
}

export function ensureUserProgress(db: PrepAiDatabase, userId: string) {
  let progress = db.userProgress.find((p) => p.userId === userId);
  if (!progress) {
    progress = {
      userId,
      solvedProblemIds: [],
      completedTechTopicIds: [],
      completedAiMlTopicIds: [],
      companyChecklistDone: {},
      recentItems: [],
    };
    db.userProgress.push(progress);
  }
  return progress;
}

export function logDailyActivity(
  db: PrepAiDatabase,
  userId: string,
  delta: Partial<Omit<DailyActivity, 'date'>>
) {
  const date = todayIso(0);
  if (!db.dailyActivity[userId]) {
    db.dailyActivity[userId] = [];
  }
  let entry = db.dailyActivity[userId].find((d) => d.date === date);
  if (!entry) {
    entry = {
      date,
      codingSolved: 0,
      aptitudeSolved: 0,
      techConceptsRevised: 0,
      interviewsCompleted: 0,
      studyMinutes: 0,
    };
    db.dailyActivity[userId].push(entry);
  }
  entry.codingSolved += delta.codingSolved ?? 0;
  entry.aptitudeSolved += delta.aptitudeSolved ?? 0;
  entry.techConceptsRevised += delta.techConceptsRevised ?? 0;
  entry.interviewsCompleted += delta.interviewsCompleted ?? 0;
  entry.studyMinutes += delta.studyMinutes ?? 0;
}

export function getAllCodingProblems(db: PrepAiDatabase): CodingProblem[] {
  return [...DSA_PROBLEMS, ...db.customCodingProblems];
}

export function getAllAptitudeQuestions(db: PrepAiDatabase): McqQuestion[] {
  return [...APTITUDE_QUESTIONS, ...db.customMcqQuestions];
}

export function getAllCompanies(db: PrepAiDatabase): CompanyTrack[] {
  return [...COMPANY_TRACKS, ...db.customCompanies];
}

export function newId(prefix = ''): string {
  return prefix ? `${prefix}-${crypto.randomUUID()}` : crypto.randomUUID();
}
