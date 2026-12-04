import { GoogleGenAI, Type } from '@google/genai';
import type { InterviewMessage, UserProfile } from '../src/types/index.ts';

const GEMINI_MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function isLiveAiConfigured(): boolean {
  return getGeminiClient() !== null;
}

export async function generateCoachReply(params: {
  history: { role: 'user' | 'assistant'; content: string }[];
  message: string;
  profile: UserProfile;
}): Promise<{ reply: string; aiMode: 'live' | 'demo' }> {
  const ai = getGeminiClient();
  const systemInstruction = `You are PrepAI Coach, a calm, rigorous campus placement mentor for engineering students.
Student profile: ${params.profile.fullName}, ${params.profile.degree} (${params.profile.branch}), Preferred Language: ${params.profile.preferredLanguage.toUpperCase()}, Target Companies: ${params.profile.targetCompanies.join(', ') || 'Campus Placements'}, Prep Level: ${params.profile.prepLevel}.
Always structure answers clearly with:
- Simple beginner-friendly explanation
- Clean code example (defaulting to ${params.profile.preferredLanguage.toUpperCase()} when relevant)
- Quick dry run & Time/Space Complexity when explaining algorithms
- 2 common interview follow-up questions at the end.
Do not wrap math or Big-O notation in LaTeX $...$ delimiters; write plain Markdown inline code like \`O(n)\` instead.
Never invent confidential company cutoffs or claim proprietary leaked question papers.`;

  if (ai) {
    try {
      const conversationText = params.history
        .slice(-8)
        .map((m) => `${m.role === 'user' ? 'Student' : 'PrepAI Coach'}: ${m.content}`)
        .join('\n\n');
      const prompt = conversationText
        ? `${conversationText}\n\nStudent: ${params.message}\n\nPrepAI Coach:`
        : params.message;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: { systemInstruction },
      });

      if (response.text?.trim()) {
        return { reply: response.text.trim(), aiMode: 'live' };
      }
    } catch (err) {
      console.error('Gemini coach call failed, using deterministic demo mentor:', err);
    }
  }

  return {
    reply: buildDeterministicCoachReply(params.message, params.profile),
    aiMode: 'demo',
  };
}

function buildDeterministicCoachReply(message: string, profile: UserProfile): string {
  const lower = message.toLowerCase();

  if (lower.includes('oop') || lower.includes('java')) {
    return `### OOP in Java — Placement Mentor Guide *(Demo Mode)*

**1. The Four Core Pillars**
- **Encapsulation**: Hide mutable fields as \`private\` and expose validated getters/setters.
- **Abstraction**: Define clear contracts with \`interface\` / \`abstract class\`.
- **Inheritance**: Reuse common logic via \`extends\`.
- **Polymorphism**: Compile-time overloading vs runtime overriding (dynamic method dispatch).

**2. Clean Java Example**
\`\`\`java
interface DiscountPolicy {
    double apply(double price);
}

class StudentDiscount implements DiscountPolicy {
    @Override
    public double apply(double price) {
        return price * 0.85; // 15% student discount
    }
}
\`\`\`

**3. Dry Run & Complexity**
Calling \`policy.apply(1000)\` resolves dynamically to \`StudentDiscount.apply\` in **O(1)** time and **O(1)** space.

**4. Common Interview Follow-Ups**
1. Why does Java support multiple inheritance via interfaces but not classes?
2. What happens if you override \`equals()\` without overriding \`hashCode()\`?`;
  }

  if (lower.includes('sql') || lower.includes('dbms')) {
    return `### SQL & DBMS Placement Drill *(Demo Mode)*

**Key Concept — Finding the 2nd Highest Salary Safely**
Using \`DENSE_RANK()\` handles duplicate top salaries cleanly without returning NULL unexpectedly:

\`\`\`sql
WITH ranked AS (
  SELECT emp_name, salary,
         DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT emp_name, salary
FROM ranked
WHERE rnk = 2;
\`\`\`

**Quick Self-Check Questions**
1. Why does \`WHERE\` run before \`GROUP BY\` while \`HAVING\` runs after?
2. When can adding a B-Tree index actually slow down a write-heavy table?
3. Explain the difference between 3NF and BCNF with a 1-sentence example.

Reply with your answers and I will grade each one!`;
  }

  if (lower.includes('capgemini') || lower.includes('mcq')) {
    return `### Sample Technical Placement Practice MCQs *(Demo Mode — Practice Set)*

1. **What is the worst-case time complexity of searching a balanced Binary Search Tree?**
   - A) O(1)  B) **O(log n)**  C) O(n)  D) O(n log n)
2. **Which layer of the OSI model handles logical IP addressing and packet routing?**
   - A) Data Link  B) **Network**  C) Transport  D) Session
3. **In Java, which collection maintains insertion order and rejects duplicates?**
   - A) HashSet  B) TreeSet  C) **LinkedHashSet**  D) ArrayList
4. **Which SQL clause eliminates duplicate rows from a SELECT result?**
   - A) UNIQUE  B) **DISTINCT**  C) GROUP  D) ONLY
5. **Which Coffman condition is broken when threads acquire locks in a fixed global order?**
   - A) Mutual Exclusion  B) **Circular Wait**  C) Hold and Wait  D) No Preemption

*Tip:* Head to **Mock Tests** or **Company Prep → Capgemini** for timed full-length practice sprints.`;
  }

  if (lower.includes('study plan') || lower.includes('7-day') || lower.includes('roadmap')) {
    const company = profile.targetCompanies[0] || 'Campus Placements';
    return `### 7-Day Placement Sprint Plan for ${company} *(Demo Mode)*

- **Day 1 — Arrays & Percentages**: 2 Easy/Medium Array problems + 10 Quant percentage drills.
- **Day 2 — Strings & Core Java**: 2 String/Sliding Window problems + OOP & Collections revision.
- **Day 3 — Hashing & SQL**: 2 HashMap problems + SQL Joins, \`GROUP BY\`, \`HAVING\`, and Indexing.
- **Day 4 — Stacks, Queues & OS**: 2 Stack/Queue problems + Processes, Deadlocks & Paging.
- **Day 5 — Binary Search & Computer Networks**: 2 Binary Search problems + TCP/UDP, HTTP/HTTPS, DNS.
- **Day 6 — Trees/Graphs & Full Mock**: 2 Tree/Graph BFS/DFS problems + 1 timed Full Placement Mock Test.
- **Day 7 — Mock Interview & HR STAR Polish**: 1 Technical Mock Interview + 3 HR behavioral answers.

*Tip:* Use the **Study Planner** tab to save this as an interactive checklist with streak tracking.`;
  }

  return `### PrepAI Mentor Guidance *(Demo Mode)*

Great question regarding **"${message.slice(0, 120)}"**. Here is a structured approach tailored for your **${profile.preferredLanguage.toUpperCase()}** track (${profile.prepLevel} level):

**1. Core Principle**
Break the topic into: (a) clean definition in 2 sentences, (b) concrete time/space complexity or system tradeoff, and (c) one working example from a project or standard algorithm.

**2. Example Pattern (${profile.preferredLanguage.toUpperCase()})**
\`\`\`${profile.preferredLanguage === 'cpp' ? 'cpp' : profile.preferredLanguage}
// Always clarify constraints, edge cases (empty/null/single element),
// write the brute-force complexity first, then optimize cleanly.
\`\`\`

**3. Next Steps**
- Practice 2 targeted problems in **DSA Practice** or **Technical Prep**.
- Test yourself under a countdown timer in **Mock Tests** or **AI Mock Interviews**.

**Common Interview Follow-Ups**
1. What edge cases could break your initial approach?
2. How would your solution change if input size grew 100×?`;
}

const DEMO_INTERVIEW_BANKS: Record<string, string[]> = {
  'HR Interview': [
    'Tell me about yourself and highlight one engineering project you are proudest of.',
    'Describe a time a project deadline was at risk or a teammate disagreed with your approach. How did you handle it?',
    'Why do you want to join this organization, and what do you hope to learn in your first 12 months?',
    'Tell me about a mistake or bug you introduced and what process change you adopted afterward.',
    'What are your core strengths, and one skill you are actively strengthening right now?',
  ],
  'Technical Interview': [
    'Explain how virtual memory and paging allow processes to use more memory than physically available RAM.',
    'Walk through what happens behind the scenes when a browser loads an HTTPS API endpoint, from DNS to response.',
    'What is database normalization (1NF to 3NF), and when might an engineer intentionally denormalize a table?',
    'Explain the difference between threads and processes, and how you would prevent a deadlock between two locks.',
    'Compare REST API idempotency for GET, POST, PUT, and DELETE with practical backend examples.',
  ],
  'Java Interview': [
    'Explain how HashMap works internally in Java 8+, including hash collisions, resizing, and treeification.',
    'What is the difference between an interface and an abstract class, and when would you choose each?',
    'Explain JVM memory areas (Heap, Stack, Metaspace) and how Garbage Collection reclaims unreachable objects.',
    'Compare synchronized blocks, volatile variables, and ConcurrentHashMap for thread-safe shared state.',
    'Why are Java Strings immutable, and how do StringBuilder and StringBuffer differ?',
  ],
  'DSA Interview': [
    'How would you find two numbers in an unsorted array that sum to a target in O(n) time, and what if the array is already sorted?',
    'Explain Kadane’s Algorithm for Maximum Subarray Sum. How does it behave when all elements are negative?',
    'How do you detect a cycle in a singly linked list in O(1) space, and prove why the two pointers meet?',
    'Compare Breadth-First Search (BFS) and Depth-First Search (DFS) on trees and graphs, including space complexity.',
    'When should you choose Dynamic Programming over a Greedy algorithm? Give a concrete example where Greedy fails.',
  ],
  'SQL Interview': [
    'Explain the execution order of SELECT, FROM, WHERE, GROUP BY, HAVING, and ORDER BY in SQL.',
    'Write or describe an SQL query to retrieve the top 2 highest-paid employees per department.',
    'How do B-Tree indexes speed up SELECT queries, and why can over-indexing hurt write performance?',
    'Explain the four ACID properties and compare Read Committed vs Serializable isolation levels.',
    'Compare INNER JOIN, LEFT JOIN, and correlated subqueries with respect to NULL handling and performance.',
  ],
  'AI/ML Interview': [
    'Explain the bias-variance tradeoff and how you diagnose overfitting vs underfitting from training/validation curves.',
    'Your classification dataset has 1% positive fraud cases. Why is accuracy misleading, and which metrics should you track instead?',
    'Explain how Retrieval-Augmented Generation (RAG) works end-to-end, including chunking, embeddings, and hybrid search.',
    'How does Scaled Dot-Product Self-Attention work in Transformers, and why divide by sqrt(d_k)?',
    'How would you evaluate and reduce hallucinations in a production LLM assistant?',
  ],
};

export async function generateInterviewQuestion(params: {
  interviewType: string;
  companyName?: string;
  difficulty: string;
  questionIndex: number;
  totalQuestions: number;
  priorMessages: InterviewMessage[];
}): Promise<{ question: string; aiMode: 'live' | 'demo' }> {
  const ai = getGeminiClient();
  const contextLabel = params.companyName
    ? `${params.companyName} ${params.interviewType}`
    : params.interviewType;

  if (ai) {
    try {
      const transcript = params.priorMessages
        .map((m) => `${m.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${m.content}`)
        .join('\n');
      const prompt = `Conduct question ${params.questionIndex + 1} of ${params.totalQuestions} for a ${params.difficulty}-level ${contextLabel}.
${transcript ? `Conversation so far:\n${transcript}\n\nAsk the next relevant question or follow-up (one clear question only, no preamble).` : 'Ask a realistic opening interview question (one clear question only, no preamble).'}`;

      const res = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction:
            'You are a fair, realistic technical/HR campus placement interviewer. Ask exactly one focused question per turn.',
        },
      });
      if (res.text?.trim()) {
        return { question: res.text.trim(), aiMode: 'live' };
      }
    } catch (err) {
      console.error('Gemini interview question failed, using demo question bank:', err);
    }
  }

  const bank = DEMO_INTERVIEW_BANKS[params.interviewType] || DEMO_INTERVIEW_BANKS['Technical Interview'];
  const baseQ = bank[params.questionIndex % bank.length];
  const prefix = params.companyName ? `[${params.companyName} Style · ${params.difficulty}] ` : '';
  return { question: `${prefix}${baseQ}`, aiMode: 'demo' };
}

export async function evaluateInterviewResponse(params: {
  interviewType: string;
  difficulty: string;
  question: string;
  answer: string;
}): Promise<{
  technicalCorrectness: number;
  conceptClarity: number;
  communication: number;
  structureScore: number;
  relevance: number;
  feedback: string;
  idealAnswer: string;
  aiMode: 'live' | 'demo';
}> {
  const ai = getGeminiClient();

  if (ai) {
    try {
      const res = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Interview type: ${params.interviewType} (${params.difficulty})
Question: ${params.question}
Candidate written answer: ${params.answer}

Evaluate strictly on written text signals (never claim vocal confidence or body language). Return JSON with integer scores 0-100.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              technicalCorrectness: { type: Type.INTEGER },
              conceptClarity: { type: Type.INTEGER },
              communication: { type: Type.INTEGER },
              structureScore: { type: Type.INTEGER },
              relevance: { type: Type.INTEGER },
              feedback: { type: Type.STRING },
              idealAnswer: { type: Type.STRING },
            },
            required: [
              'technicalCorrectness',
              'conceptClarity',
              'communication',
              'structureScore',
              'relevance',
              'feedback',
              'idealAnswer',
            ],
          },
        },
      });
      const parsed = JSON.parse((res.text ?? '{}').trim());
      if (typeof parsed.technicalCorrectness === 'number') {
        return { ...parsed, aiMode: 'live' };
      }
    } catch (err) {
      console.error('Gemini interview evaluation failed, using deterministic rubric:', err);
    }
  }

  // Deterministic text-signal evaluation
  const words = params.answer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const sentences = params.answer.split(/[.!?]+/).filter((s) => s.trim().length > 4).length;
  const hasExample = /example|for instance|such as|e\.g\.|o\(|time complexity|because|therefore/i.test(
    params.answer
  );
  const hasStructure = sentences >= 2 || /first|second|finally|step|1\.|2\./i.test(params.answer);

  const base = wordCount < 10 ? 45 : wordCount < 25 ? 64 : wordCount < 60 ? 78 : 85;
  const technicalCorrectness = Math.min(95, base + (hasExample ? 8 : 0));
  const conceptClarity = Math.min(94, base + (hasStructure ? 6 : -4));
  const communication = Math.min(94, base + (sentences >= 2 ? 7 : -5));
  const structureScore = Math.min(95, hasStructure ? base + 8 : base - 6);
  const relevance = Math.min(95, wordCount >= 12 ? base + 5 : 50);

  return {
    technicalCorrectness,
    conceptClarity,
    communication,
    structureScore,
    relevance,
    feedback:
      wordCount < 15
        ? 'Your written response is quite brief. Expand with a clear definition, concrete example, and complexity/tradeoff explanation.'
        : `Solid ${wordCount}-word written response. ${hasExample ? 'Good use of concrete reasoning or examples.' : 'Add a brief concrete example or complexity bound to strengthen technical depth.'} ${hasStructure ? 'Well-organized multi-point flow.' : 'Break your explanation into 2–3 structured steps for stronger clarity.'}`,
    idealAnswer:
      'A high-scoring answer leads with a direct 1-sentence core definition, walks through the internal mechanism or algorithm step-by-step, states time/space or architectural tradeoffs, and closes with a brief real-world or edge-case example.',
    aiMode: 'demo',
  };
}

export async function evaluateHrAnswer(params: {
  category: string;
  question: string;
  userAnswer: string;
}): Promise<{
  score: number;
  strengths: string[];
  improvements: string[];
  polishedAnswer: string;
  followUpQuestion: string;
  aiMode: 'live' | 'demo';
}> {
  const ai = getGeminiClient();

  if (ai) {
    try {
      const res = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `HR Category: ${params.category}
Question: ${params.question}
Candidate Answer: ${params.userAnswer}
Evaluate constructively for campus placement HR interviews.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
              polishedAnswer: { type: Type.STRING },
              followUpQuestion: { type: Type.STRING },
            },
            required: ['score', 'strengths', 'improvements', 'polishedAnswer', 'followUpQuestion'],
          },
        },
      });
      const parsed = JSON.parse((res.text ?? '{}').trim());
      if (typeof parsed.score === 'number') {
        return { ...parsed, aiMode: 'live' };
      }
    } catch (err) {
      console.error('Gemini HR evaluation failed, using deterministic mentor:', err);
    }
  }

  const words = params.userAnswer.trim().split(/\s+/).filter(Boolean).length;
  const hasMetrics = /\d+%|\d+\s*(users|students|hours|days|projects|team)/i.test(params.userAnswer);
  const hasAction = /built|led|designed|resolved|improved|implemented|collaborated|learned/i.test(
    params.userAnswer
  );
  const score = Math.min(95, Math.max(48, (words >= 30 ? 74 : 58) + (hasMetrics ? 10 : 0) + (hasAction ? 8 : 0)));

  return {
    score,
    strengths: [
      words >= 25 ? 'Clear and substantive response length suitable for a 60-second HR answer.' : 'Concise direct answer.',
      hasAction ? 'Uses strong ownership action verbs.' : 'Maintains a professional tone.',
    ],
    improvements: [
      hasMetrics
        ? 'Ensure you explicitly tie the result back to how you will contribute on Day 1.'
        : 'Add at least one quantified outcome (e.g., team size, latency reduced, or users impacted).',
      'Frame your story clearly using Situation → Task → Action → Result (STAR).',
    ],
    polishedAnswer: `In my recent academic and project work, ${params.userAnswer.trim().replace(/^[A-Z]/, (c) => c.toLowerCase())} To make the impact concrete, I focused on clear communication with teammates, measurable delivery milestones, and applying lessons learned directly to my next engineering challenge.`,
    followUpQuestion: `If you faced a similar situation in your first 90 days on a production engineering team, what would you do differently?`,
    aiMode: 'demo',
  };
}

export async function generateAiMlRevisionNotes(topicTitle: string): Promise<{
  notes: string;
  aiMode: 'live' | 'demo';
}> {
  const ai = getGeminiClient();
  if (ai) {
    try {
      const res = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Generate concise, high-signal campus placement revision notes for the AI/ML topic: "${topicTitle}". Include: 1) Core Intuition, 2) Key Formula or Architecture, 3) Practical Pitfalls & Tradeoffs, 4) Two Rapid-Fire Interview Q&As.`,
      });
      if (res.text?.trim()) {
        return { notes: res.text.trim(), aiMode: 'live' };
      }
    } catch (err) {
      console.error('Gemini revision notes failed, using demo notes:', err);
    }
  }

  return {
    notes: `### Rapid Revision Sheet: ${topicTitle} *(Demo Mode)*

**1. Core Intuition**
Understand what problem **${topicTitle}** solves, what inputs/outputs it expects, and why simpler baselines fall short.

**2. Key Interview Talking Points**
- **Data & Preprocessing**: Address leakage, class imbalance, scaling, and train/validation/test splits.
- **Optimization & Regularization**: Explain loss function choice, generalization controls, and latency/memory tradeoffs.
- **Evaluation**: Tie offline metrics (F1, PR-AUC, RMSE, Recall@K, Faithfulness) to real product outcomes.

**3. Rapid-Fire Interview Checks**
- *Q: When would you avoid using ${topicTitle} in production?*  
  *A:* When interpretability, strict sub-10ms CPU latency, or tiny labeled dataset size favors a simpler linear/tree or rule-based baseline.
- *Q: How do you monitor ${topicTitle} after deployment?*  
  *A:* Track input feature drift, prediction distribution shifts, latency P95, and periodic human-audited ground truth.`,
    aiMode: 'demo',
  };
}

export async function evaluateCodeWithAi(params: {
  problemTitle: string;
  statement: string;
  language: string;
  code: string;
  testCases: { input: string; expectedOutput: string }[];
  customInput?: string;
}): Promise<{
  status: 'Accepted' | 'Needs Review' | 'Failed Checks';
  passedTests: number;
  totalTests: number;
  feedback: string;
  caseResults: {
    input: string;
    expectedOutput: string;
    actualOutput: string;
    passed: boolean;
    note: string;
  }[];
  aiMode: 'live' | 'demo';
} | null> {
  const ai = getGeminiClient();
  if (!ai) return null;

  const allCases = [...params.testCases];
  if (params.customInput?.trim()) {
    allCases.push({ input: params.customInput.trim(), expectedOutput: '(Custom Input)' });
  }

  try {
    const res = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `You are a strict coding judge evaluating a student's ${params.language.toUpperCase()} submission.
Problem: ${params.problemTitle}
Statement: ${params.statement}

Test Cases:
${allCases.map((tc, i) => `Case ${i + 1}: Input: ${tc.input} | Expected: ${tc.expectedOutput}`).join('\n')}

Student Code (${params.language}):
\`\`\`${params.language}
${params.code}
\`\`\`

Carefully dry-run the student's exact code on every test case above.
- If the code is still an unmodified TODO/stub, returns a hardcoded empty value, or has a syntax/logic error, mark the affected cases as passed: false and explain the exact bug.
- Only mark status "Accepted" if the algorithm is genuinely correct and passes ALL non-custom test cases.
- Include concise complexity analysis and actionable feedback.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING, description: 'Accepted, Needs Review, or Failed Checks' },
            feedback: { type: Type.STRING },
            caseResults: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  input: { type: Type.STRING },
                  expectedOutput: { type: Type.STRING },
                  actualOutput: { type: Type.STRING },
                  passed: { type: Type.BOOLEAN },
                  note: { type: Type.STRING },
                },
                required: ['input', 'expectedOutput', 'actualOutput', 'passed', 'note'],
              },
            },
          },
          required: ['status', 'feedback', 'caseResults'],
        },
      },
    });

    const parsed = JSON.parse((res.text ?? '{}').trim());
    if (Array.isArray(parsed.caseResults) && parsed.caseResults.length > 0) {
      const normalizedCases = allCases.map((tc, i) => {
        const cr = parsed.caseResults[i];
        return {
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput: typeof cr?.actualOutput === 'string' ? cr.actualOutput : '—',
          passed: Boolean(cr?.passed),
          note: typeof cr?.note === 'string' ? cr.note : '',
        };
      });
      const standardCases = normalizedCases.slice(0, params.testCases.length);
      const passedTests = standardCases.filter((c) => c.passed).length;
      const totalTests = standardCases.length;
      const status: 'Accepted' | 'Needs Review' | 'Failed Checks' =
        passedTests === totalTests
          ? 'Accepted'
          : passedTests > 0
            ? 'Needs Review'
            : 'Failed Checks';
      return {
        status,
        passedTests,
        totalTests,
        feedback: String(parsed.feedback || 'Evaluated by PrepAI Judge.'),
        caseResults: normalizedCases,
        aiMode: 'live',
      };
    }
  } catch (err) {
    console.error('Gemini code evaluation failed:', err);
  }
  return null;
}

export async function reviewCodeWithAi(params: {
  problemTitle: string;
  statement: string;
  language: string;
  code: string;
}): Promise<{ review: string; aiMode: 'live' | 'demo' }> {
  const ai = getGeminiClient();
  if (ai) {
    try {
      const res = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Review this student's ${params.language.toUpperCase()} code for "${params.problemTitle}".
Problem: ${params.statement}

Code:
\`\`\`${params.language}
${params.code}
\`\`\`

Provide a concise, constructive code review in Markdown covering:
1. **Correctness & Edge Cases** (point out any bugs or missing boundary checks)
2. **Time & Space Complexity**
3. **Optimization & Clean Code Tips** (1-2 concrete improvements without spoiling the full answer if they haven't started).
Do not wrap math or Big-O notation in LaTeX $...$ delimiters; use plain Markdown inline code like \`O(n)\` instead.`,
      });
      if (res.text?.trim()) {
        return { review: res.text.trim(), aiMode: 'live' };
      }
    } catch (err) {
      console.error('Gemini code review failed:', err);
    }
  }

  return {
    review: `### Code Review Checklist for ${params.problemTitle} *(Demo Mode)*
- **Boundary Checks**: Verify empty input, single-element input, negative values, and duplicate elements.
- **Complexity**: Aim for optimal single-pass or O(n log n) structures instead of nested loops.
- **Readability**: Use descriptive variable names and clean early returns.`,
    aiMode: 'demo',
  };
}

export async function generateAiStudyPlan(params: {
  planId: string;
  targetCompany: string;
  durationDays: number;
  dailyHours: number;
  prepLevel: string;
  weakSubjects: string[];
}): Promise<
  | {
      tasks: {
        id: string;
        planId: string;
        dayNumber: number;
        scheduledDate: string;
        category: 'DSA' | 'Aptitude' | 'Technical' | 'AI/ML' | 'Interview' | 'Company Prep';
        title: string;
        description: string;
        durationMins: number;
        completed: boolean;
      }[];
      aiMode: 'live';
    }
  | null
> {
  const ai = getGeminiClient();
  if (!ai) return null;

  // Cap live AI per-day generation cleanly to <= 15 days so responses stay fast and structured;
  // for longer plans (>15 days) generate the first 10 unique days and repeat/adapt cleanly.
  const genDays = Math.min(params.durationDays, 15);
  const start = new Date();

  try {
    const res = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Create a practical ${genDays}-day campus placement study plan targeting ${params.targetCompany}.
Student level: ${params.prepLevel}. Daily budget: ${params.dailyHours} hours/day.
Weak subjects to prioritize: ${params.weakSubjects.join(', ') || 'DSA, SQL, Aptitude'}.

Generate 2 to 3 concrete tasks per day across categories strictly from: ["DSA", "Aptitude", "Technical", "AI/ML", "Interview", "Company Prep"].
Each task should have a specific actionable title, brief description, dayNumber (1 to ${genDays}), and durationMins (25 to 90).`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayNumber: { type: Type.INTEGER },
                  category: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  durationMins: { type: Type.INTEGER },
                },
                required: ['dayNumber', 'category', 'title', 'description', 'durationMins'],
              },
            },
          },
          required: ['tasks'],
        },
      },
    });

    const parsed = JSON.parse((res.text ?? '{}').trim());
    const validCategories = new Set(['DSA', 'Aptitude', 'Technical', 'AI/ML', 'Interview', 'Company Prep']);
    if (Array.isArray(parsed.tasks) && parsed.tasks.length >= genDays) {
      const tasks = parsed.tasks.map((t: Record<string, unknown>, idx: number) => {
        const dayNum = Math.max(1, Math.min(params.durationDays, Number(t.dayNumber) || 1));
        const d = new Date(start);
        d.setUTCDate(start.getUTCDate() + (dayNum - 1));
        const rawCat = String(t.category || 'DSA');
        const category = (validCategories.has(rawCat) ? rawCat : 'DSA') as
          | 'DSA'
          | 'Aptitude'
          | 'Technical'
          | 'AI/ML'
          | 'Interview'
          | 'Company Prep';
        return {
          id: `${params.planId}-ai-${idx + 1}`,
          planId: params.planId,
          dayNumber: dayNum,
          scheduledDate: d.toISOString().slice(0, 10),
          category,
          title: String(t.title || `Day ${dayNum} Practice`).slice(0, 120),
          description: String(t.description || 'Focused practice session').slice(0, 220),
          durationMins: Math.max(15, Math.min(180, Math.round(Number(t.durationMins) || 45))),
          completed: false,
        };
      });
      return { tasks, aiMode: 'live' };
    }
  } catch (err) {
    console.error('Gemini study plan generation failed:', err);
  }
  return null;
}

export async function generateAiAptitudeQuestions(params: {
  section: string;
  topic: string;
  difficulty: string;
  count?: number;
}): Promise<
  | {
      questions: {
        question: string;
        options: string[];
        correctAnswer: string;
        explanation: string;
        topic: string;
        difficulty: 'Easy' | 'Medium' | 'Hard';
      }[];
      aiMode: 'live';
    }
  | null
> {
  const ai = getGeminiClient();
  if (!ai) return null;
  const count = Math.max(2, Math.min(6, params.count ?? 5));

  try {
    const res = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Generate ${count} original, accurate campus placement aptitude MCQs.
Section: ${params.section}
Topic: ${params.topic === 'All' ? `Mixed ${params.section}` : params.topic}
Difficulty: ${params.difficulty === 'All' ? 'Medium' : params.difficulty}

Rules:
- Every question must have exactly 4 distinct options.
- correctAnswer MUST exactly match one of the 4 strings in options.
- Verify all arithmetic and logical derivations carefully before outputting.
- Include a concise step-by-step explanation.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctAnswer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  topic: { type: Type.STRING },
                  difficulty: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctAnswer', 'explanation', 'topic', 'difficulty'],
              },
            },
          },
          required: ['questions'],
        },
      },
    });

    const parsed = JSON.parse((res.text ?? '{}').trim());
    if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
      const cleaned = parsed.questions
        .filter(
          (q: Record<string, unknown>) =>
            typeof q.question === 'string' &&
            Array.isArray(q.options) &&
            q.options.length === 4 &&
            typeof q.correctAnswer === 'string' &&
            (q.options as string[]).includes(q.correctAnswer)
        )
        .map((q: Record<string, unknown>) => ({
          question: String(q.question).trim(),
          options: (q.options as string[]).map((o) => String(o).trim()),
          correctAnswer: String(q.correctAnswer).trim(),
          explanation: String(q.explanation || 'Check step-by-step derivation.').trim(),
          topic: String(q.topic || params.topic || params.section).trim(),
          difficulty: (['Easy', 'Medium', 'Hard'].includes(String(q.difficulty))
            ? String(q.difficulty)
            : 'Medium') as 'Easy' | 'Medium' | 'Hard',
        }));

      if (cleaned.length > 0) {
        return { questions: cleaned, aiMode: 'live' };
      }
    }
  } catch (err) {
    console.error('Gemini aptitude generation failed:', err);
  }
  return null;
}

