import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button, Card, Input, Select } from '../components/ui/primitives';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { COMPANY_TRACKS } from '../data/companiesAndHr';
import type { PrepLevel, ProgrammingLanguage, UserProfile } from '../types/index';

export function OnboardingPage({ onComplete }: { onComplete: () => void }) {
  const { user, setUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [college, setCollege] = useState(user?.college ?? '');
  const [degree, setDegree] = useState(user?.degree || 'B.Tech');
  const [branch, setBranch] = useState(user?.branch || 'Computer Science & Engineering');
  const [graduationYear, setGraduationYear] = useState(user?.graduationYear || 2027);
  const [currentSemester, setCurrentSemester] = useState(user?.currentSemester || 7);
  const [preferredLanguage, setPreferredLanguage] = useState<ProgrammingLanguage>(
    user?.preferredLanguage || 'java'
  );
  const [prepLevel, setPrepLevel] = useState<PrepLevel>(user?.prepLevel || 'Intermediate');
  const [targetCompanies, setTargetCompanies] = useState<string[]>(
    user?.targetCompanies?.length ? user.targetCompanies : ['TCS', 'Amazon']
  );
  const [saving, setSaving] = useState(false);

  const toggleCompany = (name: string) => {
    setTargetCompanies((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name].slice(0, 8)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!college.trim()) {
      toast.error('Please enter your college or university name.');
      return;
    }
    setSaving(true);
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
          targetCompanies,
          preferredLanguage,
          prepLevel,
          onboardingCompleted: true,
        },
      });
      setUser(res.user);
      toast.success('Profile personalized! Welcome to your PrepAI dashboard.');
      onComplete();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save onboarding details');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] py-12 px-4">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <p className="text-xs font-medium text-violet-600 dark:text-violet-400">
            Student Onboarding
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Personalize your placement roadmap
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            PrepAI uses these details to tailor your default coding language, company tracks, and AI mentor explanations.
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ob-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Full Name
                </label>
                <Input
                  id="ob-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="ob-college" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  College / University
                </label>
                <Input
                  id="ob-college"
                  required
                  placeholder="e.g., NIT Surathkal / VIT Vellore"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ob-degree" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Degree
                </label>
                <Select id="ob-degree" value={degree} onChange={(e) => setDegree(e.target.value)}>
                  <option value="B.Tech">B.Tech / B.E.</option>
                  <option value="M.Tech">M.Tech / M.E.</option>
                  <option value="MCA">MCA</option>
                  <option value="B.Sc CS">B.Sc Computer Science</option>
                  <option value="BCA">BCA</option>
                </Select>
              </div>
              <div>
                <label htmlFor="ob-branch" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Branch / Specialization
                </label>
                <Input
                  id="ob-branch"
                  required
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="Computer Science & Engineering"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ob-grad" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Graduation Year
                </label>
                <Select
                  id="ob-grad"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(Number(e.target.value))}
                >
                  {[2025, 2026, 2027, 2028, 2029, 2030].map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label htmlFor="ob-sem" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Current Semester
                </label>
                <Select
                  id="ob-sem"
                  value={currentSemester}
                  onChange={(e) => setCurrentSemester(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ob-lang" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Preferred Programming Language
                </label>
                <Select
                  id="ob-lang"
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
                <label htmlFor="ob-level" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Current Preparation Level
                </label>
                <Select
                  id="ob-level"
                  value={prepLevel}
                  onChange={(e) => setPrepLevel(e.target.value as PrepLevel)}
                >
                  <option value="Beginner">Beginner (Building fundamentals)</option>
                  <option value="Intermediate">Intermediate (Solving medium DSA & core CS)</option>
                  <option value="Advanced">Advanced (Targeting product/FAANG interviews)</option>
                </Select>
              </div>
            </div>

            <div>
              <p className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Target Companies (select up to 8)
              </p>
              <div className="flex flex-wrap gap-2">
                {COMPANY_TRACKS.map((c) => {
                  const selected = targetCompanies.includes(c.name);
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => toggleCompany(c.name)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-violet-500 bg-violet-600/15 text-violet-700 dark:text-violet-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" size="lg" disabled={saving}>
                {saving ? 'Saving Profile...' : 'Launch Personalized Dashboard'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
