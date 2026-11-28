import { lazy, Suspense, useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  FileText,
  FlaskConical,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Menu,
  PenTool,
  Sparkles,
  Target,
  X
} from 'lucide-react';
import { chapters, courseTotals } from './data';
import type { ActiveTab } from './types/course';
import { listStoredPdfs } from './utils/pdfStorage';

const OverviewView = lazy(() => import('./components/OverviewView'));
const McqBankView = lazy(() => import('./components/McqBankView'));
const TrueFalseView = lazy(() => import('./components/TrueFalseView'));
const ExamplesView = lazy(() => import('./components/ExamplesView'));
const EssaysView = lazy(() => import('./components/EssaysView'));
const GlossaryView = lazy(() => import('./components/GlossaryView'));
const PdfLibraryView = lazy(() => import('./components/PdfLibraryView'));
const MockExamView = lazy(() => import('./components/MockExamView'));

const STORAGE_MCQ_KEY = 'nagim_final_mcq_answers_v1';
const STORAGE_TF_KEY = 'nagim_final_tf_answers_v1';

function loadJsonRecord<T>(key: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, T>;
    }
    return {};
  } catch {
    return {};
  }
}

function ViewSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="جاري التحميل">
      <div className="h-36 rounded-2xl bg-slate-900/80 border border-slate-800 animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-48 rounded-2xl bg-slate-900/80 border border-slate-800 animate-pulse" />
        <div className="h-48 rounded-2xl bg-slate-900/80 border border-slate-800 animate-pulse" />
      </div>
    </div>
  );
}

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  badge?: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'لوحة التحكم والملخص', icon: LayoutDashboard },
  { id: 'mcq', label: 'أسئلة MCQ (25/فصل)', badge: String(courseTotals.mcqs), icon: CheckCircle2 },
  { id: 'truefalse', label: 'صح وخطأ (25/فصل)', badge: String(courseTotals.trueFalse), icon: Sparkles },
  { id: 'examples', label: 'أمثلة وحالات (4/فصل)', badge: String(courseTotals.examples), icon: FlaskConical },
  { id: 'essays', label: 'أسئلة مقالية (5/فصل)', badge: String(courseTotals.essays), icon: PenTool },
  { id: 'glossary', label: 'تعاريف وتعداد', icon: Layers },
  { id: 'pdfs', label: 'رفع ومراجعة PDF', icon: FileText },
  { id: 'mockexam', label: 'محاكي الامتحان الشامل', icon: Target }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedChapterId, setSelectedChapterId] = useState<string>(chapters[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>(() =>
    loadJsonRecord<number>(STORAGE_MCQ_KEY)
  );
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>(() =>
    loadJsonRecord<boolean>(STORAGE_TF_KEY)
  );
  const [pdfCount, setPdfCount] = useState(0);

  useEffect(() => {
    listStoredPdfs()
      .then((docs) => setPdfCount(docs.length))
      .catch(() => setPdfCount(0));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MCQ_KEY, JSON.stringify(mcqAnswers));
    } catch {
      // Ignore storage quota errors
    }
  }, [mcqAnswers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TF_KEY, JSON.stringify(tfAnswers));
    } catch {
      // Ignore storage quota errors
    }
  }, [tfAnswers]);

  const selectedChapter = chapters.find((ch) => ch.id === selectedChapterId) ?? chapters[0];

  const handleSelectMcq = (questionId: string, optionIndex: number) => {
    setMcqAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleResetMcq = (ids: string[]) => {
    setMcqAnswers((prev) => {
      const next = { ...prev };
      for (const id of ids) delete next[id];
      return next;
    });
  };

  const handleSelectTf = (questionId: string, val: boolean) => {
    setTfAnswers((prev) => ({ ...prev, [questionId]: val }));
  };

  const handleResetTf = (ids: string[]) => {
    setTfAnswers((prev) => {
      const next = { ...prev };
      for (const id of ids) delete next[id];
      return next;
    });
  };

  const navigateTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-100 flex flex-col">
      {/* Top Executive Header */}
      <header className="sticky top-0 z-30 glass-panel border-b border-slate-800/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="فتح قائمة التنقل"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:border-[#C5A572]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#006747] to-[#00A86B] flex items-center justify-center shadow-lg glow-heritage shrink-0">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-black text-slate-50 truncate">
                منصة الدراسات العليا — NagimFinal
              </h1>
              <p className="text-[11px] text-[#DFC293] truncate">
                الابتكار وإدارة المشاريع الرقمية والقيادة المعاصرة (6 فصول)
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs tabular-nums">
            <span className="px-2.5 py-1 rounded-lg bg-[#006747]/20 border border-[#00A86B]/30 text-[#00A86B] font-bold">
              {courseTotals.mcqs} MCQ
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#C5A572]/15 border border-[#C5A572]/35 text-[#DFC293] font-bold">
              {courseTotals.trueFalse} صح/خطأ
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 font-bold">
              {courseTotals.essays} مقالي • {courseTotals.examples} أمثلة
            </span>
          </div>
        </div>

        {/* Horizontal Chapter Selector Ribbon */}
        {activeTab !== 'pdfs' && activeTab !== 'mockexam' && (
          <div className="border-t border-slate-800/80 bg-slate-950/75">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto">
              <span className="text-[11px] font-bold text-slate-400 shrink-0 ml-1 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-[#C5A572]" />
                اختر الفصل:
              </span>
              {chapters.map((ch) => {
                const active = ch.id === selectedChapter.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChapterId(ch.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] ${
                      active
                        ? 'bg-[#006747] border-[#00A86B] text-white shadow'
                        : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-[#C5A572]/60'
                    }`}
                  >
                    <span className="tabular-nums">الفصل {ch.number}</span>
                    <span className="hidden xl:inline text-[11px] opacity-85 mr-1.5">
                      — {ch.title.slice(0, 26)}...
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Layout */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Desktop Sidebar & Mobile Drawer */}
        <aside
          aria-label="التنقل الرئيسي"
          className={`${
            mobileMenuOpen ? 'block' : 'hidden'
          } lg:block lg:col-span-3 xl:col-span-2`}
        >
          <nav className="glass-panel rounded-2xl border border-slate-800/80 p-3 space-y-1.5 sticky top-32">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const dynamicBadge = item.id === 'pdfs' ? String(pdfCount) : item.badge;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] ${
                    isActive
                      ? 'bg-[#006747] text-white shadow glow-heritage'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#DFC293]' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {dynamicBadge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-black tabular-nums ${
                        isActive
                          ? 'bg-slate-950/35 text-[#DFC293]'
                          : 'bg-slate-900 text-slate-400'
                      }`}
                    >
                      {dynamicBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active View Content */}
        <main className="lg:col-span-9 xl:col-span-10 min-w-0">
          <Suspense fallback={<ViewSkeleton />}>
            {activeTab === 'overview' && (
              <OverviewView
                selectedChapter={selectedChapter}
                onSelectChapter={(id) => setSelectedChapterId(id)}
                onNavigateTab={navigateTab}
                mcqAnswers={mcqAnswers}
                tfAnswers={tfAnswers}
                pdfCount={pdfCount}
              />
            )}

            {activeTab === 'mcq' && (
              <McqBankView
                selectedChapter={selectedChapter}
                answers={mcqAnswers}
                onSelectAnswer={handleSelectMcq}
                onResetChapter={handleResetMcq}
              />
            )}

            {activeTab === 'truefalse' && (
              <TrueFalseView
                selectedChapter={selectedChapter}
                answers={tfAnswers}
                onSelectAnswer={handleSelectTf}
                onReset={handleResetTf}
              />
            )}

            {activeTab === 'examples' && <ExamplesView selectedChapter={selectedChapter} />}

            {activeTab === 'essays' && <EssaysView selectedChapter={selectedChapter} />}

            {activeTab === 'glossary' && <GlossaryView selectedChapter={selectedChapter} />}

            {activeTab === 'pdfs' && <PdfLibraryView onCountChange={setPdfCount} />}

            {activeTab === 'mockexam' && <MockExamView />}
          </Suspense>
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/80 py-4 mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            منصة الدراسات العليا التفاعلية — الابتكار وإدارة المشاريع الرقمية والقيادة المعاصرة
          </span>
          <span className="tabular-nums text-[#C5A572]">
            6 فصول • 150 MCQ • 150 صح وخطأ • 24 حالة تطبيقية • 30 مقالي • مكتبة PDF محلية
          </span>
        </div>
      </footer>
    </div>
  );
}
