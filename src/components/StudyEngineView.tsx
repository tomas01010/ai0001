import React, { useState, useEffect, useRef } from 'react';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  BookOpen,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Plus,
  Zap,
} from 'lucide-react';
import { Flashcard, StudentProfile } from '../types/campus';

interface StudyEngineViewProps {
  profile: StudentProfile;
  flashcards: Flashcard[];
  setFlashcards: React.Dispatch<React.SetStateAction<Flashcard[]>>;
  onAskStudyPlanner?: (query: string) => void;
}

export const StudyEngineView: React.FC<StudyEngineViewProps> = ({
  profile,
  flashcards,
  setFlashcards,
  onAskStudyPlanner,
}) => {
  const isAr = profile.language === 'ar';

  // Pomodoro state
  const [timerMode, setTimerMode] = useState<'focus' | 'break'>('focus');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [pomodoroCount, setPomodoroCount] = useState(3);

  // Flashcards state
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [showAddCard, setShowAddCard] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newCourse, setNewCourse] = useState('BIO304');

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Pomodoro ticking effect
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsRunning(false);
            if (timerMode === 'focus') {
              setPomodoroCount((c) => c + 1);
              setTimerMode('break');
              return 5 * 60;
            } else {
              setTimerMode('focus');
              return 25 * 60;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timerMode]);

  const toggleTimer = () => setIsRunning(!isRunning);

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(timerMode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const switchMode = (mode: 'focus' | 'break') => {
    setIsRunning(false);
    setTimerMode(mode);
    setTimeLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Flashcard actions
  const currentCard = flashcards[currentCardIdx] || flashcards[0];

  const handleNextCard = () => {
    setIsFlipped(false);
    setCurrentCardIdx((prev) => (prev + 1) % flashcards.length);
  };

  const handleMarkMastered = () => {
    if (currentCard && !masteredIds.includes(currentCard.id)) {
      setMasteredIds((prev) => [...prev, currentCard.id]);
    }
    handleNextCard();
  };

  const handleAddFlashcard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion || !newAnswer) return;

    const newFc: Flashcard = {
      id: `fc-${Date.now()}`,
      course: newCourse,
      question: newQuestion,
      answer: newAnswer,
      difficulty: 'Medium',
    };

    setFlashcards((prev) => [newFc, ...prev]);
    setShowAddCard(false);
    setNewQuestion('');
    setNewAnswer('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-slate-900 via-purple-950/50 to-slate-900 p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-300">
              <Zap className="h-3.5 w-3.5 text-purple-400" />
              <span>{isAr ? 'محرك علوم التعلم • Learning Science Engine' : 'Active Recall & Spaced Repetition Engine'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
              {isAr ? 'جلسات البومودورو وكروت الاسترجاع النشط' : 'Pomodoro Focus Sprints & Active Recall Deck'}
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm text-slate-300 mt-1">
              {isAr
                ? 'استخدم تقنية فاينمان، ودورات التركيز 25 دقيقة، واسترجاع المعلومات الفعّال قبل امتحانات الأسبوع القادم.'
                : 'Boost retention by 300% using timed focus blocks and active self-testing flashcards.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-3.5 py-2 text-xs font-semibold text-purple-300">
              Completed Today: {pomodoroCount} Sprints 🔥
            </span>
          </div>
        </div>
      </div>

      {/* Grid: Pomodoro Focus Timer + Active Recall Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Pomodoro Timer */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 flex flex-col items-center justify-between space-y-6 text-center">
          <div className="flex items-center gap-2">
            <button
              onClick={() => switchMode('focus')}
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition ${
                timerMode === 'focus'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {isAr ? 'جلسة تركيز (25 دقيقة)' : 'Focus Block (25 min)'}
            </button>
            <button
              onClick={() => switchMode('break')}
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition ${
                timerMode === 'break'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {isAr ? 'استراحة سريعة (5 دقائق)' : 'Short Break (5 min)'}
            </button>
          </div>

          {/* Big Digital Display */}
          <div className="relative flex h-52 w-52 items-center justify-center rounded-full border-4 border-purple-500/30 bg-purple-950/20 shadow-2xl">
            <div className="space-y-1">
              <span className="text-5xl font-extrabold tracking-tight text-white font-mono">
                {formatTime(timeLeft)}
              </span>
              <p className="text-xs font-medium text-purple-300 uppercase tracking-widest">
                {timerMode === 'focus' ? (isAr ? 'وقت المذاكرة' : 'Deep Work') : (isAr ? 'استراحة' : 'Rest')}
              </p>
            </div>
          </div>

          {/* Timer Controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTimer}
              className="flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-purple-600/30 hover:bg-purple-500 transition"
            >
              {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{isRunning ? (isAr ? 'إيقاف مؤقت' : 'Pause') : (isAr ? 'بدء التركيز' : 'Start Focus')}</span>
            </button>

            <button
              onClick={resetTimer}
              className="rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-slate-300 hover:bg-slate-700 transition"
              title="Reset Timer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <p className="text-xs text-slate-400">
            {isAr
              ? 'نصيحة: ابعد الموبايل وركز على مادة واحدة بس في الـ 25 دقيقة.'
              : 'Science tip: Close extra browser tabs and focus on a single chapter during this sprint.'}
          </p>
        </div>

        {/* Right: Active Recall Flashcards */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-cyan-400" />
              <h3 className="font-bold text-white text-sm">
                {isAr ? 'كروت الاسترجاع النشط (Active Recall)' : 'Active Recall Flashcards'}
              </h3>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">
                Card {currentCardIdx + 1} of {flashcards.length}
              </span>
              <button
                onClick={() => setShowAddCard(!showAddCard)}
                className="rounded-lg border border-slate-700 bg-slate-800 p-1 text-slate-300 hover:text-white"
                title="Add new flashcard"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Add Card Form inline */}
          {showAddCard && (
            <form onSubmit={handleAddFlashcard} className="rounded-xl border border-slate-700 bg-slate-800 p-3 space-y-2">
              <input
                type="text"
                required
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="Question (e.g. What is AlphaFold PAE?)..."
                className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-1.5 text-xs text-white"
              />
              <textarea
                rows={2}
                required
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
                placeholder="Answer / Key explanation..."
                className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-1.5 text-xs text-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCard(false)}
                  className="text-xs text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white"
                >
                  Add Card
                </button>
              </div>
            </form>
          )}

          {/* The Flip Card */}
          {currentCard && (
            <div
              onClick={() => setIsFlipped(!isFlipped)}
              className="cursor-pointer min-h-[180px] rounded-2xl border border-indigo-500/40 bg-slate-800/80 p-6 flex flex-col justify-between hover:border-indigo-500 transition shadow-lg relative group"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-cyan-400">{currentCard.course}</span>
                <span className="text-slate-400 text-[11px]">{isFlipped ? (isAr ? 'الإجابة النموذجية' : 'Verified Answer') : (isAr ? 'السؤال (اضغط للكشف)' : 'Question (Click to flip)')}</span>
              </div>

              <div className="my-auto py-2">
                {isFlipped ? (
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
                    {currentCard.answer}
                  </p>
                ) : (
                  <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                    {currentCard.question}
                  </h4>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-700/60">
                <span>{isFlipped ? 'Tap to see question' : 'Tap to reveal answer'}</span>
                {masteredIds.includes(currentCard.id) && (
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Mastered
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons for Card */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              onClick={handleNextCard}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700 transition"
            >
              <XCircle className="h-4 w-4 text-amber-400" />
              <span>{isAr ? 'مراجعة لاحقاً' : 'Review Later'}</span>
            </button>

            <button
              onClick={handleMarkMastered}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-600/90 py-2.5 text-xs font-semibold text-white hover:bg-emerald-600 transition shadow-md shadow-emerald-600/20"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isAr ? 'حفظتها خلاص! (+25 XP)' : 'Got it! (+25 XP)'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
