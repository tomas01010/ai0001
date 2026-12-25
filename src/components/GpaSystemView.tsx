import React, { useState } from 'react';
import {
  Calculator,
  TrendingUp,
  Award,
  Sparkles,
  Info,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { StudentProfile, CourseItem } from '../types/campus';

interface GpaSystemViewProps {
  profile: StudentProfile;
  courses: CourseItem[];
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
  onAskCampusGpaStrategy?: (strategyQuery: string) => void;
}

const GRADE_POINTS: Record<string, number> = {
  'A+': 4.0,
  'A': 4.0,
  'A-': 3.7,
  'B+': 3.3,
  'B': 3.0,
  'B-': 2.7,
  'C+': 2.3,
  'C': 2.0,
  'C-': 1.7,
  'D+': 1.3,
  'D': 1.0,
  'F': 0.0,
};

export const GpaSystemView: React.FC<GpaSystemViewProps> = ({
  profile,
  courses,
  onAskCampusGpaStrategy,
}) => {
  const isAr = profile.language === 'ar';

  // Simulated grades state
  const [simulatedGrades, setSimulatedGrades] = useState<Record<string, string>>({
    c1: 'A',
    c2: 'A+',
    c3: 'A', // student aims for A to boost
    c4: 'A-',
  });

  // Calculate Semester GPA based on simulated grades
  let totalSemesterPoints = 0;
  let totalSemesterCredits = 0;

  courses.forEach((course) => {
    const grade = simulatedGrades[course.id] || course.currentGrade;
    const points = GRADE_POINTS[grade] ?? 3.0;
    totalSemesterPoints += points * course.credits;
    totalSemesterCredits += course.credits;
  });

  const semesterGpa = totalSemesterCredits > 0 ? totalSemesterPoints / totalSemesterCredits : 0;

  // Calculate Projected Cumulative GPA
  // Previous: profile.totalCredits @ profile.currentGpa
  const previousPoints = profile.totalCredits * profile.currentGpa;
  const newTotalCredits = profile.totalCredits + totalSemesterCredits;
  const projectedCgpa = (previousPoints + totalSemesterPoints) / newTotalCredits;

  const handleGradeChange = (courseId: string, grade: string) => {
    setSimulatedGrades((prev) => ({ ...prev, [courseId]: grade }));
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Card */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
              <Calculator className="h-3.5 w-3.5 text-indigo-400" />
              <span>{isAr ? 'نظام هندسة الـ GPA • Strategic GPA Architect' : 'Strategic GPA Architect'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              {isAr ? 'حاسبة ومحاكي المعدل التراكمي والتخرج' : 'Interactive GPA Simulator & Honors Forecast'}
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm text-slate-300">
              {isAr
                ? 'جرب سيناريوهات درجاتك في المواد وشوف تأثير كل درجة على الـ CGPA التراكمي وترتيب مرتبة الشرف.'
                : 'Simulate course letter grades to project their real-time impact on your semester GPA and cumulative graduation honors.'}
            </p>
          </div>

          <div className="flex gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 text-center">
              <div className="text-xs text-slate-400 font-semibold">{isAr ? 'المعدل الحالي' : 'Current CGPA'}</div>
              <div className="text-2xl font-extrabold text-white mt-1">{profile.currentGpa.toFixed(2)}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{profile.totalCredits} Credits</div>
            </div>

            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
              <div className="text-xs text-emerald-300 font-semibold">{isAr ? 'المعدل المتوقع' : 'Projected CGPA'}</div>
              <div className="text-2xl font-extrabold text-emerald-400 mt-1">{projectedCgpa.toFixed(2)}</div>
              <div className="text-[10px] text-emerald-300 mt-0.5">+{ (projectedCgpa - profile.currentGpa).toFixed(2) } Boost</div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Semester Course Grade Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Course Simulator Table */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm sm:text-base">
              {isAr ? 'محاكاة درجات مواد الترم الحالي (Fall 2026)' : 'Active Semester Course Simulator'}
            </h3>
            <span className="text-xs text-indigo-400 font-semibold">
              Semester GPA: {semesterGpa.toFixed(2)} / 4.00
            </span>
          </div>

          <div className="space-y-3">
            {courses.map((course) => {
              const currentSim = simulatedGrades[course.id] || course.currentGrade;
              const points = GRADE_POINTS[currentSim] ?? 3.0;

              return (
                <div
                  key={course.id}
                  className="rounded-xl border border-slate-800 bg-slate-800/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-700 transition"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">{course.code}</span>
                      <span className="text-xs text-slate-300">{course.name}</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {course.credits} Credits • Instructor: {course.instructor}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs text-slate-400">{points.toFixed(1)} Pts</div>
                    </div>

                    <select
                      value={currentSim}
                      onChange={(e) => handleGradeChange(course.id, e.target.value)}
                      className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-indigo-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {Object.keys(GRADE_POINTS).map((grd) => (
                        <option key={grd} value={grd}>
                          {grd} ({GRADE_POINTS[grd].toFixed(1)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: AI Strategic Advice & Target Tracker */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span>{isAr ? 'استراتيجية Campus الأكاديمية' : 'Campus GPA Advisor Strategy'}</span>
            </h4>

            <div className="rounded-xl border border-indigo-500/20 bg-indigo-950/30 p-3.5 text-xs text-slate-200 leading-relaxed space-y-2">
              <p>
                {isAr
                  ? '🎯 يا نجم: عشان توصل للـ Target بتاعك (3.85)، أهم مادة عندك هي الإحصاء الحيوي STAT202 لأن درجتك الحالية فيها B+. لو رفعتها لـ A، التراكمي هيقفز لـ 3.72+ مباشرة!'
                  : '🎯 Strategy: Raising STAT202 from B+ to an A yields the highest single-semester leverage (+0.07 CGPA). Your algorithms grade is already at an A.'}
              </p>
              <div className="pt-2 border-t border-slate-800/80 flex items-center gap-1.5 text-emerald-400 font-semibold">
                <CheckCircle className="h-3.5 w-3.5" />
                <span>{isAr ? 'المسار متوافق مع مرتبة الشرف الأولى' : 'First Class Honors Trajectory'}</span>
              </div>
            </div>

            <button
              onClick={() =>
                onAskCampusGpaStrategy?.(
                  `احسبلي سيناريو مفصل للـ GPA بتاعي عشان أوصل لـ ${profile.targetGpa} قبل التخرج، مع توزيع ساعات المواد المتبقية.`
                )
              }
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/30 hover:from-indigo-500 hover:to-indigo-400 transition"
            >
              <Calculator className="h-4 w-4" />
              <span>{isAr ? 'استشارة وكيل الـ GPA في الشات' : 'Consult GPA Agent in Chat'}</span>
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3 text-xs">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider text-slate-400">
              {isAr ? 'متطلبات التخرج' : 'Graduation Metrics'}
            </h4>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">{isAr ? 'الساعات المنجزة' : 'Credits Completed'}</span>
              <span className="font-semibold text-white">{profile.totalCredits} / 132 Credits</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">{isAr ? 'الساعات المتبقية' : 'Remaining Credits'}</span>
              <span className="font-semibold text-cyan-400">54 Credits (~3 Semesters)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">{isAr ? 'الحد الأدنى لمرتبة الشرف' : 'Honors Cutoff'}</span>
              <span className="font-semibold text-amber-400">3.65 CGPA</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
