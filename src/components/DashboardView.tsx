import React from 'react';
import {
  Coffee,
  Sparkles,
  Calendar,
  Clock,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Brain,
  Dna,
  Calculator,
  FileText,
  TrendingUp,
  Target,
  Zap,
} from 'lucide-react';
import { StudentProfile, CourseItem, TaskItem } from '../types/campus';

interface DashboardViewProps {
  profile: StudentProfile;
  courses: CourseItem[];
  tasks: TaskItem[];
  onToggleTask: (taskId: string) => void;
  onNavigateTab: (tabId: string) => void;
  onStartChatWithPrompt: (prompt: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  courses,
  tasks,
  onToggleTask,
  onNavigateTab,
  onStartChatWithPrompt,
}) => {
  const isAr = profile.language === 'ar';

  const upcomingExam = courses.reduce(
    (closest, curr) => (curr.daysUntilExam < closest.daysUntilExam ? curr : closest),
    courses[0]
  );

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Proactive Morning Briefing Hero */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 p-6 shadow-xl">
        <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute -left-12 -bottom-12 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
              <Coffee className="h-3.5 w-3.5 text-amber-400" />
              <span>{isAr ? 'التقرير الصباحي اليومي • Daily Briefing' : 'Daily Morning Briefing'}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {isAr ? `يا هلا يا نجم! صباح الفل والهمة ☕` : `Good day, ${profile.name}! ☕`}
            </h2>

            <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
              {isAr ? (
                <>
                  أنت في <span className="text-cyan-400 font-semibold">{profile.level}</span>، كلية الحاسبات والذكاء الاصطناعي.
                  فاضل <span className="text-amber-400 font-bold">{upcomingExam.daysUntilExam} أيام</span> على امتحان{' '}
                  <span className="text-white font-semibold">{upcomingExam.name}</span>. جهزتلك خطة تركيز الليلة دي لمدة 45 دقيقة عشان نرفع درجتك لـ A+!
                </>
              ) : (
                <>
                  You're in <span className="text-cyan-400 font-semibold">{profile.level}</span>. You have{' '}
                  <span className="text-amber-400 font-bold">{upcomingExam.daysUntilExam} days</span> until the{' '}
                  <span className="text-white font-semibold">{upcomingExam.code}</span> exam. Campus has queued a 45-min active recall sprint for you tonight!
                </>
              )}
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap sm:flex-col gap-2.5 w-full md:w-auto">
            <button
              onClick={() => onStartChatWithPrompt(isAr ? 'فاضل 4 أيام على امتحان الإحصاء الحيوي STAT202، اعملي خطة مراجعة ذكية 45 دقيقة الليلة دي.' : 'Create a 45-min high yield study plan for my upcoming STAT202 exam in 4 days.')}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 hover:from-indigo-500 hover:to-indigo-400 transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isAr ? 'جهّز خطة المراجعة' : 'Generate Revision Plan'}</span>
            </button>

            <button
              onClick={() => onNavigateTab('study')}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:bg-slate-800 transition"
            >
              <Clock className="h-4 w-4 text-cyan-400" />
              <span>{isAr ? 'بدء بومودورو (25 دقيقة)' : 'Start 25-min Pomodoro'}</span>
            </button>
          </div>
        </div>

        {/* Proactive Campus Suggestion Banner */}
        <div className="mt-5 rounded-xl border border-indigo-500/30 bg-indigo-900/30 p-3.5 flex items-start gap-3">
          <Brain className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-200">
            <span className="font-bold text-indigo-300">
              {isAr ? 'نصيحة Campus التفاعلية: ' : 'Campus Proactive Insight: '}
            </span>
            {isAr
              ? 'لاحظت إنك مأجل المسألة رقم 4 في شيت الإحصاء. فيها فكرة Bayesian update اللي بتكرر في الميدتيرم، تحب أشرحهالك ببساطة؟'
              : 'I noticed you left Problem Set 4 on Biostatistics pending. It covers Bayesian hypothesis updates, a frequent 15-mark exam question. Would you like a step-by-step breakdown?'}
            <button
              onClick={() => onStartChatWithPrompt(isAr ? 'اشرحلي مسألة Bayesian hypothesis testing في شيت الإحصاء ببساطة خطوة بخطوة يا نجم.' : 'Explain Bayesian hypothesis testing step-by-step for my biostatistics problem set.')}
              className="ml-2 inline-flex items-center gap-1 font-semibold text-indigo-400 hover:text-indigo-300 underline"
            >
              <span>{isAr ? 'اشرحهالي الآن' : 'Explain now'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: GPA Snapshot */}
        <div
          onClick={() => onNavigateTab('gpa')}
          className="cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/70 p-4 hover:border-indigo-500/50 hover:bg-slate-900 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">{isAr ? 'المعدل التراكمي CGPA' : 'Cumulative GPA'}</span>
            <Calculator className="h-4 w-4 text-indigo-400 group-hover:scale-110 transition" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">{profile.currentGpa.toFixed(2)}</span>
            <span className="text-xs text-slate-400">/ 4.00</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs text-emerald-400 font-medium">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>{isAr ? `الهدف: ${profile.targetGpa.toFixed(2)} (مرتبة شرف)` : `Target: ${profile.targetGpa.toFixed(2)}`}</span>
          </div>
        </div>

        {/* Metric 2: Next Critical Exam */}
        <div
          onClick={() => onNavigateTab('study')}
          className="cursor-pointer rounded-2xl border border-amber-500/30 bg-slate-900/70 p-4 hover:border-amber-500/60 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-300">{isAr ? 'أقرب امتحان قادم' : 'Next Major Exam'}</span>
            <AlertTriangle className="h-4 w-4 text-amber-400 group-hover:scale-110 transition" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-400">{upcomingExam.daysUntilExam}</span>
            <span className="text-xs text-slate-300">{isAr ? 'أيام متبقية' : 'days left'}</span>
          </div>
          <div className="mt-2 text-xs text-slate-400 truncate">
            {upcomingExam.code}: {upcomingExam.name}
          </div>
        </div>

        {/* Metric 3: Study Streak */}
        <div
          onClick={() => onNavigateTab('twin')}
          className="cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/70 p-4 hover:border-cyan-500/50 hover:bg-slate-900 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">{isAr ? 'ستريك المذاكرة' : 'Study Streak'}</span>
            <Flame className="h-4 w-4 text-amber-400 fill-amber-400 group-hover:scale-110 transition" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">{profile.studyStreakDays}</span>
            <span className="text-xs text-slate-400">{isAr ? 'يوم متواصل' : 'days active'}</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs text-cyan-400 font-medium">
            <Zap className="h-3.5 w-3.5" />
            <span>{isAr ? 'درع الحماية مفعّل 🔥' : 'Streak Shield Active'}</span>
          </div>
        </div>

        {/* Metric 4: Bioscience & Research Readiness */}
        <div
          onClick={() => onNavigateTab('science')}
          className="cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/70 p-4 hover:border-emerald-500/50 hover:bg-slate-900 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">{isAr ? 'جاهزية البحث العلمي' : 'Research Scout'}</span>
            <Dna className="h-4 w-4 text-emerald-400 group-hover:scale-110 transition" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400">84%</span>
            <span className="text-xs text-slate-400">{isAr ? 'توافق المنح' : 'Internship Match'}</span>
          </div>
          <div className="mt-2 text-xs text-slate-400 truncate">
            AlphaFold 3 & DeepMind Bio
          </div>
        </div>
      </div>

      {/* 3. Quick Action Chips */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {isAr ? 'إجراءات الذكاء الاصطناعي السريعة' : 'Quick AI Studio Actions'}
        </h3>
        <div className="flex flex-wrap gap-2">
          {[
            {
              label: isAr ? '📚 خطة مذاكرة للأسبوع' : '📚 Weekly Study Plan',
              prompt: isAr ? 'اعملي جدول مذاكرة متوازن للأسبوع ده، يركز على الإحصاء والخوارزميات.' : 'Create a balanced study schedule for this week focusing on Biostatistics and Algorithms.',
            },
            {
              label: isAr ? '🧬 فحص بروتين TP53 بـ AlphaFold' : '🧬 Inspect TP53 with AlphaFold',
              prompt: isAr ? 'اشرحلي درجات ثقة pLDDT لبروتين TP53 وأهميته كـ Tumor Suppressor.' : 'Explain the pLDDT confidence scores for TP53 and its role as a tumor suppressor.',
            },
            {
              label: isAr ? '🎯 محاكاة الـ GPA لترم التخرج' : '🎯 Simulate Graduation GPA',
              prompt: isAr ? 'احسبلي السيناريوهات الممكنة عشان أرفع الـ GPA بتاعي لـ 3.85 قبل التخرج.' : 'Simulate the scenarios needed to raise my GPA to 3.85 before graduation.',
            },
            {
              label: isAr ? '💼 تقييم CV تدريب الصيف' : '💼 Evaluate CV for Summer Internship',
              prompt: isAr ? 'حلل مؤهلاتي الحالية وقدمني لمنحة صيفية في الذكاء الاصطناعي الحيوي.' : 'Analyze my qualifications for a summer AI in computational biology internship.',
            },
          ].map((chip, idx) => (
            <button
              key={idx}
              onClick={() => onStartChatWithPrompt(chip.prompt)}
              className="rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-indigo-500 hover:bg-slate-800 hover:text-white transition"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Two Columns: Active Courses + Tasks Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Active Courses */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-400" />
              <h3 className="font-bold text-white text-sm">
                {isAr ? 'المقررات الدراسية الحالية' : 'Active Semester Courses'}
              </h3>
            </div>
            <button
              onClick={() => onNavigateTab('gpa')}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
            >
              {isAr ? 'عرض المعدلات والتفاصيل' : 'View Grades & Calculator'}
            </button>
          </div>

          <div className="space-y-3">
            {courses.map((course) => (
              <div
                key={course.id}
                className="rounded-xl border border-slate-800/80 bg-slate-800/40 p-3.5 hover:border-slate-700 transition space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">{course.code}</span>
                      <span className="text-xs text-slate-400 truncate max-w-[200px] sm:max-w-xs">{course.name}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{course.instructor} • {course.credits} Credits</div>
                  </div>

                  <div className="text-right">
                    <span className="inline-block rounded-md bg-indigo-500/20 px-2 py-0.5 text-xs font-bold text-indigo-300 border border-indigo-500/30">
                      {course.currentGrade} ({course.numericScore}%)
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/60">
                  <span className="text-slate-400">
                    {isAr ? 'الميدتيرم:' : 'Midterm:'} <strong className="text-slate-200">{course.nextExam}</strong>
                  </span>
                  <span className={`font-semibold ${course.daysUntilExam <= 4 ? 'text-amber-400' : 'text-slate-400'}`}>
                    {course.daysUntilExam} {isAr ? 'أيام متبقية' : 'days away'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Urgent Tasks & Assignments */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-cyan-400" />
              <h3 className="font-bold text-white text-sm">
                {isAr ? 'المهام والتكليفات القادمة' : 'Pending Tasks & Assignments'}
              </h3>
            </div>
            <button
              onClick={() => onStartChatWithPrompt(isAr ? 'ساعدني أخلص التكليف المستعجل في مادة الإحصاء' : 'Help me complete my pending Biostatistics assignment')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              {isAr ? 'طلب مساعدة Campus' : 'Ask Campus to Help'}
            </button>
          </div>

          <div className="space-y-2.5">
            {tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => onToggleTask(task.id)}
                className={`cursor-pointer rounded-xl border p-3 flex items-center justify-between gap-3 transition ${
                  task.completed
                    ? 'border-slate-800/40 bg-slate-900/30 opacity-60'
                    : task.isUrgent
                    ? 'border-amber-500/40 bg-amber-500/5 hover:border-amber-500/70'
                    : 'border-slate-800 bg-slate-800/40 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500 pointer-events-none"
                  />
                  <div>
                    <p className={`text-xs sm:text-sm font-medium ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                      <span className="font-semibold text-indigo-400">{task.courseCode}</span>
                      <span>•</span>
                      <span>{task.dueDate}</span>
                      <span>•</span>
                      <span>~{task.estimatedMinutes} min</span>
                    </div>
                  </div>
                </div>

                {task.isUrgent && !task.completed && (
                  <span className="shrink-0 rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/30">
                    {isAr ? 'عاجل' : 'Urgent'}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
