import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { ChatView } from './components/ChatView';
import { ScienceWorkbenchView } from './components/ScienceWorkbenchView';
import { SecondBrainView } from './components/SecondBrainView';
import { GpaSystemView } from './components/GpaSystemView';
import { StudyEngineView } from './components/StudyEngineView';
import { CareerSystemView } from './components/CareerSystemView';
import { DigitalTwinMemoryView } from './components/DigitalTwinMemoryView';
import {
  StudentProfile,
  MemoryItem,
  CourseItem,
  TaskItem,
  DocumentItem,
  Flashcard,
  ChatMessage,
} from './types/campus';
import {
  INITIAL_STUDENT_PROFILE,
  INITIAL_MEMORIES,
  INITIAL_COURSES,
  INITIAL_TASKS,
  INITIAL_DOCUMENTS,
  INITIAL_FLASHCARDS,
} from './data/campusDefaults';
import { Sparkles, Shield, Heart, Coffee } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [profile, setProfile] = useState<StudentProfile>(INITIAL_STUDENT_PROFILE);
  const [memories, setMemories] = useState<MemoryItem[]>(INITIAL_MEMORIES);
  const [courses, setCourses] = useState<CourseItem[]>(INITIAL_COURSES);
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [flashcards, setFlashcards] = useState<Flashcard[]>(INITIAL_FLASHCARDS);

  // Chat messages state (with welcome message tailored to Egyptian friend mode)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'يا هلا يا نجم! معاك CampusBrew AI — رفيقك في الجامعة وسندك الدراسي ☕\n\nأنا جاهز أساعدك في:\n- تنظيم خطة مذاكرة لامتحان الإحصاء الحيوي (STAT202) اللي فاضل عليه 4 أيام.\n- فحص بنية البروتينات بـ AlphaFold 3 وتحليل درجات ثقة pLDDT.\n- محاكاة معدل الـ GPA عشان نرفع التراكمي لـ 3.85.\n- مراجعة الـ CV وتجهيزك لتدريب Google DeepMind الصيفي.\n\nقولي تحب نبدأ بإيه يا بطل؟ 🔥',
      timestamp: 'Just now',
      agentRole: 'academic_agent',
      modelUsed: 'gemini-3.8-flash',
    },
  ]);

  const [initialChatPrompt, setInitialChatPrompt] = useState<string>('');

  // Fetch initial profile from server if available
  useEffect(() => {
    fetch('/api/student/dashboard')
      .then((res) => res.json())
      .then((data) => {
        if (data.profile) setProfile(data.profile);
        if (data.courses) setCourses(data.courses);
        if (data.tasks) setTasks(data.tasks);
        if (data.documents) setDocuments(data.documents);
        if (data.memories) setMemories(data.memories);
      })
      .catch((err) => console.warn('Using local initial data:', err));
  }, []);

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
    fetch('/api/student/tasks/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskId }),
    }).catch(() => {});
  };

  const handleStartChatWithPrompt = (prompt: string) => {
    setInitialChatPrompt(prompt);
    setActiveTab('chat');
  };

  const handleAddGeneratedFlashcards = (newCards: Flashcard[]) => {
    setFlashcards((prev) => [...newCards, ...prev]);
  };

  const isAr = profile.language === 'ar';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col font-['Inter','Cairo',sans-serif] selection:bg-indigo-500 selection:text-white"
    >
      {/* Sticky Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profile={profile}
        setProfile={setProfile}
      />

      {/* Main View Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            profile={profile}
            courses={courses}
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onNavigateTab={setActiveTab}
            onStartChatWithPrompt={handleStartChatWithPrompt}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            messages={chatMessages}
            setMessages={setChatMessages}
            profile={profile}
            initialPrompt={initialChatPrompt}
            onClearInitialPrompt={() => setInitialChatPrompt('')}
          />
        )}

        {activeTab === 'science' && (
          <ScienceWorkbenchView
            profile={profile}
            onAskCampusAboutProtein={handleStartChatWithPrompt}
          />
        )}

        {activeTab === 'second_brain' && (
          <SecondBrainView
            documents={documents}
            setDocuments={setDocuments}
            profile={profile}
            onAddGeneratedFlashcards={handleAddGeneratedFlashcards}
          />
        )}

        {activeTab === 'gpa' && (
          <GpaSystemView
            profile={profile}
            courses={courses}
            setProfile={setProfile}
            onAskCampusGpaStrategy={handleStartChatWithPrompt}
          />
        )}

        {activeTab === 'study' && (
          <StudyEngineView
            profile={profile}
            flashcards={flashcards}
            setFlashcards={setFlashcards}
            onAskStudyPlanner={handleStartChatWithPrompt}
          />
        )}

        {activeTab === 'career' && (
          <CareerSystemView
            profile={profile}
            onAskCareerCoach={handleStartChatWithPrompt}
          />
        )}

        {activeTab === 'twin' && (
          <DigitalTwinMemoryView
            profile={profile}
            setProfile={setProfile}
            memories={memories}
            setMemories={setMemories}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="w-full bg-[#0F172A]/90 border-t border-slate-800 py-6 px-4 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600/30 text-indigo-400 border border-indigo-500/40 font-bold text-xs">
              ☕
            </span>
            <div>
              <span className="font-bold text-slate-200">CampusBrew AI</span>
              <span className="mx-1.5">•</span>
              <span>{isAr ? 'الرفيق الذكي ونظام تشغيل الطالب الجامعي' : 'The AI Best Friend & Student Operating System'}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-cyan-400">
              <Sparkles className="w-3.5 h-3.5" />
              Gemini 4 Argon & 3.8 Flash
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-emerald-400">
              <Shield className="w-3.5 h-3.5" />
              AlphaFold DB & Science Skills
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-amber-400">
              <Heart className="w-3.5 h-3.5" />
              Egyptian Student Soul
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
