import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateReadinessScore,
  calculateStreak,
  evaluateCodeStatically,
  generateDeterministicStudyTasks,
  gradeTestSubmission,
  rescheduleIncompleteTasks,
} from './scoring';
import type { CodingProblem, McqQuestion } from '../types/index';

test('calculateStreak counts consecutive active days up to reference date', () => {
  const streak = calculateStreak(
    [
      { date: '2026-12-03', codingSolved: 1, aptitudeSolved: 0, techConceptsRevised: 0, interviewsCompleted: 0, studyMinutes: 30 },
      { date: '2026-12-02', codingSolved: 0, aptitudeSolved: 5, techConceptsRevised: 0, interviewsCompleted: 0, studyMinutes: 20 },
      { date: '2026-12-01', codingSolved: 2, aptitudeSolved: 0, techConceptsRevised: 1, interviewsCompleted: 0, studyMinutes: 45 },
      { date: '2026-11-29', codingSolved: 1, aptitudeSolved: 0, techConceptsRevised: 0, interviewsCompleted: 0, studyMinutes: 15 },
    ],
    '2026-12-03'
  );
  assert.equal(streak, 3);
});

test('calculateReadinessScore computes transparent weighted score and bounds 0-100', () => {
  const result = calculateReadinessScore(
    {
      solvedProblemIds: ['p1', 'p2', 'p3', 'p4', 'p5'],
      totalAvailableProblems: 16,
      codingSubmissions: [
        { id: 's1', userId: 'u1', problemId: 'p1', language: 'java', code: '...', status: 'Accepted', passedTests: 3, totalTests: 3, executionMode: 'static-analysis', feedback: 'ok', runtimeMs: 12, createdAt: '2026-12-01T00:00:00Z' },
        { id: 's2', userId: 'u1', problemId: 'p2', language: 'java', code: '...', status: 'Failed Checks', passedTests: 1, totalTests: 3, executionMode: 'static-analysis', feedback: 'no', runtimeMs: 12, createdAt: '2026-12-01T00:00:00Z' },
      ],
      completedTechTopicIds: ['java-1', 'dbms-1'],
      totalTechTopics: 10,
      completedAiMlTopicIds: ['aiml-1'],
      totalAiMlTopics: 6,
      testAttempts: [
        {
          id: 't1',
          userId: 'u1',
          testType: 'Aptitude Assessment',
          title: 'Quant Sprint',
          totalQuestions: 10,
          correctCount: 8,
          incorrectCount: 2,
          unattemptedCount: 0,
          negativeMarking: 0.25,
          score: 7.5,
          maxScore: 10,
          accuracy: 80,
          timeTakenSec: 300,
          topicBreakdown: [],
          createdAt: '2026-12-02T00:00:00Z',
        },
      ],
      mockInterviews: [
        {
          id: 'm1',
          userId: 'u1',
          interviewType: 'Java Interview',
          difficulty: 'Medium',
          totalQuestions: 3,
          currentQuestionIndex: 3,
          status: 'completed',
          aiMode: 'demo',
          messages: [],
          startedAt: '2026-12-02T00:00:00Z',
          completedAt: '2026-12-02T00:10:00Z',
          durationSec: 600,
          report: {
            overallScore: 80,
            skillScores: {
              technicalCorrectness: 82,
              conceptClarity: 80,
              communication: 78,
              problemSolving: 80,
              answerStructure: 79,
              relevance: 81,
            },
            strongAreas: [],
            weakAreas: [],
            suggestedImprovements: [],
            recommendedTopics: [],
            modalityNote: 'Text evaluation only',
          },
        },
      ],
      dailyActivities: [
        { date: '2026-12-03', codingSolved: 2, aptitudeSolved: 5, techConceptsRevised: 2, interviewsCompleted: 1, studyMinutes: 60 },
      ],
      studyTasks: [
        { id: 'st1', planId: 'pl1', dayNumber: 1, scheduledDate: '2026-12-03', category: 'DSA', title: 'T1', description: '', durationMins: 30, completed: true },
        { id: 'st2', planId: 'pl1', dayNumber: 1, scheduledDate: '2026-12-03', category: 'Aptitude', title: 'T2', description: '', durationMins: 30, completed: false },
      ],
      hrEvaluationsCount: 1,
    },
    '2026-12-03'
  );

  assert.ok(result.overallScore > 0 && result.overallScore <= 100);
  assert.equal(result.codingAccuracy, 50);
  assert.equal(result.mcqAccuracy, 80);
  assert.equal(result.studyPlanCompletion, 50);
  assert.equal(result.components.length, 5);
  assert.equal(result.skillRadar.length, 7);
});

test('gradeTestSubmission applies negative marking and handles multi-select & numerical formats', () => {
  const qs: McqQuestion[] = [
    {
      id: 'q1',
      module: 'aptitude',
      section: 'Quantitative Aptitude',
      topic: 'Percentages',
      difficulty: 'Easy',
      format: 'single-mcq',
      question: '20% of 150?',
      options: ['20', '30', '40', '50'],
      correctAnswer: '30',
      explanation: '0.2 * 150 = 30',
    },
    {
      id: 'q2',
      module: 'technical',
      section: 'DBMS & SQL',
      topic: 'ACID',
      difficulty: 'Medium',
      format: 'multi-select',
      question: 'Select ACID properties',
      options: ['Atomicity', 'Caching', 'Isolation', 'Sharding'],
      correctAnswer: ['Atomicity', 'Isolation'],
      explanation: 'A and I',
    },
    {
      id: 'q3',
      module: 'aptitude',
      section: 'Quantitative Aptitude',
      topic: 'Percentages',
      difficulty: 'Easy',
      format: 'numerical',
      question: 'What is 12 * 5?',
      correctAnswer: '60',
      explanation: '60',
    },
    {
      id: 'q4',
      module: 'aptitude',
      section: 'Logical Reasoning',
      topic: 'Series',
      difficulty: 'Easy',
      format: 'single-mcq',
      question: 'Next in 2,4,8?',
      options: ['12', '16'],
      correctAnswer: '16',
      explanation: 'Powers of 2',
    },
  ];

  const graded = gradeTestSubmission(
    qs,
    {
      q1: '30', // correct
      q2: ['Isolation', 'Atomicity'], // correct
      q3: '55', // incorrect
      // q4 unattempted
    },
    0.25
  );

  assert.equal(graded.correctCount, 2);
  assert.equal(graded.incorrectCount, 1);
  assert.equal(graded.unattemptedCount, 1);
  assert.equal(graded.score, 1.75);
  assert.equal(graded.accuracy, 67);
});

test('evaluateCodeStatically rejects unmodified stubs and accepts structured implementations', () => {
  const sampleProblem: CodingProblem = {
    id: 'two-sum',
    title: 'Pair Sum Target',
    slug: 'pair-sum-target',
    category: 'Arrays',
    difficulty: 'Easy',
    companyTags: ['TCS', 'Amazon'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement: 'Find two indices that sum to target.',
    examples: [{ input: 'nums=[2,7,11,15], target=9', output: '[0,1]' }],
    constraints: ['2 <= n <= 10^4'],
    hints: ['Use a hash map'],
    starterCode: {
      java: 'class Solution {\n  public int[] pairSum(int[] nums, int target) {\n    // TODO\n    return new int[]{};\n  }\n}',
      python: 'def pair_sum(nums, target):\n    # TODO\n    pass',
      cpp: 'vector<int> pairSum(vector<int>& nums, int target) { return {}; }',
      javascript: 'function pairSum(nums, target) {\n  // TODO\n  return [];\n}',
    },
    solutions: { java: '', python: '', cpp: '', javascript: '' },
    solutionExplanation: 'Use a hash map.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    testCases: [
      { input: '[2,7,11,15], 9', expectedOutput: '[0,1]' },
      { input: '[3,2,4], 6', expectedOutput: '[1,2]' },
    ],
    requiredPatterns: {
      java: ['HashMap|Map', 'for', 'return'],
      python: ['dict|\\{\\}', 'for', 'return'],
      cpp: ['unordered_map', 'for', 'return'],
      javascript: ['Map|\\{\\}', 'for', 'return'],
    },
  };

  const stubResult = evaluateCodeStatically(sampleProblem, 'java', sampleProblem.starterCode.java);
  assert.equal(stubResult.status, 'Failed Checks');

  const goodJava = `import java.util.*;
class Solution {
  public int[] pairSum(int[] nums, int target) {
    Map<Integer, Integer> map = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
      int comp = target - nums[i];
      if (map.containsKey(comp)) return new int[]{ map.get(comp), i };
      map.put(nums[i], i);
    }
    return new int[]{};
  }
}`;
  const passResult = evaluateCodeStatically(sampleProblem, 'java', goodJava);
  assert.equal(passResult.status, 'Accepted');
  assert.equal(passResult.passedTests, 2);
});

test('generateDeterministicStudyTasks and rescheduleIncompleteTasks work predictably', () => {
  const tasks = generateDeterministicStudyTasks({
    planId: 'plan-1',
    targetCompany: 'Infosys',
    durationDays: 7,
    dailyHours: 3,
    prepLevel: 'Intermediate',
    weakSubjects: ['SQL', 'Dynamic Programming'],
    startDateIso: '2026-12-01',
  });
  assert.equal(tasks.length, 21); // 3 tasks/day * 7 days
  tasks[0].completed = true;
  const rescheduled = rescheduleIncompleteTasks(tasks, '2026-12-03');
  assert.equal(rescheduled[0].scheduledDate, '2026-12-01'); // completed stays put
  assert.ok(rescheduled[1].scheduledDate >= '2026-12-03'); // overdue incomplete moved forward
});
