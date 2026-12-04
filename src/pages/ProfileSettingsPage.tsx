import React, { useState } from 'react';
import { Download, LogOut, Moon, Sun } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Card, Input, SectionHeader, Select } from '../components/ui/primitives';
import { COMPANY_TRACKS } from '../data/companiesAndHr';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../lib/api';
import type { PrepLevel, ProgrammingLanguage, UserPreferences, UserProfile } from '../types/index';

export function ProfileSettingsPage({
  defaultTab = 'profile',
  onLogout,
}: {
  defaultTab?: 'profile' | 'settings';
  onLogout: () => void;
}) {
  const { user, preferences, setUser, setPreferences, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState<'profile' | 'settings'>(defaultTab);

  // Profile fields
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [college, setCollege] = useState(user?.college ?? '');
  const [degree, setDegree] = useState(user?.degree ?? 'B.Tech');
  const [branch, setBranch] = useState(user?.branch ?? '');
  const [graduationYear, setGraduationYear] = useState(user?.graduationYear ?? 2027);
  const [currentSemester, setCurrentSemester] = useState(user?.currentSemester ?? 7);
  const [preferredLanguage, setPreferredLanguage] = useState<ProgrammingLanguage>(
    user?.preferredLanguage ?? 'java'
  );
  const [prepLevel, setPrepLevel] = useState<PrepLevel>(user?.prepLevel ?? 'Intermediate');
  const [targetCompanies, setTargetCompanies] = useState<string[]>(user?.targetCompanies ?? []);
  const [savingProfile, setSavingProfile] = useState(false);

  // Settings fields
  const [emailNotifications, setEmailNotifications] = useState(
    preferences?.emailNotifications ?? true
  );
  const [streakReminders, setStreakReminders] = useState(preferences?.streakReminders ?? true);
  const [dailyGoalCoding, setDailyGoalCoding] = useState(preferences?.dailyGoalCoding ?? 2);
  const [dailyGoalAptitude, setDailyGoalAptitude] = useState(preferences?.dailyGoalAptitude ?? 10);
  const [dailyGoalTechConcepts, setDailyGoalTechConcepts] = useState(
    preferences?.dailyGoalTechConcepts ?? 5
  );
  const [dailyGoalInterview, setDailyGoalInterview] = useState(
    preferences?.dailyGoalInterview ?? 1
  );
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/profile', {
        method: 'PUT',
        body: {
          fullName,
          college,
          degree,
          branch,
          graduationYear: Number(graduationYear),
          currentSemester: Number(currentSemester),
          preferredLanguage,
          prepLevel,
          targetCompanies,
        },
      });
      setUser(res.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSavingProfile(false);
    }
  };

  const savePreferences = async (nextTheme?: 'dark' | 'light') => {
    const chosenTheme = nextTheme ?? theme;
    setTheme(chosenTheme);
    try {
      const res = await apiRequest<{ preferences: UserPreferences }>('/api/preferences', {
        method: 'PUT',
        body: {
          theme: chosenTheme,
          emailNotifications,
          streakReminders,
          dailyGoalCoding: Number(dailyGoalCoding),
          dailyGoalAptitude: Number(dailyGoalAptitude),
          dailyGoalTechConcepts: Number(dailyGoalTechConcepts),
          dailyGoalInterview: Number(dailyGoalInterview),
        },
      });
      setPreferences(res.preferences);
      toast.success('Preferences & daily goals saved');
    } catch {
      toast.error('Failed to save preferences');
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not change password');
    }
  };

  const exportData = async () => {
    try {
      const payload = await apiRequest<Record<string, unknown>>('/api/profile/export');
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prepai-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Exported your PrepAI learning data');
    } catch {
      toast.error('Export failed');
    }
  };

  const toggleCompany = (name: string) => {
    setTargetCompanies((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name].slice(0, 8)
    );
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tab === 'profile' ? 'Student Profile' : 'Account Settings'}
        description="Manage your academic profile, target companies, display theme, password, and data export."
        action={
          <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800/80 p-1 gap-1">
            <button
              onClick={() => setTab('profile')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                tab === 'profile'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#111827] dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Profile
            </button>
            <button
              onClick={() => setTab('settings')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                tab === 'settings'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#111827] dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Settings & Plan
            </button>
          </div>
        }
      />

      {tab === 'profile' ? (
        <Card className="p-6 max-w-3xl">
          <form onSubmit={saveProfile} className="space-y-5">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-600 text-lg font-bold text-white shrink-0">
                {(user?.fullName || 'S').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {user?.fullName}
                </p>
                <p className="text-xs text-slate-500">
                  {user?.email} · Plan: {user?.plan?.toUpperCase()} · Role: {user?.role}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pf-name" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Full Name
                </label>
                <Input id="pf-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div>
                <label htmlFor="pf-college" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  College
                </label>
                <Input id="pf-college" value={college} onChange={(e) => setCollege(e.target.value)} />
              </div>
              <div>
                <label htmlFor="pf-degree" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Degree
                </label>
                <Input id="pf-degree" value={degree} onChange={(e) => setDegree(e.target.value)} />
              </div>
              <div>
                <label htmlFor="pf-branch" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Branch
                </label>
                <Input id="pf-branch" value={branch} onChange={(e) => setBranch(e.target.value)} />
              </div>
              <div>
                <label htmlFor="pf-grad" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Graduation Year
                </label>
                <Input
                  id="pf-grad"
                  type="number"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(Number(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor="pf-sem" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Semester
                </label>
                <Input
                  id="pf-sem"
                  type="number"
                  min={1}
                  max={10}
                  value={currentSemester}
                  onChange={(e) => setCurrentSemester(Number(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor="pf-lang" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Preferred Language
                </label>
                <Select
                  id="pf-lang"
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value as ProgrammingLanguage)}
                >
                  <option value="java">Java</option>
                  <option value="python">Python</option>
                  <option value="cpp">C++</option>
                  <option value="javascript">JavaScript</option>
                </Select>
              </div>
              <div>
                <label htmlFor="pf-level" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Preparation Level
                </label>
                <Select
                  id="pf-level"
                  value={prepLevel}
                  onChange={(e) => setPrepLevel(e.target.value as PrepLevel)}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </Select>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                Target Companies
              </p>
              <div className="flex flex-wrap gap-1.5">
                {COMPANY_TRACKS.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => toggleCompany(c.name)}
                    className={`rounded-md px-2.5 py-1 text-xs cursor-pointer ${
                      targetCompanies.includes(c.name)
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Profile Changes'}
            </Button>
          </form>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 space-y-5">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Appearance & Notifications
            </h2>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Color Theme</p>
                <p className="text-xs text-slate-500">Switch between Dark Navy and Crisp Light mode</p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={theme === 'dark' ? 'primary' : 'outline'}
                  onClick={() => savePreferences('dark')}
                >
                  <Moon className="h-3.5 w-3.5" /> Dark
                </Button>
                <Button
                  size="sm"
                  variant={theme === 'light' ? 'primary' : 'outline'}
                  onClick={() => savePreferences('light')}
                >
                  <Sun className="h-3.5 w-3.5" /> Light
                </Button>
              </div>
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-sm">
              <p className="text-xs font-semibold text-slate-500">Daily Goals Targets</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="goal-coding" className="block text-xs text-slate-500 mb-1">
                    Coding Problems / Day
                  </label>
                  <Input
                    id="goal-coding"
                    type="number"
                    min={1}
                    max={20}
                    value={dailyGoalCoding}
                    onChange={(e) => setDailyGoalCoding(Number(e.target.value))}
                    className="h-9"
                  />
                </div>
                <div>
                  <label htmlFor="goal-apt" className="block text-xs text-slate-500 mb-1">
                    Aptitude Qs / Day
                  </label>
                  <Input
                    id="goal-apt"
                    type="number"
                    min={5}
                    max={100}
                    value={dailyGoalAptitude}
                    onChange={(e) => setDailyGoalAptitude(Number(e.target.value))}
                    className="h-9"
                  />
                </div>
                <div>
                  <label htmlFor="goal-tech" className="block text-xs text-slate-500 mb-1">
                    CS Concepts / Day
                  </label>
                  <Input
                    id="goal-tech"
                    type="number"
                    min={1}
                    max={30}
                    value={dailyGoalTechConcepts}
                    onChange={(e) => setDailyGoalTechConcepts(Number(e.target.value))}
                    className="h-9"
                  />
                </div>
                <div>
                  <label htmlFor="goal-int" className="block text-xs text-slate-500 mb-1">
                    Mock Interviews / Day
                  </label>
                  <Input
                    id="goal-int"
                    type="number"
                    min={1}
                    max={10}
                    value={dailyGoalInterview}
                    onChange={(e) => setDailyGoalInterview(Number(e.target.value))}
                    className="h-9"
                  />
                </div>
              </div>
              <label className="flex items-center justify-between cursor-pointer pt-1">
                <span>Weekly study progress email digest</span>
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  className="h-4 w-4 accent-violet-600"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Daily learning streak reminders</span>
                <input
                  type="checkbox"
                  checked={streakReminders}
                  onChange={(e) => setStreakReminders(e.target.checked)}
                  className="h-4 w-4 accent-violet-600"
                />
              </label>
              <Button size="sm" variant="outline" onClick={() => savePreferences()}>
                Save Preferences & Goals
              </Button>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-3">
              <Button size="sm" variant="secondary" onClick={exportData}>
                <Download className="h-4 w-4" />
                Export My Data (JSON)
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  logout();
                  onLogout();
                }}
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Change Password
              </h2>
              <form onSubmit={changePassword} className="space-y-3">
                <div>
                  <label htmlFor="st-cur-pw" className="block text-xs text-slate-500 mb-1">
                    Current Password
                  </label>
                  <Input
                    id="st-cur-pw"
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="st-new-pw" className="block text-xs text-slate-500 mb-1">
                    New Password (min 8 characters)
                  </label>
                  <Input
                    id="st-new-pw"
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <Button size="sm" type="submit">
                  Update Password
                </Button>
              </form>
            </Card>

            <Card className="p-6 space-y-2">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Subscription Plan: {user?.plan?.toUpperCase()}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Paid plan checkout (Pro & Premium) is intentionally disabled until a live payment gateway is configured. PrepAI never simulates fake payment transactions.
              </p>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
