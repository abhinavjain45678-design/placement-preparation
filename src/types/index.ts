export type UserRole = 'student' | 'admin';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type ProgrammingLanguage = 'java' | 'python' | 'cpp' | 'javascript';
export type PrepLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type SubscriptionPlan = 'free' | 'pro' | 'premium';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
  college: string;
  degree: string;
  branch: string;
  graduationYear: number;
  currentSemester: number;
  targetCompanies: string[];
  preferredLanguage: ProgrammingLanguage;
  prepLevel: PrepLevel;
  onboardingCompleted: boolean;
  isDemoAccount?: boolean;
  plan: SubscriptionPlan;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  userId: string;
  theme: 'dark' | 'light';
  dailyGoalCoding: number;
  dailyGoalAptitude: number;
  dailyGoalTechConcepts: number;
  dailyGoalInterview: number;
  emailNotifications: boolean;
  streakReminders: boolean;
  updatedAt: string;
}

export interface CodingTestCase {
  input: string;
  expectedOutput: string;
  explanation?: string;
  isSample?: boolean;
}

export interface CodingProblem {
  id: string;
  title: string;
  slug: string;
  category: string;
  difficulty: Difficulty;
  companyTags: string[];
  sourceLabel: string;
  statement: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  hints: string[];
  starterCode: Record<ProgrammingLanguage, string>;
  solutions: Record<ProgrammingLanguage, string>;
  solutionExplanation: string;
  timeComplexity: string;
  spaceComplexity: string;
  testCases: CodingTestCase[];
  requiredPatterns: Record<ProgrammingLanguage, string[]>;
}

export interface CodingSubmission {
  id: string;
  userId: string;
  problemId: string;
  language: ProgrammingLanguage;
  code: string;
  status: 'Accepted' | 'Needs Review' | 'Failed Checks';
  passedTests: number;
  totalTests: number;
  executionMode: 'sandbox' | 'ai-evaluator' | 'static-analysis';
  feedback: string;
  runtimeMs: number;
  createdAt: string;
}

export type AptitudeSection = 'Quantitative Aptitude' | 'Logical Reasoning' | 'Verbal Ability';

export interface McqQuestion {
  id: string;
  module: 'aptitude' | 'technical' | 'aiml' | 'mock-test';
  section: string;
  topic: string;
  difficulty: Difficulty;
  format: 'single-mcq' | 'multi-select' | 'numerical' | 'text';
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation: string;
  companyTags?: string[];
}

export interface TechnicalTopic {
  id: string;
  subject:
    | 'Core Java'
    | 'DBMS & SQL'
    | 'Operating System'
    | 'Computer Networks'
    | 'OOPs & Software Engineering'
    | 'Cloud, Python & Web';
  title: string;
  summary: string;
  explanation: string;
  practicalExample: string;
  interviewQuestions: { question: string; answer: string }[];
  mcqs: McqQuestion[];
}

export interface AiMlTopic {
  id: string;
  group: 'Foundations & Classical ML' | 'Deep Learning & Modalities' | 'Generative AI & LLMs';
  title: string;
  explanation: string;
  realWorldExample: string;
  scenarioQuestion: string;
  scenarioGuidance: string;
  interviewQuestions: { question: string; answer: string }[];
  mcqs: McqQuestion[];
}

export interface CompanyTrack {
  id: string;
  slug: string;
  name: string;
  category: 'IT Services & Consulting' | 'Product & Cloud' | 'Global Tech';
  overview: string;
  policyNote: string;
  typicalEligibility: string;
  assessmentRounds: { name: string; focus: string; typicalFormat: string }[];
  aptitudeFocus: string[];
  codingFocus: string[];
  technicalQuestions: { question: string; guidance: string }[];
  hrQuestions: string[];
  roadmapWeeks: { week: string; goal: string; tasks: string[] }[];
  checklistItems: string[];
}

export interface TestAttempt {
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
}

export interface InterviewMessage {
  id: string;
  role: 'interviewer' | 'candidate';
  content: string;
  evaluation?: {
    technicalCorrectness: number;
    conceptClarity: number;
    communication: number;
    structureScore: number;
    relevance: number;
    feedback: string;
    idealAnswer: string;
  };
  createdAt: string;
}

export interface MockInterviewSession {
  id: string;
  userId: string;
  interviewType: string;
  companyName?: string;
  difficulty: Difficulty;
  totalQuestions: number;
  currentQuestionIndex: number;
  status: 'in_progress' | 'completed';
  aiMode: 'live' | 'demo';
  messages: InterviewMessage[];
  startedAt: string;
  completedAt?: string;
  durationSec: number;
  report?: {
    overallScore: number;
    skillScores: {
      technicalCorrectness: number;
      conceptClarity: number;
      communication: number;
      problemSolving: number;
      answerStructure: number;
      relevance: number;
    };
    strongAreas: string[];
    weakAreas: string[];
    suggestedImprovements: string[];
    recommendedTopics: string[];
    modalityNote: string;
  };
}

export interface StudyTask {
  id: string;
  planId: string;
  dayNumber: number;
  scheduledDate: string;
  category: 'DSA' | 'Aptitude' | 'Technical' | 'AI/ML' | 'Interview' | 'Company Prep';
  title: string;
  description: string;
  durationMins: number;
  completed: boolean;
  completedAt?: string;
}

export interface StudyPlan {
  id: string;
  userId: string;
  title: string;
  targetCompany: string;
  placementDate: string;
  dailyHours: number;
  durationDays: number;
  prepLevel: PrepLevel;
  weakSubjects: string[];
  aiMode: 'live' | 'demo';
  tasks: StudyTask[];
  createdAt: string;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  codingSolved: number;
  aptitudeSolved: number;
  techConceptsRevised: number;
  interviewsCompleted: number;
  studyMinutes: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  aiMode?: 'live' | 'demo';
  createdAt: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface HrPracticeRecord {
  id: string;
  userId: string;
  category: string;
  question: string;
  userAnswer: string;
  score: number;
  strengths: string[];
  improvements: string[];
  polishedAnswer: string;
  followUpQuestion: string;
  aiMode: 'live' | 'demo';
  createdAt: string;
}

export interface ReadinessBreakdown {
  overallScore: number;
  components: {
    label: string;
    score: number;
    weight: number;
    detail: string;
  }[];
  skillRadar: {
    skill: string;
    score: number;
  }[];
  streakDays: number;
  totalQuestionsSolved: number;
  mockInterviewsCompleted: number;
  codingAccuracy: number;
  mcqAccuracy: number;
  studyPlanCompletion: number;
  disclaimer: string;
}
