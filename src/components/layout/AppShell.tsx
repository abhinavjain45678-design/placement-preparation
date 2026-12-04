import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Bot,
  Brain,
  Building2,
  CalendarCheck2,
  ClipboardCheck,
  Code2,
  Cpu,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Mic,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export type AppRoute =
  | 'dashboard'
  | 'coach'
  | 'dsa'
  | 'aptitude'
  | 'technical'
  | 'aiml'
  | 'interviews'
  | 'hr'
  | 'companies'
  | 'tests'
  | 'planner'
  | 'analytics'
  | 'profile'
  | 'settings'
  | 'admin';

interface NavItem {
  id: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'Core' | 'Practice' | 'Career & Insights' | 'Account';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Core' },
  { id: 'coach', label: 'AI Coach', icon: Bot, group: 'Core' },
  { id: 'dsa', label: 'DSA Practice', icon: Code2, group: 'Practice' },
  { id: 'aptitude', label: 'Aptitude', icon: Brain, group: 'Practice' },
  { id: 'technical', label: 'Technical Prep', icon: BookOpen, group: 'Practice' },
  { id: 'aiml', label: 'AI & ML', icon: Cpu, group: 'Practice' },
  { id: 'interviews', label: 'Mock Interviews', icon: Mic, group: 'Practice' },
  { id: 'hr', label: 'HR Interview', icon: MessageSquareHeart, group: 'Practice' },
  { id: 'companies', label: 'Company Prep', icon: Building2, group: 'Career & Insights' },
  { id: 'tests', label: 'Mock Tests', icon: ClipboardCheck, group: 'Career & Insights' },
  { id: 'planner', label: 'Study Planner', icon: CalendarCheck2, group: 'Career & Insights' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, group: 'Career & Insights' },
  { id: 'profile', label: 'Profile', icon: User, group: 'Account' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'Account' },
  { id: 'admin', label: 'Admin', icon: ShieldCheck, group: 'Account' },
];

export function AppShell({
  route,
  onNavigate,
  onGoLanding,
  children,
}: {
  route: AppRoute;
  onNavigate: (r: AppRoute) => void;
  onGoLanding: () => void;
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentItem = NAV_ITEMS.find((n) => n.id === route) ?? NAV_ITEMS[0];
  const groups: NavItem['group'][] = ['Core', 'Practice', 'Career & Insights', 'Account'];

  const handleNav = (id: AppRoute) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#0D1220] border-r border-slate-200 dark:border-slate-800/90">
      <div className="flex h-14 items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800/80">
        <button
          onClick={onGoLanding}
          className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white cursor-pointer"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600 text-xs font-bold text-white">
            P
          </span>
          PrepAI
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Primary workspace navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {groups.map((group) => (
          <div key={group}>
            <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              {group}
            </div>
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap',
                      active
                        ? 'bg-violet-600/12 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0',
                        active ? 'text-violet-600 dark:text-violet-400' : 'text-slate-400 dark:text-slate-500'
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 dark:border-slate-800/80 p-3">
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
              {user?.fullName}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {user?.plan ? `${user.plan.toUpperCase()} Plan` : 'Student'} · {user?.preferredLanguage?.toUpperCase()}
            </p>
          </div>
          <button
            onClick={() => {
              logout();
              onGoLanding();
            }}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-[#0B0F1A] dark:text-slate-100">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[82vw] h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 sm:px-6 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B0F1A]/90">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 truncate">
              <span>PrepAI</span>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                {currentItem.label}
              </span>
              {user?.isDemoAccount && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-xs text-amber-600 dark:text-amber-400">Demo Account</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => onNavigate('coach')}
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 text-xs font-medium text-white hover:bg-violet-500 transition-colors cursor-pointer whitespace-nowrap"
            >
              Ask AI Coach
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
