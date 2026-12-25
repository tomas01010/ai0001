import React, { useState } from 'react';
import {
  UserCheck,
  Brain,
  Shield,
  Trash2,
  Plus,
  Download,
  CheckCircle,
  Eye,
  Key,
  Flame,
  Award,
} from 'lucide-react';
import { StudentProfile, MemoryItem } from '../types/campus';

interface DigitalTwinMemoryViewProps {
  profile: StudentProfile;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
  memories: MemoryItem[];
  setMemories: React.Dispatch<React.SetStateAction<MemoryItem[]>>;
}

export const DigitalTwinMemoryView: React.FC<DigitalTwinMemoryViewProps> = ({
  profile,
  setProfile,
  memories,
  setMemories,
}) => {
  const isAr = profile.language === 'ar';

  const [newFact, setNewFact] = useState('');
  const [newCategory, setNewCategory] = useState<'preference' | 'academic' | 'career' | 'habit' | 'emotional'>('academic');
  const [showAddForm, setShowAddForm] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFact.trim()) return;

    try {
      const res = await fetch('/api/memory/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fact: newFact, category: newCategory }),
      });
      const data = await res.json();
      if (data.success && data.memories) {
        setMemories(data.memories);
        setNewFact('');
        setShowAddForm(false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteMemory = async (id: string) => {
    try {
      const res = await fetch(`/api/memory/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success && data.memories) {
        setMemories(data.memories);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportData = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({ profile, memories }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `campusbrew_digital_twin_${profile.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const categoryBadges: Record<string, { label: string; color: string }> = {
    preference: { label: 'Preference', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
    academic: { label: 'Academic', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' },
    career: { label: 'Career', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' },
    habit: { label: 'Study Habit', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
    emotional: { label: 'Emotional / Motivation', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' },
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Header */}
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
              <UserCheck className="h-3.5 w-3.5 text-indigo-400" />
              <span>{isAr ? 'التوأم الرقمي والذاكرة الدلالية • Digital Twin' : 'Student Digital Twin & Semantic Memory'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
              {isAr ? 'ماذا يعرف Campus عنك؟ (التحكم والخصوصية)' : 'What CampusBrew Remembers (Privacy & Control)'}
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm text-slate-300 mt-1">
              {isAr
                ? 'Campus بيبني نموذج حي لأسلوب تعلمك وسرعتك ونقاط ضعفك وقوتك، مع تحكم كامل ليك في مسح أو تعديل أو تصدير أي معلومة.'
                : 'Campus continuously adapts to your learning pace and strengths. You retain 100% control to view, add, or delete any memory item.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportData}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition"
            >
              <Download className="h-3.5 w-3.5 text-cyan-400" />
              <span>{isAr ? 'تصدير البيانات (JSON)' : 'Export Data (JSON)'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Twin Profile Attributes + Semantic Memory Items */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Digital Twin Profile Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
          <div className="flex items-center gap-3">
            <img
              src={profile.avatar}
              alt={profile.name}
              className="h-14 w-14 rounded-2xl border-2 border-indigo-500/50 object-cover shadow-lg"
            />
            <div>
              <h3 className="text-base font-bold text-white">{profile.name}</h3>
              <p className="text-xs text-cyan-400">{profile.department}</p>
              <p className="text-[11px] text-slate-400">{profile.university}</p>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-800 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">{isAr ? 'أسلوب التعلم' : 'Learning Style'}</span>
              <span className="font-semibold text-slate-200 text-right">{profile.learningStyle}</span>
            </div>

            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">{isAr ? 'سرعة الاستيعاب' : 'Study Speed'}</span>
              <span className="font-semibold text-slate-200">{profile.studySpeed}</span>
            </div>

            <div className="py-1 border-b border-slate-800/60">
              <span className="text-slate-400 block mb-1">{isAr ? 'نقاط القوة' : 'Strong Subjects'}</span>
              <div className="flex flex-wrap gap-1">
                {profile.strongSubjects.map((s, i) => (
                  <span key={i} className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/20">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="py-1">
              <span className="text-slate-400 block mb-1">{isAr ? 'المواد المحتاجة تركيز' : 'Weak Subjects Focus'}</span>
              <div className="flex flex-wrap gap-1">
                {profile.weakSubjects.map((w, i) => (
                  <span key={i} className="rounded bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-300 border border-rose-500/20">
                    {w}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Privacy Guarantee Badge */}
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 flex items-start gap-2.5 text-xs text-emerald-300">
            <Shield className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
            <span>
              {isAr
                ? 'بياناتك ملكك بالكامل ولا يتم مشاركتها خارج بيئة تشغيل AI Studio.'
                : 'Zero-Knowledge Privacy: Stored strictly within your personal AI session.'}
            </span>
          </div>
        </div>

        {/* Right 2 Cols: Semantic Memory Fact Manager */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-indigo-400" />
              <h3 className="font-bold text-white text-sm sm:text-base">
                {isAr ? 'سجل الذواكر والأنماط الدلالية النشطة' : 'Active Semantic Memory Log'}
              </h3>
            </div>

            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isAr ? 'إضافة حقيقة' : 'Add Memory Fact'}</span>
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddMemory} className="rounded-xl border border-slate-700 bg-slate-800 p-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {isAr ? 'التصنيف' : 'Category'}
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-1.5 text-xs text-white"
                >
                  <option value="academic">Academic Goal</option>
                  <option value="preference">Preference</option>
                  <option value="career">Career Goal</option>
                  <option value="habit">Study Habit</option>
                  <option value="emotional">Emotional / Motivational</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {isAr ? 'الحقيقة التي تريد أن يتذكرها Campus' : 'Fact for Campus to remember'}
                </label>
                <input
                  type="text"
                  required
                  value={newFact}
                  onChange={(e) => setNewFact(e.target.value)}
                  placeholder="e.g. I prefer studying biostatistics using visual graphs rather than raw formulas..."
                  className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Save Fact
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {memories.map((mem) => {
              const badge = categoryBadges[mem.category] || categoryBadges['academic'];
              return (
                <div
                  key={mem.category + mem.id}
                  className="rounded-xl border border-slate-800 bg-slate-800/40 p-3.5 flex items-start justify-between gap-3 hover:border-slate-700 transition"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`rounded px-2 py-0.5 text-[10px] font-semibold border ${badge.color}`}>
                        {badge.label}
                      </span>
                      <span className="text-[11px] text-slate-400">• Confidence: {(mem.confidence * 100).toFixed(0)}%</span>
                      <span className="text-[11px] text-slate-400">• {mem.timestamp}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
                      "{mem.fact}"
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeleteMemory(mem.id)}
                    title="Delete Memory Fact"
                    className="text-slate-500 hover:text-rose-400 p-1 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
