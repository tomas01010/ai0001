import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  Bot,
  User,
  Globe,
  Trash2,
  ExternalLink,
  GraduationCap,
  Calculator,
  Briefcase,
  Dna,
  Calendar,
  Heart,
  Loader2,
  Check,
  Copy,
} from 'lucide-react';
import {
  ChatMessage,
  AgentRole,
  GeminiModelChoice,
  StudentProfile,
} from '../types/campus';

interface ChatViewProps {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  profile: StudentProfile;
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  setMessages,
  profile,
  initialPrompt,
  onClearInitialPrompt,
}) => {
  const [inputText, setInputText] = useState('');
  const [agentRole, setAgentRole] = useState<AgentRole>('academic_agent');
  const [modelChoice, setModelChoice] = useState<GeminiModelChoice>('gemini-3.8-flash');
  const [enableSearch, setEnableSearch] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const isAr = profile.language === 'ar';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Handle passed initial prompt
  useEffect(() => {
    if (initialPrompt) {
      setInputText(initialPrompt);
      onClearInitialPrompt?.();
      inputRef.current?.focus();
    }
  }, [initialPrompt, onClearInitialPrompt]);

  const agentRolesList: Array<{
    id: AgentRole;
    nameAr: string;
    nameEn: string;
    icon: any;
    color: string;
  }> = [
    { id: 'academic_agent', nameAr: 'المستشار الأكاديمي', nameEn: 'Academic Advisor', icon: GraduationCap, color: 'text-indigo-400' },
    { id: 'gpa_agent', nameAr: 'مهندس الـ GPA', nameEn: 'GPA Architect', icon: Calculator, color: 'text-amber-400' },
    { id: 'science_agent', nameAr: 'مستكشف العلوم الحيوية', nameEn: 'Bio-Science Scout', icon: Dna, color: 'text-emerald-400' },
    { id: 'career_agent', nameAr: 'مدرب التدريب والـ CV', nameEn: 'Career & CV Coach', icon: Briefcase, color: 'text-cyan-400' },
    { id: 'planner_agent', nameAr: 'مخطط المذاكرة الذكي', nameEn: 'Study Planner', icon: Calendar, color: 'text-purple-400' },
    { id: 'motivation_agent', nameAr: 'مدرب الطاقة والمعنويات', nameEn: 'Motivation Coach', icon: Heart, color: 'text-rose-400' },
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages,
          agentRole,
          modelChoice,
          enableSearch,
          personalityMode: profile.personalityMode,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success && data.content) {
        const botMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          role: 'assistant',
          content: data.content,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          agentRole: data.agentRole || agentRole,
          modelUsed: data.modelUsed || modelChoice,
          sources: data.sources || [],
        };
        setMessages((prev) => [...prev, botMsg]);
      } else {
        const errMessage =
          data.code === 'GEMINI_AUTH_ERROR'
            ? isAr
              ? 'مفتاح GEMINI_API_KEY الحالي غير صالح أو غير مدعوم من Gemini API. من فضلك راجع أو استبدل المفتاح من لوحة Settings > Secrets ثم أعد المحاولة.'
              : data.error || 'The configured GEMINI_API_KEY is invalid or unsupported. Please check or replace it in Settings > Secrets.'
            : data.error || (isAr ? 'حدث خطأ أثناء الاتصال بالخادم.' : 'Server error while generating response.');
        const errMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          role: 'assistant',
          content: errMessage,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          agentRole,
          modelUsed: data.modelUsed || modelChoice,
        };
        setMessages((prev) => [...prev, errMsg]);
      }
    } catch (_err: unknown) {
      const fallbackMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content:
          profile.personalityMode === 'egyptian_friend'
            ? 'يا نجم، النت شكله بيهزر معانا للحظة! بس متقلقش أنا معاك، جرب تبعت تاني وهنظبط الدنيا سوا ☕'
            : 'I encountered a brief network delay. Please re-send your message.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        agentRole,
        modelUsed: modelChoice,
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content:
          profile.personalityMode === 'egyptian_friend'
            ? 'يا هلا يا نجم! معاك CampusBrew AI — رفيقك في الجامعة وسندك الدراسي. عايز مساعدة في إيه النهاردة؟ امتحان الإحصاء؟ مشروع الخوارزميات؟ ولا الـ CV؟ أنا جاهز 🔥'
            : "Welcome to CampusBrew AI! I'm your dedicated personal operating system. How can I assist with your coursework, GPA projections, or research today?",
        timestamp: 'Just now',
        agentRole: 'academic_agent',
        modelUsed: 'gemini-3.8-flash',
      },
    ]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-2xl">
      {/* Top Toolbar: Agent Role + Model Selection + Search Grounding Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-4 py-3">
        {/* Left: Agent Role Selector */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none max-w-full">
          <span className="text-xs font-semibold text-slate-400 shrink-0">
            {isAr ? 'دور الوكيل:' : 'Agent Role:'}
          </span>
          <div className="flex gap-1.5">
            {agentRolesList.map((role) => {
              const Icon = role.icon;
              const isActive = agentRole === role.id;
              return (
                <button
                  key={role.id}
                  onClick={() => setAgentRole(role.id)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-slate-700/60 bg-slate-800/60 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-white' : role.color}`} />
                  <span>{isAr ? role.nameAr : role.nameEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Model Choice + Google Search Toggle + Clear Chat */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Gemini Model Selector */}
          <select
            value={modelChoice}
            onChange={(e) => setModelChoice(e.target.value as GeminiModelChoice)}
            className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="gemini-3.8-flash">gemini-3.8-flash (General & Balanced)</option>
            <option value="gemini-4-argon">gemini-4-argon (Complex Deep Reasoning)</option>
            <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Fast & Snappy)</option>
          </select>

          {/* Google Search Grounding Toggle */}
          <button
            onClick={() => setEnableSearch(!enableSearch)}
            title={enableSearch ? 'Google Search Grounding Enabled' : 'Enable Google Search Grounding'}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              enableSearch
                ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-300 shadow-sm'
                : 'border-slate-700 bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">{enableSearch ? 'Search Active' : 'Search Off'}</span>
          </button>

          {/* Clear Chat */}
          <button
            onClick={clearChat}
            title="Clear Chat History"
            className="rounded-lg border border-slate-700/60 bg-slate-800/50 p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40 transition"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Message Thread */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
            >
              {/* Avatar */}
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl shadow-md ${
                  isUser
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white'
                }`}
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              {/* Message Bubble */}
              <div className="space-y-1.5 max-w-[85%] sm:max-w-xl">
                {/* Meta header */}
                <div className={`flex items-center gap-2 text-[11px] text-slate-400 ${isUser ? 'justify-end' : ''}`}>
                  <span className="font-semibold text-slate-300">
                    {isUser ? profile.name : 'CampusBrew AI'}
                  </span>
                  <span>•</span>
                  <span>{msg.timestamp}</span>
                  {!isUser && msg.modelUsed && (
                    <span className="rounded bg-slate-800 px-1.5 py-0.2 text-[9px] font-mono text-indigo-300 border border-slate-700">
                      {msg.modelUsed}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div
                  className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-sm ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'border border-slate-800 bg-slate-800/90 text-slate-100 rounded-tl-none whitespace-pre-wrap'
                  }`}
                >
                  {msg.content}

                  {/* Grounding Citations if any */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-700/60 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-400">
                        <Globe className="h-3 w-3" />
                        <span>{isAr ? 'مصادر بحث جوجل المعتمدة:' : 'Google Search Grounding Sources:'}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.sources.map((src, sIdx) => (
                          <a
                            key={sIdx}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md bg-slate-900/80 px-2 py-1 text-[11px] text-cyan-300 border border-slate-700 hover:border-cyan-500/50 hover:bg-slate-900 transition"
                          >
                            <span className="truncate max-w-[200px]">{src.title}</span>
                            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Copy Button */}
                {!isUser && (
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      onClick={() => copyToClipboard(msg.content, msg.id)}
                      className="text-[11px] text-slate-500 hover:text-slate-300 flex items-center gap-1 transition"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          <span className="text-emerald-400">{isAr ? 'تم النسخ' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>{isAr ? 'نسخ' : 'Copy'}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 max-w-xl">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white shadow-md">
              <Bot className="h-4 w-4" />
            </div>
            <div className="rounded-2xl rounded-tl-none border border-slate-800 bg-slate-800/80 p-4 text-xs sm:text-sm text-slate-300 flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
              <span>
                {profile.personalityMode === 'egyptian_friend'
                  ? 'Campus بيفكر وبيعصر دماغه عشانك يا نجم...'
                  : 'CampusBrew AI is reasoning through your request...'}
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompt Chips */}
      <div className="border-t border-slate-800/60 bg-slate-900/80 px-4 py-2 flex items-center gap-2 overflow-x-auto scrollbar-none">
        <span className="text-[11px] font-semibold text-slate-400 shrink-0">
          {isAr ? 'اقتراحات سريعة:' : 'Quick Prompts:'}
        </span>
        {[
          isAr ? 'عندي ميدتيرم إحصاء بعد 4 أيام، اعملي خطة سريعة' : 'Create a 4-day revision plan for Biostatistics',
          isAr ? 'اشرحلي تقنية AlphaFold 3 وكيفية فحص pLDDT' : 'Explain AlphaFold 3 and how to interpret pLDDT',
          isAr ? 'لو جبت A في كل المواد، الـ GPA هيوصل لكام؟' : 'Calculate my CGPA if I score A in all 4 courses',
          isAr ? 'راجع الـ CV بتاعي ورشحلي تدريب في DeepMind' : 'Review my background for a DeepMind AI Internship',
        ].map((prompt, pIdx) => (
          <button
            key={pIdx}
            onClick={() => handleSendMessage(prompt)}
            className="whitespace-nowrap rounded-lg border border-slate-800 bg-slate-800/50 px-2.5 py-1 text-[11px] text-slate-300 hover:border-indigo-500/50 hover:bg-slate-800 hover:text-white transition"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="border-t border-slate-800 bg-slate-900 p-3 sm:p-4">
        <div className="relative flex items-end gap-2 rounded-xl border border-slate-700 bg-slate-800/90 p-2 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition">
          <textarea
            ref={inputRef}
            rows={2}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isAr
                ? 'اسأل Campus أي حاجة (يا نجم، رتبلي جدول، احسب الـ GPA، اشرح مسألة)...'
                : 'Ask Campus anything (create plan, calculate GPA, explain biological pathway, review CV)...'
            }
            className="flex-1 bg-transparent px-2 py-1 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none resize-none scrollbar-none"
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim() || isLoading}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
              inputText.trim() && !isLoading
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-500'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-slate-400">
          <span>{isAr ? 'اضغط Enter للإرسال، Shift + Enter لسطر جديد' : 'Press Enter to send, Shift + Enter for new line'}</span>
          <span className="font-mono text-slate-400">{modelChoice}</span>
        </div>
      </div>
    </div>
  );
};
