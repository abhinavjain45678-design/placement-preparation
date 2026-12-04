import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Brain,
  Building2,
  CalendarCheck2,
  Check,
  ChevronDown,
  Code2,
  Mic,
  Moon,
  Sun,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { Button, Card } from '../components/ui/primitives';
import { COMPANY_TRACKS } from '../data/companiesAndHr';
import { useTheme } from '../context/ThemeContext';

const HERO_PREVIEW_DATA = [
  { day: 'Mon', solved: 6 },
  { day: 'Tue', solved: 9 },
  { day: 'Wed', solved: 8 },
  { day: 'Thu', solved: 12 },
  { day: 'Fri', solved: 14 },
  { day: 'Sat', solved: 11 },
  { day: 'Sun', solved: 16 },
];

const ILLUSTRATIVE_STORIES = [
  {
    name: 'Priya Nair',
    role: 'Final-Year CSE Student · Illustrative Profile',
    avatar: '/src/assets/images/avatar_student_priya_1796214065846.jpg',
    quote:
      'Practicing timed aptitude sprints alongside Java DSA patterns and AI mock interviews turned my unstructured revision into a predictable 30-day routine.',
    outcome: 'Illustrative Goal: Full-stack & Core Java campus readiness',
  },
  {
    name: 'Arjun Deshmukh',
    role: 'B.Tech IT Senior · Illustrative Profile',
    avatar: '/src/assets/images/avatar_student_arjun_1796214065787.jpg',
    quote:
      'Getting immediate structured feedback on my SQL joins, OS deadlock explanations, and HR STAR answers helped me spot blind spots before placement week.',
    outcome: 'Illustrative Goal: Product & Consulting technical rounds',
  },
  {
    name: 'Meera Krishnan',
    role: 'Data Science Graduate · Illustrative Profile',
    avatar: '/src/assets/images/avatar_student_meera_1796214067494.jpg',
    quote:
      'Having dedicated AI/ML scenario questions—from PR-AUC to RAG retrieval tradeoffs—inside the same workspace as DSA saved hours of scattered searching.',
    outcome: 'Illustrative Goal: Applied ML & Analytics interviews',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Is PrepAI free to start for campus placements?',
    a: 'Yes. The Free plan includes curated DSA practice across all 16 categories, aptitude drills, core CS notes, and interactive dashboard tracking with no credit card required.',
  },
  {
    q: 'Are the company questions leaked previous-year papers?',
    a: 'No. PrepAI strictly uses original, curated practice material aligned to publicly known assessment skills and formats. We never fabricate official cutoffs or claim leaked papers.',
  },
  {
    q: 'How does the Placement Readiness Score work?',
    a: 'Your score is calculated transparently from five recorded inputs: DSA problems solved (30%), Technical & AI/ML completion (25%), Mock Interview evaluations (20%), Aptitude accuracy (15%), and Practice Consistency (10%). It is a study guide, not a hiring guarantee.',
  },
  {
    q: 'Does PrepAI work if no live AI API key is configured?',
    a: 'Yes. When a server-side Gemini API key is configured, PrepAI Coach and Mock Interviews run live AI. Otherwise, PrepAI automatically switches to a clearly labeled Demo Mode with deterministic mentor guidance and scoring.',
  },
  {
    q: 'How are coding submissions evaluated safely?',
    a: 'PrepAI never executes arbitrary untrusted code on the browser or unrestricted server. Submissions run through structural & test-case verification by default, with a pluggable external sandbox architecture for isolated compilation.',
  },
];

export function LandingPage({
  onOpenAuth,
  onTryDemo,
}: {
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onTryDemo: () => void;
}) {
  const { theme, toggleTheme } = useTheme();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [planNotice, setPlanNotice] = useState<string | null>(null);

  return (
    <div id="home" className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B0F1A] dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B0F1A]/90">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="#home"
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600 text-xs font-bold text-white">
              P
            </span>
            PrepAI
          </a>

          <nav
            aria-label="Landing navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a href="#home" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Home
            </a>
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#companies" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Companies
            </a>
            <a href="#practice" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Practice
            </a>
            <a href="#pricing" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => onOpenAuth('login')}
              className="text-sm font-medium text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors px-2 py-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login
            </button>
            <Button size="sm" onClick={() => onOpenAuth('signup')}>
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-[1240px] px-4 sm:px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-violet-600 dark:text-violet-400 mb-4">
              Prepare Smarter. Practice Better. Get Placed.
            </p>
            <h1
              className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              Your Placement Journey Starts Here.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
              Master coding, aptitude, technical interviews, and HR rounds with your personal AI placement coach.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={() => onOpenAuth('signup')}>
                Start Preparing Free
                <ArrowRight className="h-4 w-4" />
              </Button>
              <a
                href="#features"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 px-5 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap"
              >
                Explore Features
              </a>
              <button
                onClick={onTryDemo}
                className="inline-flex h-11 items-center justify-center px-3 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap cursor-pointer"
              >
                Try Interactive Demo
              </button>
            </div>

            <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800/90 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span>16 DSA Categories</span>
              <span>4-Language Monaco Editor</span>
              <span>15 Company Tracks</span>
              <span>AI Mock Interviews</span>
            </div>
          </div>

          {/* Interactive Dashboard Preview Card */}
          <div className="lg:col-span-6 flex flex-col">
            <Card className="p-5 sm:p-6 flex-1 flex flex-col justify-between bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Workspace Preview · Illustrative Student Snapshot
                  </p>
                  <p className="font-display text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                    Placement Readiness Overview
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-mono text-2xl font-bold text-violet-600 dark:text-violet-400 tabular-nums">
                    78
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400"> / 100</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 py-4 border-b border-slate-200/80 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Questions Solved</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    142
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Daily Streak</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-cyan-600 dark:text-cyan-400 tabular-nums">
                    11 days
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Interview Avg</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    84%
                  </p>
                </div>
              </div>

              <div className="pt-4">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span>Weekly Practice Activity</span>
                  <span className="font-mono tabular-nums">76 items this week</span>
                </div>
                <div className="h-36 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={HERO_PREVIEW_DATA} margin={{ top: 6, right: 12, left: 12, bottom: 0 }}>
                      <defs>
                        <linearGradient id="heroViolet" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="day"
                        stroke="#64748b"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        interval={0}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#334155',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: '#f8fafc',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="solved"
                        stroke="#8B5CF6"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#heroViolet)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mt-4 overflow-hidden rounded-lg border border-slate-200/80 dark:border-slate-800 relative h-36">
                <img
                  src="/src/assets/images/hero_engineering_workspace_1796214065046.jpg"
                  alt="Engineering placement preparation desk with laptop code editor and algorithm sketches"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex items-end p-3">
                  <p className="text-xs text-slate-200">
                    Integrated Java, Python, C++ & JavaScript practice workspace with guided explanations.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 1. Why PrepAI? */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 py-20">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-cyan-600 dark:text-cyan-400">Why PrepAI?</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Replace scattered tabs with one measurable placement workflow
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400 leading-relaxed">
              Campus hiring evaluates aptitude speed, algorithmic coding, core CS fundamentals, AI/ML literacy, and clear communication together. PrepAI connects every round into a single progress model.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                num: '01',
                title: 'Unified Preparation Graph',
                body: 'Track DSA, Core Java, DBMS/SQL, OS, CN, Aptitude, AI/ML, and HR readiness under one transparent score instead of disconnected spreadsheets.',
              },
              {
                num: '02',
                title: 'Honest, Transparent Evaluation',
                body: 'See exactly how your readiness score and interview rubrics are computed—no black-box claims, no inflated guarantees, and clear live vs. demo AI labeling.',
              },
              {
                num: '03',
                title: 'Built for Campus & Off-Campus',
                body: 'Switch seamlessly between service-company aptitude/SQL rounds and product-company Trees, Graphs, Dynamic Programming, and STAR behavioral prep.',
              },
            ].map((item) => (
              <Card key={item.num} className="p-6">
                <span className="font-mono text-xs font-semibold text-violet-600 dark:text-violet-400">
                  {item.num}.
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.body}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 2. AI-Powered Features */}
      <section id="features" className="border-t border-slate-200/80 dark:border-slate-800/80 py-20 bg-white/50 dark:bg-[#0D1322]/60">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-violet-600 dark:text-violet-400">AI-Powered Features</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Every practice instrument you need from Day 1 to final offer
            </h2>
          </div>

          <div id="practice" className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Bot,
                title: 'PrepAI Coach',
                desc: 'Ask technical doubts, generate practice MCQs, trace code line by line, and receive beginner-friendly dry runs with complexity bounds.',
              },
              {
                icon: Code2,
                title: 'DSA & 4-Language Monaco Editor',
                desc: 'Curated original placement problems across 16 DSA topics with Java, Python, C++, and JavaScript starter code, hints, and submission history.',
              },
              {
                icon: Mic,
                title: 'AI Mock Interviews',
                desc: 'Practice HR, Technical, Java, DSA, SQL, AI/ML, or Company-Specific interviews with follow-ups, timer, and a detailed 100-point rubric report.',
              },
              {
                icon: Brain,
                title: 'Aptitude & Timed Mock Tests',
                desc: 'Quantitative, Logical, and Verbal banks plus full placement assessments with question palette, mark-for-review, negative marking, and auto-submit.',
              },
              {
                icon: Building2,
                title: 'Technical & AI/ML Modules',
                desc: 'Structured notes, practical examples, MCQs, and scenario checks for Core Java, DBMS/SQL, OS, CN, Cloud, Transformers, and RAG.',
              },
              {
                icon: CalendarCheck2,
                title: 'Personalized Study Planner',
                desc: 'Generate 7-, 15-, or 30-day checklists based on your target company, placement date, and weak areas—with one-click rescheduling.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <Card key={feat.title} className="p-6 hover:border-violet-500/40 transition-colors">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Company-Specific Preparation */}
      <section id="companies" className="border-t border-slate-200/80 dark:border-slate-800/80 py-20">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-cyan-600 dark:text-cyan-400">
                Company-Specific Preparation
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Structured preparation roadmaps across 15 major campus recruiters
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Original practice sets, interview focus checklists, and skill readiness trackers—transparently labeled as practice material.
              </p>
            </div>
            <Button variant="outline" onClick={() => onOpenAuth('signup')}>
              Explore All 15 Tracks
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {COMPANY_TRACKS.map((c) => (
              <Card
                key={c.id}
                className="p-4 hover:border-violet-500/40 transition-colors flex flex-col justify-between"
              >
                <div>
                  <p className="font-display font-semibold text-slate-900 dark:text-white">
                    {c.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{c.category}</p>
                </div>
                <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  Focus: {c.codingFocus.slice(0, 2).join(', ')}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 py-20 bg-white/50 dark:bg-[#0D1322]/60">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-violet-600 dark:text-violet-400">How It Works</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Four deliberate steps to interview confidence
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Set Your Target', text: 'Pick your degree, preferred language (Java/Python/C++/JS), target companies, and timeline during onboarding.' },
              { step: '02', title: 'Follow Daily Plan', text: 'Work through daily DSA, aptitude, and core CS targets tailored to your weakest subjects.' },
              { step: '03', title: 'Simulate Real Rounds', text: 'Take timed negative-marking assessments and run one-question-at-a-time AI mock interviews.' },
              { step: '04', title: 'Close Skill Gaps', text: 'Review transparent analytics across all 7 skills and focus revision where it raises readiness fastest.' },
            ].map((s) => (
              <div key={s.step} className="border-t border-slate-300 dark:border-slate-700 pt-4">
                <span className="font-mono text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                  Step {s.step}
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-white">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {s.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Student Success Stories (Clearly Labeled Illustrative Testimonials) */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 py-20">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-cyan-600 dark:text-cyan-400">
              Student Stories · Illustrative Examples
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Designed for how engineering students actually prepare
            </h2>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Note: The profiles below are illustrative student preparation scenarios until verified graduate reviews are collected.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {ILLUSTRATIVE_STORIES.map((story) => (
              <Card key={story.name} className="p-6 flex flex-col justify-between">
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  “{story.quote}”
                </p>
                <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
                  <img
                    src={story.avatar}
                    alt={`${story.name} illustrative student portrait`}
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {story.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {story.role}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Pricing Plans */}
      <section id="pricing" className="border-t border-slate-200/80 dark:border-slate-800/80 py-20 bg-white/50 dark:bg-[#0D1322]/60">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-violet-600 dark:text-violet-400">Pricing Plans</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Transparent plans for every stage of campus prep
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Online checkout is currently disabled until a payment provider is configured. All core modules can be explored immediately on a free account.
            </p>
          </div>

          {planNotice && (
            <div className="mt-6 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
              {planNotice}
            </div>
          )}

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Free',
                audience: 'For getting started with fundamentals',
                price: '₹0',
                cadence: '/ forever',
                features: [
                  'Basic DSA coding practice (16 topics)',
                  'Limited AI Coach usage',
                  'Quantitative, Logical & Verbal aptitude drills',
                  'Core student dashboard & streak tracking',
                  'Selected technical CS notes',
                ],
                cta: 'Start Free Account',
                highlight: false,
                paid: false,
              },
              {
                name: 'Pro',
                audience: 'For active placement season preparation',
                price: '₹499',
                cadence: '/ month (billing disabled)',
                features: [
                  'Expanded PrepAI Coach mentor access',
                  'Unlimited practice within fair-use limits',
                  'Interactive AI Mock Interviews & reports',
                  'Personalized 7/15/30-day Study Planner',
                  'Full Performance Analytics & 15 Company Tracks',
                ],
                cta: 'Payment Provider Not Configured',
                highlight: true,
                paid: true,
              },
              {
                name: 'Premium',
                audience: 'For intensive product & AI/ML tracks',
                price: '₹999',
                cadence: '/ month (billing disabled)',
                features: [
                  'Everything in Pro included',
                  'Advanced multi-format mock assessments',
                  'Detailed rubric & skill-gap interview reports',
                  'Extended AI/ML & HR answer polishing tools',
                  'Personalized company-specific revision roadmaps',
                ],
                cta: 'Payment Provider Not Configured',
                highlight: false,
                paid: true,
              },
            ].map((tier) => (
              <Card
                key={tier.name}
                className={`p-6 flex flex-col justify-between ${
                  tier.highlight ? 'border-violet-500/70 dark:border-violet-500/60' : ''
                }`}
              >
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {tier.audience}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                    {tier.name}
                  </h3>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="font-mono text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                      {tier.price}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {tier.cadence}
                    </span>
                  </div>
                  <ul className="mt-6 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  {tier.paid ? (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() =>
                        setPlanNotice(
                          `${tier.name} billing is disabled until a payment provider (such as Stripe or Razorpay) is configured. Create a Free account or use the Demo Account to explore all modules right now.`
                        )
                      }
                    >
                      {tier.cta}
                    </Button>
                  ) : (
                    <Button className="w-full" onClick={() => onOpenAuth('signup')}>
                      {tier.cta}
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Frequently Asked Questions */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-sm font-medium text-cyan-600 dark:text-cyan-400">FAQ</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>

          <div className="mt-8 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 text-left font-medium text-slate-900 dark:text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Final CTA */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 py-20 bg-white/50 dark:bg-[#0D1322]/60">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <Card className="p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-violet-500/30">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Build consistent placement momentum today.
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Create your free student profile, pick your target companies, and run your first coding sprint or AI mock interview in minutes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button size="lg" onClick={() => onOpenAuth('signup')}>
                Start Preparing Free
              </Button>
              <Button size="lg" variant="outline" onClick={onTryDemo}>
                Launch Demo Account
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* 9. Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-12">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 flex flex-col md:flex-row justify-between gap-8 text-sm text-slate-500 dark:text-slate-400">
          <div>
            <p className="font-display text-base font-bold text-slate-900 dark:text-white">PrepAI</p>
            <p className="mt-1 text-xs max-w-xs">
              Prepare Smarter. Practice Better. Get Placed. Built for engineering students and fresh graduates.
            </p>
          </div>
          <div className="flex flex-wrap gap-8 text-xs">
            <div className="space-y-2">
              <p className="font-semibold text-slate-900 dark:text-slate-200">Platform</p>
              <div className="flex flex-col gap-1.5">
                <a href="#features" className="hover:text-slate-900 dark:hover:text-white">Features</a>
                <a href="#companies" className="hover:text-slate-900 dark:hover:text-white">Companies</a>
                <a href="#pricing" className="hover:text-slate-900 dark:hover:text-white">Pricing</a>
              </div>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-slate-900 dark:text-slate-200">Contact</p>
              <p>support@prepai.edu</p>
              <p>Campus Partnerships · Placement Cells</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
