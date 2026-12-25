import React from 'react';
import {
  Sparkles,
  Flame,
  Award,
  BookOpen,
  MessageSquare,
  Dna,
  FolderGit2,
  Calculator,
  Timer,
  Briefcase,
  UserCheck,
  Globe,
  Smile,
} from 'lucide-react';
import { StudentProfile, PersonalityMode } from '../types/campus';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  profile: StudentProfile;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  profile,
  setProfile,
}) => {
  const tabs = [
    { id: 'dashboard', labelAr: 'الرئيسية', labelEn: 'Dashboard', icon: BookOpen },
    { id: 'chat', labelAr: 'شات Campus', labelEn: 'AI Chat', icon: MessageSquare, badge: 'Gemini' },
    { id: 'science', labelAr: 'مستكشف العلوم', labelEn: 'Bioscience', icon: Dna, badge: 'AlphaFold' },
    { id: 'second_brain', labelAr: 'العقل الثاني', labelEn: 'Second Brain', icon: FolderGit2 },
    { id: 'gpa', labelAr: 'نظام الـ GPA', labelEn: 'GPA Architect', icon: Calculator },
    { id: 'study', labelAr: 'محرك المذاكرة', labelEn: 'Study Engine', icon: Timer },
    { id: 'career', labelAr: 'المسار المهني', labelEn: 'Career OS', icon: Briefcase },
    { id: 'twin', labelAr: 'التوأم الرقمي', labelEn: 'Digital Twin', icon: UserCheck },
  ];

  const personalityLabels: Record<PersonalityMode, { ar: string; en: string; emoji: string }> = {
    egyptian_friend: { ar: 'صاحبك المصري (يا نجم)', en: 'Egyptian Friend Mode', emoji: '🇪🇬' },
    mentor: { ar: 'المرشد الأكاديمي', en: 'Academic Mentor', emoji: '🎓' },
    coach: { ar: 'مدرب الامتحانات', en: 'Exam Coach', emoji: '🏆' },
    professional: { ar: 'وضع احترافي', en: 'Professional', emoji: '💼' },
  };

  const handlePersonalityChange = (mode: PersonalityMode) => {
    setProfile((prev) => ({ ...prev, personalityMode: mode }));
    // Persist to server
    fetch('/api/student/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ personalityMode: mode }),
    }).catch(() => {});
  };

  const toggleLanguage = () => {
    const nextLang = profile.language === 'ar' ? 'en' : 'ar';
    setProfile((prev) => ({ ...prev, language: nextLang }));
    fetch('/api/student/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: nextLang }),
    }).catch(() => {});
  };

  const isAr = profile.language === 'ar';

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-[#0F172A]/90 backdrop-blur-md">
      {/* Top Banner: Branding + Student Status + Personality */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Logo & Campus Name */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/20">
            <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#0F172A]">
              <Sparkles className="h-5 w-5 text-cyan-400 animate-pulse" />
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-[#0F172A]" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white font-['Inter']">
                Campus<span className="text-indigo-400">Brew</span>
                <span className="ml-1 rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300 border border-indigo-500/30">
                  AI OS
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              {isAr ? 'الرفيق الذكي والـ Student Operating System' : 'The AI Best Friend & Student Operating System'}
            </p>
          </div>
        </div>

        {/* Center: Student Stats (Streak & XP) */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Study Streak */}
          <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300 shadow-sm">
            <Flame className="h-4 w-4 text-amber-400 fill-amber-400 animate-bounce" />
            <span>{profile.studyStreakDays} {isAr ? 'يوم ستريك 🔥' : 'Day Streak 🔥'}</span>
          </div>

          {/* Student Level & XP */}
          <div className="flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300">
            <Award className="h-4 w-4 text-cyan-400" />
            <span>Lvl {profile.levelNumber}</span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-300">{profile.xpPoints.toLocaleString()} XP</span>
          </div>
        </div>

        {/* Right: Personality Selector + Language Toggle + Profile Avatar */}
        <div className="flex items-center gap-2">
          {/* Personality Selector */}
          <div className="relative group">
            <button
              title="Personality Engine"
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-indigo-500/50 hover:bg-slate-800 transition"
            >
              <Smile className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden md:inline">
                {personalityLabels[profile.personalityMode].emoji} {isAr ? personalityLabels[profile.personalityMode].ar : personalityLabels[profile.personalityMode].en}
              </span>
              <span className="md:hidden">
                {personalityLabels[profile.personalityMode].emoji}
              </span>
            </button>

            {/* Dropdown on hover/focus */}
            <div className="absolute right-0 top-full mt-1.5 hidden w-56 rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-xl shadow-black/50 group-hover:block group-focus-within:block z-50">
              <div className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                {isAr ? 'شخصية Campus' : 'Personality Mode'}
              </div>
              {(Object.keys(personalityLabels) as PersonalityMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => handlePersonalityChange(mode)}
                  className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs text-left transition ${
                    profile.personalityMode === mode
                      ? 'bg-indigo-600/30 text-indigo-300 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{personalityLabels[mode].emoji}</span>
                    <span>{isAr ? personalityLabels[mode].ar : personalityLabels[mode].en}</span>
                  </span>
                  {profile.personalityMode === mode && <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            title="Toggle Arabic / English"
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            <span>{profile.language === 'ar' ? 'EN' : 'عربي'}</span>
          </button>

          {/* Student Profile Quick Avatar */}
          <div className="flex items-center gap-2 pl-1 border-l border-slate-800">
            <img
              src={profile.avatar}
              alt={profile.name}
              className="h-7 w-7 rounded-full border border-indigo-500/50 object-cover"
            />
            <div className="hidden lg:block text-left text-xs">
              <div className="font-semibold text-white leading-tight">{profile.name}</div>
              <div className="text-[10px] text-slate-400">GPA {profile.currentGpa.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Tabs Bar */}
      <div className="mx-auto max-w-7xl overflow-x-auto px-4 sm:px-6 scrollbar-none">
        <nav className="flex space-x-1 sm:space-x-2 py-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{isAr ? tab.labelAr : tab.labelEn}</span>
                {tab.badge && (
                  <span
                    className={`rounded px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
