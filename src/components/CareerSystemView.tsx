import React from 'react';
import {
  Briefcase,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  Clock,
  Target,
  FileText,
  Building,
  Award,
  ExternalLink,
} from 'lucide-react';
import { StudentProfile } from '../types/campus';
import { CAREER_ROADMAP_AI_BIO } from '../data/campusDefaults';

interface CareerSystemViewProps {
  profile: StudentProfile;
  onAskCareerCoach?: (prompt: string) => void;
}

export const CareerSystemView: React.FC<CareerSystemViewProps> = ({
  profile,
  onAskCareerCoach,
}) => {
  const isAr = profile.language === 'ar';
  const roadmap = CAREER_ROADMAP_AI_BIO;

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Header */}
      <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
              <Briefcase className="h-3.5 w-3.5 text-cyan-400" />
              <span>{isAr ? 'نظام المسار المهني والتدريب • Career OS' : 'Career & Internship Operating System'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
              {roadmap.title}
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm text-slate-300 mt-1">
              {isAr
                ? 'خارطة طريق مخصصة تدمج بين موادك الجامعية الحالية ومشاريعك العملية لتجهيزك للتدريب الصيفي في كبرى شركات ومختبرات الذكاء الاصطناعي.'
                : 'Personalized roadmap bridging your university coursework with real-world research projects for top AI and biotech research internships.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-center">
              <div className="text-xs text-cyan-300 font-semibold">{isAr ? 'نسبة الجاهزية' : 'Readiness Match'}</div>
              <div className="text-3xl font-extrabold text-cyan-400 mt-1">{roadmap.matchScore}%</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Top 5% Cohort</div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Skills Mastery Matrix + Projects & Target Companies */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Skills Breakdown */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-cyan-400" />
              <h3 className="font-bold text-white text-sm sm:text-base">
                {isAr ? 'مصفوفة إتقان المهارات المطلوبة' : 'Core Skills Proficiency Matrix'}
              </h3>
            </div>
            <span className="text-xs text-slate-400 font-semibold">Target: {roadmap.targetRole}</span>
          </div>

          <div className="space-y-4">
            {roadmap.skills.map((skill, sIdx) => (
              <div key={sIdx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-200">{skill.name}</span>
                    <span
                      className={`rounded px-1.5 py-0.2 text-[10px] font-semibold ${
                        skill.status === 'Mastered'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : skill.status === 'In Progress'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {skill.status}
                    </span>
                  </div>
                  <span className="font-mono text-cyan-400 font-semibold">{skill.level}%</span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      skill.level >= 80 ? 'bg-gradient-to-r from-cyan-500 to-indigo-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${skill.level}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Recommended Portfolio Projects */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {isAr ? 'مشاريع عملية مقترحة للـ Portfolio والـ GitHub' : 'High-Impact Portfolio Projects to Build'}
            </h4>
            <div className="space-y-2">
              {roadmap.recommendedProjects.map((proj, pIdx) => (
                <div
                  key={pIdx}
                  className="rounded-xl border border-slate-800 bg-slate-800/40 p-3 flex items-start gap-2.5 text-xs sm:text-sm text-slate-300"
                >
                  <Award className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{proj}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Target Companies & CV Consultation */}
        <div className="space-y-5">
          {/* Target Companies */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Building className="h-4 w-4 text-cyan-400" />
              <span>{isAr ? 'الشركات والمختبرات المستهدفة' : 'Target Labs & Companies'}</span>
            </h4>

            <div className="space-y-2">
              {roadmap.targetCompanies.map((comp, cIdx) => (
                <div
                  key={cIdx}
                  className="rounded-xl border border-slate-800 bg-slate-800/50 p-2.5 flex items-center justify-between text-xs text-slate-200"
                >
                  <span className="font-semibold">{comp}</span>
                  <span className="text-[10px] text-cyan-400 font-mono">Summer 2027</span>
                </div>
              ))}
            </div>

            <button
              onClick={() =>
                onAskCareerCoach?.(
                  `يا كابتن، حلل الـ CV بتاعي ورشحلي إيه النقاط اللي محتاج أضيفها في الـ GitHub عشان أكون منافس قوي لتدريب Google DeepMind في الـ Computational Biology.`
                )
              }
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 py-2.5 text-xs font-semibold text-white shadow-md shadow-cyan-600/30 hover:from-cyan-500 hover:to-indigo-500 transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isAr ? 'مراجعة الـ CV مع وكيل المهن في الشات' : 'Review CV with Career Agent'}</span>
            </button>
          </div>

          {/* Quick CV Tips Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3 text-xs text-slate-300">
            <div className="font-bold text-white uppercase tracking-wider text-[11px] text-slate-400">
              {isAr ? 'نصيحة سريعة للـ CV' : 'ATS Resume Insight'}
            </div>
            <p className="leading-relaxed">
              {isAr
                ? 'ركز دايماً على ذكر مشاريع حقيقية استخدمت فيها نماذج حيوية مثل AlphaFold 3 أو PyTorch مع رابط GitHub مباشر وStar count.'
                : 'Highlight quantifiable accomplishments in your research bullet points (e.g., "Parsed 50,000 PDB structures with 3x speedup using NumPy & C++ bindings").'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
