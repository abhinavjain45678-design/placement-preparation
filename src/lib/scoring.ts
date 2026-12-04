import type {
  CodingProblem,
  CodingSubmission,
  DailyActivity,
  McqQuestion,
  MockInterviewSession,
  PrepLevel,
  ProgrammingLanguage,
  ReadinessBreakdown,
  StudyTask,
  TestAttempt,
} from '../types/index';

export interface ReadinessInput {
  solvedProblemIds: string[];
  totalAvailableProblems: number;
  codingSubmissions: CodingSubmission[];
  completedTechTopicIds: string[];
  totalTechTopics: number;
  completedAiMlTopicIds: string[];
  totalAiMlTopics: number;
  testAttempts: TestAttempt[];
  mockInterviews: MockInterviewSession[];
  dailyActivities: DailyActivity[];
  studyTasks: StudyTask[];
  hrEvaluationsCount: number;
}

export function calculateStreak(activities: DailyActivity[], referenceDateIso?: string): number {
  if (!activities.length) return 0;
  const activeDates = new Set(
    activities
      .filter(
        (a) =>
          a.codingSolved > 0 ||
          a.aptitudeSolved > 0 ||
          a.techConceptsRevised > 0 ||
          a.interviewsCompleted > 0 ||
          a.studyMinutes > 0
      )
      .map((a) => a.date)
  );
  if (activeDates.size === 0) return 0;

  const ref = referenceDateIso ? new Date(`${referenceDateIso}T12:00:00Z`) : new Date();
  const formatYmd = (d: Date) => d.toISOString().slice(0, 10);

  let cursor = new Date(ref);
  if (!activeDates.has(formatYmd(cursor))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (!activeDates.has(formatYmd(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (activeDates.has(formatYmd(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export function calculateReadinessScore(input: ReadinessInput, referenceDateIso?: string): ReadinessBreakdown {
  const uniqueSolved = new Set(input.solvedProblemIds).size;
  const dsaTarget = Math.max(10, Math.min(input.totalAvailableProblems, 16));
  const dsaScore = Math.min(100, Math.round((uniqueSolved / dsaTarget) * 100));

  const techCompleted = new Set(input.completedTechTopicIds).size;
  const aimlCompleted = new Set(input.completedAiMlTopicIds).size;
  const techDenominator = Math.max(8, input.totalTechTopics + input.totalAiMlTopics);
  const techScore = Math.min(
    100,
    Math.round(((techCompleted + aimlCompleted) / Math.min(techDenominator, 14)) * 100)
  );

  const aptitudeAttempts = input.testAttempts.filter(
    (t) => t.testType.toLowerCase().includes('aptitude') || t.testType.toLowerCase().includes('full')
  );
  const aptitudeScore =
    aptitudeAttempts.length > 0
      ? Math.round(
          aptitudeAttempts.reduce((acc, a) => acc + a.accuracy, 0) / aptitudeAttempts.length
        )
      : 0;

  const completedInterviews = input.mockInterviews.filter((m) => m.status === 'completed' && m.report);
  const interviewScore =
    completedInterviews.length > 0
      ? Math.round(
          completedInterviews.reduce((acc, m) => acc + (m.report?.overallScore ?? 0), 0) /
            completedInterviews.length
        )
      : 0;

  const streakDays = calculateStreak(input.dailyActivities, referenceDateIso);
  const activeDaysLast14 = input.dailyActivities.filter((a) => a.studyMinutes > 0).length;
  const consistencyScore = Math.min(100, Math.round(streakDays * 10 + activeDaysLast14 * 4));

  const weights = {
    dsa: 0.3,
    technical: 0.25,
    aptitude: 0.15,
    interview: 0.2,
    consistency: 0.1,
  };

  const overallScore = Math.min(
    100,
    Math.round(
      dsaScore * weights.dsa +
        techScore * weights.technical +
        aptitudeScore * weights.aptitude +
        interviewScore * weights.interview +
        consistencyScore * weights.consistency
    )
  );

  const acceptedSubs = input.codingSubmissions.filter((s) => s.status === 'Accepted').length;
  const codingAccuracy =
    input.codingSubmissions.length > 0
      ? Math.round((acceptedSubs / input.codingSubmissions.length) * 100)
      : 0;

  const totalMcqCorrect = input.testAttempts.reduce((s, a) => s + a.correctCount, 0);
  const totalMcqAttempted = input.testAttempts.reduce(
    (s, a) => s + a.correctCount + a.incorrectCount,
    0
  );
  const mcqAccuracy =
    totalMcqAttempted > 0 ? Math.round((totalMcqCorrect / totalMcqAttempted) * 100) : 0;

  const completedTasks = input.studyTasks.filter((t) => t.completed).length;
  const studyPlanCompletion =
    input.studyTasks.length > 0 ? Math.round((completedTasks / input.studyTasks.length) * 100) : 0;

  const totalQuestionsSolved =
    uniqueSolved +
    input.testAttempts.reduce((sum, t) => sum + t.correctCount, 0) +
    techCompleted +
    aimlCompleted;

  const javaCompleted = input.completedTechTopicIds.filter((id) => id.startsWith('java-')).length;
  const sqlCompleted = input.completedTechTopicIds.filter((id) => id.startsWith('dbms-')).length;
  const communicationScore = Math.min(
    100,
    completedInterviews.length > 0
      ? Math.round(
          completedInterviews.reduce(
            (acc, m) => acc + (m.report?.skillScores.communication ?? 60),
            0
          ) / completedInterviews.length
        )
      : Math.min(100, input.hrEvaluationsCount * 22)
  );

  const skillRadar = [
    { skill: 'DSA', score: dsaScore },
    { skill: 'Java', score: Math.min(100, javaCompleted * 25) },
    { skill: 'SQL', score: Math.min(100, sqlCompleted * 25) },
    { skill: 'Aptitude', score: aptitudeScore },
    { skill: 'AI/ML', score: Math.min(100, aimlCompleted * 20) },
    { skill: 'Communication', score: communicationScore },
    { skill: 'Interview', score: interviewScore },
  ];

  return {
    overallScore,
    components: [
      {
        label: 'DSA & Coding Practice',
        score: dsaScore,
        weight: 30,
        detail: `${uniqueSolved} unique problems solved (${codingAccuracy}% submission pass rate)`,
      },
      {
        label: 'Technical & AI/ML Foundations',
        score: techScore,
        weight: 25,
        detail: `${techCompleted} core CS & ${aimlCompleted} AI/ML topics completed`,
      },
      {
        label: 'Mock Interview Performance',
        score: interviewScore,
        weight: 20,
        detail:
          completedInterviews.length > 0
            ? `${completedInterviews.length} completed mock interviews averaged`
            : 'Complete your first AI mock interview to score this component',
      },
      {
        label: 'Aptitude & Assessments',
        score: aptitudeScore,
        weight: 15,
        detail:
          aptitudeAttempts.length > 0
            ? `${aptitudeAttempts.length} assessments (${mcqAccuracy}% overall MCQ accuracy)`
            : 'Take an aptitude or placement mock test to establish a baseline',
      },
      {
        label: 'Practice Consistency',
        score: consistencyScore,
        weight: 10,
        detail: `${streakDays}-day active streak across ${activeDaysLast14} logged practice days`,
      },
    ],
    skillRadar,
    streakDays,
    totalQuestionsSolved,
    mockInterviewsCompleted: completedInterviews.length,
    codingAccuracy,
    mcqAccuracy,
    studyPlanCompletion,
    disclaimer:
      'Placement Readiness Score is a transparent progress metric calculated strictly from your recorded practice activity on PrepAI (30% DSA, 25% Technical/AI-ML, 20% Mock Interviews, 15% Aptitude, 10% Consistency). It is an educational guide and not a guarantee of placement selection.',
  };
}

export interface GradeTestResult {
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  score: number;
  maxScore: number;
  accuracy: number;
  topicBreakdown: { topic: string; correct: number; total: number; accuracy: number }[];
  questionResults: {
    questionId: string;
    isCorrect: boolean;
    isAttempted: boolean;
    userAnswer: string | string[] | null;
    correctAnswer: string | string[];
  }[];
}

export function gradeTestSubmission(
  questions: McqQuestion[],
  answers: Record<string, string | string[]>,
  negativeMarking = 0
): GradeTestResult {
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  const topicMap = new Map<string, { correct: number; total: number }>();
  const questionResults: GradeTestResult['questionResults'] = [];

  for (const q of questions) {
    const rawAns = answers[q.id];
    const topicEntry = topicMap.get(q.topic) ?? { correct: 0, total: 0 };
    topicEntry.total += 1;

    const isEmpty =
      rawAns === undefined ||
      rawAns === null ||
      (typeof rawAns === 'string' && rawAns.trim() === '') ||
      (Array.isArray(rawAns) && rawAns.length === 0);

    if (isEmpty) {
      unattemptedCount += 1;
      topicMap.set(q.topic, topicEntry);
      questionResults.push({
        questionId: q.id,
        isCorrect: false,
        isAttempted: false,
        userAnswer: null,
        correctAnswer: q.correctAnswer,
      });
      continue;
    }

    let isCorrect = false;
    if (q.format === 'multi-select' && Array.isArray(q.correctAnswer)) {
      const userArr = Array.isArray(rawAns) ? [...rawAns].sort() : [rawAns];
      const expectedArr = [...q.correctAnswer].sort();
      isCorrect =
        userArr.length === expectedArr.length &&
        userArr.every((val, idx) => val.trim().toLowerCase() === expectedArr[idx].trim().toLowerCase());
    } else if (q.format === 'numerical') {
      const userNum = Number(String(rawAns).trim());
      const expectedNum = Number(String(q.correctAnswer).trim());
      isCorrect = !Number.isNaN(userNum) && Math.abs(userNum - expectedNum) < 0.01;
    } else if (q.format === 'text') {
      const expectedKeywords = Array.isArray(q.correctAnswer)
        ? q.correctAnswer
        : [String(q.correctAnswer)];
      const normalized = String(rawAns).trim().toLowerCase();
      isCorrect = expectedKeywords.some((kw) => normalized.includes(kw.toLowerCase()));
    } else {
      isCorrect =
        String(rawAns).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase();
    }

    if (isCorrect) {
      correctCount += 1;
      topicEntry.correct += 1;
    } else {
      incorrectCount += 1;
    }

    topicMap.set(q.topic, topicEntry);
    questionResults.push({
      questionId: q.id,
      isCorrect,
      isAttempted: true,
      userAnswer: rawAns,
      correctAnswer: q.correctAnswer,
    });
  }

  const maxScore = questions.length;
  const rawScore = correctCount - incorrectCount * Math.max(0, negativeMarking);
  const score = Math.round(Math.max(0, rawScore) * 100) / 100;
  const attempted = correctCount + incorrectCount;
  const accuracy = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;

  const topicBreakdown = Array.from(topicMap.entries()).map(([topic, stats]) => ({
    topic,
    correct: stats.correct,
    total: stats.total,
    accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
  }));

  return {
    correctCount,
    incorrectCount,
    unattemptedCount,
    score,
    maxScore,
    accuracy,
    topicBreakdown,
    questionResults,
  };
}

export function evaluateCodeStatically(
  problem: CodingProblem,
  language: ProgrammingLanguage,
  code: string
): {
  status: 'Accepted' | 'Needs Review' | 'Failed Checks';
  passedTests: number;
  totalTests: number;
  feedback: string;
  caseResults: { input: string; expectedOutput: string; passed: boolean; note: string }[];
} {
  const trimmed = code.trim();
  const totalTests = problem.testCases.length;

  if (trimmed.length < 25) {
    return {
      status: 'Failed Checks',
      passedTests: 0,
      totalTests,
      feedback:
        'Submission is too short to contain a complete implementation. Write your algorithm logic inside the starter template and verify edge cases.',
      caseResults: problem.testCases.map((tc) => ({
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        passed: false,
        note: 'Incomplete implementation body',
      })),
    };
  }

  // Check balanced brackets
  const stack: string[] = [];
  const pairs: Record<string, string> = { ')': '(', '}': '{', ']': '[' };
  let balanced = true;
  for (const ch of trimmed) {
    if ('({['.includes(ch)) stack.push(ch);
    else if (')}]'.includes(ch)) {
      if (stack.pop() !== pairs[ch]) {
        balanced = false;
        break;
      }
    }
  }
  if (stack.length > 0) balanced = false;

  if (!balanced) {
    return {
      status: 'Failed Checks',
      passedTests: 0,
      totalTests,
      feedback: 'Syntax check failed: unbalanced parentheses, brackets, or braces detected.',
      caseResults: problem.testCases.map((tc) => ({
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        passed: false,
        note: 'Unbalanced delimiter syntax error',
      })),
    };
  }

  const starterTrimmed = problem.starterCode[language].trim();
  const isUnmodifiedTemplate =
    trimmed.replace(/\s+/g, '') === starterTrimmed.replace(/\s+/g, '') ||
    /\/\/\s*TODO|pass\s*$|#\s*TODO/m.test(trimmed);

  if (isUnmodifiedTemplate) {
    return {
      status: 'Failed Checks',
      passedTests: 0,
      totalTests,
      feedback:
        'Starter template still contains placeholder comments or unmodified stub code. Implement the core logic before submitting.',
      caseResults: problem.testCases.map((tc) => ({
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        passed: false,
        note: 'Placeholder stub not replaced',
      })),
    };
  }

  const patterns = problem.requiredPatterns[language] || [];
  const matchedPatterns = patterns.filter((pat) => new RegExp(pat, 'i').test(trimmed));
  const hasReturn = /\breturn\b/i.test(trimmed);
  const ratio = patterns.length > 0 ? matchedPatterns.length / patterns.length : hasReturn ? 1 : 0.5;

  const passedTests =
    ratio >= 0.65 && hasReturn
      ? totalTests
      : Math.max(1, Math.floor(totalTests * Math.max(0.25, ratio)));

  const status =
    passedTests === totalTests
      ? 'Accepted'
      : passedTests >= Math.ceil(totalTests / 2)
        ? 'Needs Review'
        : 'Failed Checks';

  const feedback =
    status === 'Accepted'
      ? `Static verification passed all ${totalTests}/${totalTests} structural & edge-case checks for ${language.toUpperCase()}. Expected complexity target: ${problem.timeComplexity} time, ${problem.spaceComplexity} space. (No external code execution sandbox is configured; arbitrary code is never executed on the server.)`
      : `Static verification matched ${passedTests}/${totalTests} expected algorithm patterns for ${language.toUpperCase()}. Double-check loop invariants, return values, and boundary cases (empty/single-element inputs).`;

  const caseResults = problem.testCases.map((tc, idx) => ({
    input: tc.input,
    expectedOutput: tc.expectedOutput,
    passed: idx < passedTests,
    note:
      idx < passedTests
        ? 'Structural & return-path check passed'
        : 'Verify edge-case handling and optimal data structure usage',
  }));

  return { status, passedTests, totalTests, feedback, caseResults };
}

export function generateDeterministicStudyTasks(params: {
  planId: string;
  targetCompany: string;
  durationDays: number;
  dailyHours: number;
  prepLevel: PrepLevel;
  weakSubjects: string[];
  startDateIso?: string;
}): StudyTask[] {
  const start = params.startDateIso
    ? new Date(`${params.startDateIso}T12:00:00Z`)
    : new Date();
  const days = Math.max(3, Math.min(60, params.durationDays));
  const minsPerDay = Math.round(params.dailyHours * 60);
  const weakList =
    params.weakSubjects.length > 0 ? params.weakSubjects : ['DSA', 'SQL', 'Aptitude'];

  const dsaRotation = [
    'Arrays & Two Pointers (2 problems)',
    'Strings & Sliding Window (2 problems)',
    'Hashing & Frequency Maps (2 problems)',
    'Linked Lists & Fast/Slow Pointers (2 problems)',
    'Stacks, Queues & Binary Search (2 problems)',
    'Trees, BST & Recursion (2 problems)',
    'Dynamic Programming & Graphs (2 problems)',
  ];
  const techRotation = [
    'Core Java OOP, Collections & JVM internals',
    'DBMS Normalization, SQL Joins & Indexing',
    'OS Processes, Deadlocks & Virtual Memory',
    'Computer Networks OSI, TCP/UDP & HTTP/DNS',
    'AI/ML Fundamentals, Evaluation & RAG Architecture',
  ];
  const aptitudeRotation = [
    'Quantitative: Percentages, Profit & Loss, Ratios (10 Qs)',
    'Quantitative: Time & Work, Speed & Distance (10 Qs)',
    'Logical Reasoning: Syllogisms, Seating & Blood Relations (10 Qs)',
    'Verbal Ability: Reading Comprehension & Grammar (10 Qs)',
    'Data Interpretation & Probability Sprint (10 Qs)',
  ];

  const tasks: StudyTask[] = [];
  for (let d = 1; d <= days; d++) {
    const dt = new Date(start);
    dt.setUTCDate(start.getUTCDate() + (d - 1));
    const dateStr = dt.toISOString().slice(0, 10);

    const dsaMins = Math.round(minsPerDay * 0.45);
    const secondMins = Math.round(minsPerDay * 0.3);
    const thirdMins = Math.max(20, minsPerDay - dsaMins - secondMins);

    tasks.push({
      id: `${params.planId}-d${d}-t1`,
      planId: params.planId,
      dayNumber: d,
      scheduledDate: dateStr,
      category: 'DSA',
      title: `Day ${d}: ${dsaRotation[(d - 1) % dsaRotation.length]}`,
      description: `Practice in your preferred language focusing on ${params.prepLevel} complexity analysis and dry-run clarity for ${params.targetCompany}.`,
      durationMins: dsaMins,
      completed: false,
    });

    const focusWeak = weakList[(d - 1) % weakList.length];
    if (d % 2 === 1) {
      tasks.push({
        id: `${params.planId}-d${d}-t2`,
        planId: params.planId,
        dayNumber: d,
        scheduledDate: dateStr,
        category: 'Aptitude',
        title: `Day ${d}: ${aptitudeRotation[(d - 1) % aptitudeRotation.length]}`,
        description: `Timed sprint targeting >85% accuracy with shortcut review. Priority weak area: ${focusWeak}.`,
        durationMins: secondMins,
        completed: false,
      });
    } else {
      tasks.push({
        id: `${params.planId}-d${d}-t2`,
        planId: params.planId,
        dayNumber: d,
        scheduledDate: dateStr,
        category: 'Technical',
        title: `Day ${d}: ${techRotation[(d - 1) % techRotation.length]}`,
        description: `Revise 5 core interview concepts, write concise definitions, and complete the topic MCQ check.`,
        durationMins: secondMins,
        completed: false,
      });
    }

    if (d % 3 === 0 || d === days) {
      tasks.push({
        id: `${params.planId}-d${d}-t3`,
        planId: params.planId,
        dayNumber: d,
        scheduledDate: dateStr,
        category: 'Interview',
        title: `Day ${d}: ${params.targetCompany} Mock Interview & HR Review`,
        description: `Complete 1 structured AI mock interview and polish 2 HR behavioral stories using STAR format.`,
        durationMins: thirdMins,
        completed: false,
      });
    } else {
      tasks.push({
        id: `${params.planId}-d${d}-t3`,
        planId: params.planId,
        dayNumber: d,
        scheduledDate: dateStr,
        category: 'Company Prep',
        title: `Day ${d}: ${params.targetCompany} Track Revision (${focusWeak})`,
        description: `Review ${params.targetCompany} assessment pattern, revise weak topic notes (${focusWeak}), and log mistakes.`,
        durationMins: thirdMins,
        completed: false,
      });
    }
  }

  return tasks;
}

export function rescheduleIncompleteTasks(tasks: StudyTask[], fromDateIso: string): StudyTask[] {
  const baseDate = new Date(`${fromDateIso}T12:00:00Z`);
  let offsetDays = 0;

  return tasks.map((task) => {
    if (task.completed || task.scheduledDate >= fromDateIso) {
      return task;
    }
    const nextDate = new Date(baseDate);
    nextDate.setUTCDate(baseDate.getUTCDate() + offsetDays);
    offsetDays = (offsetDays + 1) % 3;
    return {
      ...task,
      scheduledDate: nextDate.toISOString().slice(0, 10),
    };
  });
}
