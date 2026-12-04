import React, { useCallback, useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { AnimatePresence, motion } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AppShell, type AppRoute } from './components/layout/AppShell';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { AiCoachPage } from './pages/AiCoachPage';
import { DsaPracticePage } from './pages/DsaPracticePage';
import { AptitudePage } from './pages/AptitudePage';
import { TechnicalPrepPage } from './pages/TechnicalPrepPage';
import { AiMlPrepPage } from './pages/AiMlPrepPage';
import { MockInterviewPage } from './pages/MockInterviewPage';
import { HrPrepPage } from './pages/HrPrepPage';
import { CompanyPrepPage } from './pages/CompanyPrepPage';
import { MockTestsPage } from './pages/MockTestsPage';
import { StudyPlannerPage } from './pages/StudyPlannerPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { AdminPage } from './pages/AdminPage';

type ScreenState = 'landing' | 'auth' | 'app';

export interface NavContext {
  companyName?: string;
}

const VALID_ROUTES = new Set<AppRoute>([
  'dashboard',
  'coach',
  'dsa',
  'aptitude',
  'technical',
  'aiml',
  'interviews',
  'hr',
  'companies',
  'tests',
  'planner',
  'analytics',
  'profile',
  'settings',
  'admin',
]);

function readHashRoute(): AppRoute | null {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0] as AppRoute;
  return VALID_ROUTES.has(hash) ? hash : null;
}

function PrepAiRouter() {
  const { user, loading, loginDemo } = useAuth();
  const { theme } = useTheme();
  const [screen, setScreen] = useState<ScreenState>('landing');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [route, setRoute] = useState<AppRoute>(() => readHashRoute() || 'dashboard');
  const [navContext, setNavContext] = useState<NavContext>({});

  // Restore workspace screen automatically when an authenticated HttpOnly cookie session is found
  useEffect(() => {
    if (!loading && user && screen === 'landing') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') !== 'landing') {
        setScreen('app');
      }
    }
  }, [loading, user, screen]);

  // Support ?autostart=1 to jump directly into the Demo Student workspace for quick testing
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !user && !loading) {
      loginDemo()
        .then(() => setScreen('app'))
        .catch(() => {});
    }
  }, [user, loading, loginDemo]);

  // Keep browser hash in sync with active workspace route so reload & back/forward preserve location
  useEffect(() => {
    const onHashChange = () => {
      const next = readHashRoute();
      if (next && user) {
        setRoute(next);
        setScreen('app');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [user]);

  const navigate = useCallback((nextRoute: AppRoute, context?: NavContext) => {
    setRoute(nextRoute);
    setNavContext(context ?? {});
    if (window.location.hash !== `#${nextRoute}`) {
      window.history.replaceState(null, '', `#${nextRoute}`);
    }
  }, []);

  const handleTryDemo = async () => {
    try {
      await loginDemo();
      setScreen('app');
      navigate('dashboard');
      toast.success('Entered Demo Student Workspace');
    } catch {
      toast.error('Unable to launch demo session');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B0F1A] text-slate-500 text-sm">
        Loading PrepAI workspace...
      </div>
    );
  }

  const renderWorkspacePage = () => {
    switch (route) {
      case 'dashboard':
        return <DashboardPage onNavigate={navigate} />;
      case 'coach':
        return <AiCoachPage />;
      case 'dsa':
        return <DsaPracticePage initialCompany={navContext.companyName} />;
      case 'aptitude':
        return <AptitudePage />;
      case 'technical':
        return <TechnicalPrepPage />;
      case 'aiml':
        return <AiMlPrepPage />;
      case 'interviews':
        return <MockInterviewPage initialCompany={navContext.companyName} />;
      case 'hr':
        return <HrPrepPage />;
      case 'companies':
        return <CompanyPrepPage onNavigate={navigate} />;
      case 'tests':
        return <MockTestsPage initialCompany={navContext.companyName} />;
      case 'planner':
        return <StudyPlannerPage initialCompany={navContext.companyName} />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'profile':
        return (
          <ProfileSettingsPage
            key="profile"
            defaultTab="profile"
            onLogout={() => {
              window.history.replaceState(null, '', '/');
              setScreen('landing');
            }}
          />
        );
      case 'settings':
        return (
          <ProfileSettingsPage
            key="settings"
            defaultTab="settings"
            onLogout={() => {
              window.history.replaceState(null, '', '/');
              setScreen('landing');
            }}
          />
        );
      case 'admin':
        return <AdminPage />;
      default:
        return <DashboardPage onNavigate={navigate} />;
    }
  };

  return (
    <>
      <Toaster theme={theme} position="bottom-right" richColors />
      {screen === 'landing' && (
        <LandingPage
          onOpenAuth={(mode) => {
            if (user) {
              setScreen('app');
              navigate('dashboard');
              return;
            }
            setAuthMode(mode);
            setScreen('auth');
          }}
          onTryDemo={handleTryDemo}
        />
      )}

      {screen === 'auth' && (
        <AuthPage
          initialMode={authMode}
          onBack={() => setScreen('landing')}
          onSuccess={() => {
            setScreen('app');
            navigate('dashboard');
          }}
        />
      )}

      {screen === 'app' && !user && (
        <AuthPage
          initialMode="login"
          onBack={() => setScreen('landing')}
          onSuccess={() => setScreen('app')}
        />
      )}

      {screen === 'app' && user && !user.onboardingCompleted && (
        <OnboardingPage onComplete={() => navigate('dashboard')} />
      )}

      {screen === 'app' && user && user.onboardingCompleted && (
        <AppShell
          route={route}
          onNavigate={(r) => navigate(r)}
          onGoLanding={() => {
            window.history.replaceState(null, '', '/?view=landing');
            setScreen('landing');
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderWorkspacePage()}
            </motion.div>
          </AnimatePresence>
        </AppShell>
      )}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PrepAiRouter />
      </AuthProvider>
    </ThemeProvider>
  );
}
