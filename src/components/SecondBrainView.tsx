import React, { useState } from 'react';
import {
  FolderGit2,
  Upload,
  FileText,
  Sparkles,
  BookOpen,
  CheckCircle,
  Trash2,
  Tag,
  Loader2,
  Plus,
  HelpCircle,
} from 'lucide-react';
import { DocumentItem, StudentProfile, Flashcard } from '../types/campus';

interface SecondBrainViewProps {
  documents: DocumentItem[];
  setDocuments: React.Dispatch<React.SetStateAction<DocumentItem[]>>;
  profile: StudentProfile;
  onAddGeneratedFlashcards?: (cards: Flashcard[]) => void;
}

export const SecondBrainView: React.FC<SecondBrainViewProps> = ({
  documents,
  setDocuments,
  profile,
  onAddGeneratedFlashcards,
}) => {
  const isAr = profile.language === 'ar';

  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(documents[0] || null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Form states
  const [docTitle, setDocTitle] = useState('');
  const [courseCode, setCourseCode] = useState('BIO304');
  const [textContent, setTextContent] = useState('');

  const handleProcessDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle || !textContent) return;

    setIsProcessing(true);
    try {
      const res = await fetch('/api/rag/process-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: docTitle,
          course: courseCode,
          textContent,
          type: 'PDF',
        }),
      });

      const data = await res.json();
      if (data.success && data.document) {
        setDocuments((prev) => [data.document, ...prev]);
        setSelectedDoc(data.document);
        setShowUploadModal(false);
        setDocTitle('');
        setTextContent('');

        // If flashcards generated, optionally push to study engine
        if (data.flashcards && data.flashcards.length > 0 && onAddGeneratedFlashcards) {
          const newFcs: Flashcard[] = data.flashcards.map((f: any, idx: number) => ({
            id: `fc-gen-${Date.now()}-${idx}`,
            course: courseCode,
            question: f.question,
            answer: f.answer,
            difficulty: 'Medium',
          }));
          onAddGeneratedFlashcards(newFcs);
        }
      }
    } catch (err) {
      console.error('Failed to process document:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteDoc = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch(`/api/rag/documents/${id}`, { method: 'DELETE' });
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      if (selectedDoc?.id === id) {
        setSelectedDoc(documents.find((d) => d.id !== id) || null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
            <FolderGit2 className="h-3.5 w-3.5 text-indigo-400" />
            <span>{isAr ? 'العقل الثاني ونظام RAG الذكي' : 'Second Brain & Knowledge Hub'}</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white mt-2">
            {isAr ? 'مستودع المعرفة والذكاء التوليدي للمحاضرات' : 'Course Lectures, Notes & Instant RAG Synthesis'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
            {isAr
              ? 'ارفع أي ملف محاضرة أو بيبر، وCampus هيستخرجلك الملخص المركز، وكروت الاسترجاع (Flashcards)، وأسئلة الامتحانات المتوقعة تلقائياً.'
              : 'Upload or paste any lecture slides, PDFs, or research papers. CampusBrew automatically extracts high-yield summaries, active recall cards, and exam questions.'}
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition"
        >
          <Plus className="h-4 w-4" />
          <span>{isAr ? 'إضافة ملف أو محاضرة' : 'Ingest Document / Note'}</span>
        </button>
      </div>

      {/* Upload / Ingestion Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Upload className="h-5 w-5 text-indigo-400" />
                <span>{isAr ? 'معالجة ذكية لمحاضرة جديدة (RAG)' : 'Ingest Academic Material'}</span>
              </h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleProcessDocument} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {isAr ? 'عنوان الملف أو المحاضرة' : 'Document Title'}
                </label>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g. Algorithms_Lecture_4_Dynamic_Programming.pdf"
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs sm:text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {isAr ? 'المقرر الدراسي' : 'Course Code'}
                </label>
                <select
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs sm:text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="BIO304">BIO304 - Structural Bioinformatics</option>
                  <option value="STAT202">STAT202 - Biostatistics & Modeling</option>
                  <option value="CS312">CS312 - Algorithms & Complexity</option>
                  <option value="CS340">CS340 - Distributed Databases</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {isAr ? 'محتوى المحاضرة أو النقاط الأساسية' : 'Lecture Text or Raw Notes'}
                </label>
                <textarea
                  rows={5}
                  required
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  placeholder="Paste lecture notes, excerpts, or study material here..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{isAr ? 'جاري المعالجة بـ Gemini...' : 'Extracting with Gemini...'}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>{isAr ? 'بدء التحليل والتوليد' : 'Synthesize with AI'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Grid: Document List + Document Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Document List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {isAr ? 'الملفات المخزنة' : 'Stored Knowledge'} ({documents.length})
            </span>
          </div>

          <div className="space-y-2.5">
            {documents.map((doc) => {
              const isSelected = selectedDoc?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  onClick={() => setSelectedDoc(doc)}
                  className={`cursor-pointer rounded-2xl border p-4 transition space-y-2 ${
                    isSelected
                      ? 'border-indigo-500 bg-slate-800/90 shadow-md'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileText className={`h-4 w-4 shrink-0 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
                      <h4 className="font-bold text-xs sm:text-sm text-white line-clamp-1">{doc.title}</h4>
                    </div>

                    <button
                      onClick={(e) => handleDeleteDoc(doc.id, e)}
                      title="Delete document"
                      className="text-slate-500 hover:text-rose-400 p-1 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="font-semibold text-cyan-400">{doc.course}</span>
                    <span>•</span>
                    <span>{doc.uploadedAt}</span>
                    <span>•</span>
                    <span>{doc.flashcardsCount} Cards</span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {doc.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="rounded bg-slate-800 px-1.5 py-0.2 text-[9px] font-medium text-slate-400"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 2 Cols: Selected Document Synthesis & Inspector */}
        <div className="lg:col-span-2">
          {selectedDoc ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-6">
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-xs font-mono font-bold text-indigo-300 border border-indigo-500/30">
                      {selectedDoc.course}
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-400">
                      {selectedDoc.type}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white mt-1.5">{selectedDoc.title}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
                    {selectedDoc.flashcardsCount} Flashcards Generated
                  </span>
                </div>
              </div>

              {/* Summary */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" />
                  <span>{isAr ? 'الملخص المركز (AI Synthesis):' : 'High-Yield Synthesis:'}</span>
                </h4>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed rounded-xl border border-slate-800 bg-slate-800/40 p-4">
                  {selectedDoc.summary}
                </p>
              </div>

              {/* Key Exam Takeaways */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4" />
                  <span>{isAr ? 'أهم نقاط الامتحان (Exam Key Takeaways):' : 'Key Exam Takeaways:'}</span>
                </h4>
                <div className="space-y-2">
                  {selectedDoc.keyTakeaways.map((point, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 rounded-xl bg-slate-800/30 p-3 border border-slate-800/60"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold">
                        {idx + 1}
                      </span>
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-12 text-center text-slate-400">
              {isAr ? 'اختر ملفاً لعرض تحليله الذكي' : 'Select a document to inspect its AI synthesis'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
