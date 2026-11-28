import { lazy, Suspense, useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  FileCheck2,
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
import { drNaghamExamPapers } from './data/drNaghamExams';
import type { ActiveTab } from './types/course';
import { listStoredPdfs } from './utils/pdfStorage';

const OverviewView = lazy(() => import('./components/OverviewView'));
const DrNaghamFinalExamView = lazy(() => import('./components/DrNaghamFinalExamView'));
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
      <div className="h-36 rounded-2xl bg-white/80 border border-sky-200 animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-48 rounded-2xl bg-white/80 border border-sky-200 animate-pulse" />
        <div className="h-48 rounded-2xl bg-white/80 border border-sky-200 animate-pulse" />
      </div>
    </div>
  );
}

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  badge?: string;
  highlight?: boolean;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'لوحة التحكم والملخص', icon: LayoutDashboard },
  {
    id: 'finalexams',
    label: 'امتحان آخر السنة — أ.د. نغم',
    badge: `${drNaghamExamPapers.length} نماذج`,
    highlight: true,
    icon: FileCheck2
  },
  { id: 'mcq', label: 'أسئلة MCQ (25/فصل)', badge: String(courseTotals.mcqs), icon: CheckCircle2 },
  { id: 'truefalse', label: 'صح وخطأ (25/فصل)', badge: String(courseTotals.trueFalse), icon: Sparkles },
  { id: 'examples', label: 'أمثلة وحالات (4/فصل)', badge: String(courseTotals.examples), icon: FlaskConical },
  { id: 'essays', label: 'أسئلة مقالية (5/فصل)', badge: String(courseTotals.essays), icon: PenTool },
  { id: 'glossary', label: 'تعاريف وتعداد', icon: Layers },
  { id: 'pdfs', label: 'رفع ومراجعة PDF', icon: FileText },
  { id: 'mockexam', label: 'محاكي الامتحان الزمني', icon: Target }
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
    <div className="min-h-screen text-slate-900 flex flex-col">
      {/* Top Official Executive Light-Blue Header */}
      <header className="print:hidden sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-sky-200/90 shadow-sm">
        <div className="h-1 bg-gradient-to-l from-sky-700 via-sky-500 to-cyan-400" />
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="فتح قائمة التنقل"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-600 to-sky-800 flex items-center justify-center shadow-md glow-sky shrink-0">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-black text-sky-950 truncate">
                المعهد العالي لإعداد وتأهيل القادة — مادة أ.د. نغم
              </h1>
              <p className="text-[11px] font-bold text-sky-700 truncate">
                الدبلوم العالي المهني في القيادة الرقمية • الابتكار وإدارة المشاريع الرقمية
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs tabular-nums">
            <button
              type="button"
              onClick={() => navigateTab('finalexams')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-extrabold shadow-sm transition"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>5 قوالب امتحان آخر السنة</span>
            </button>
            <span className="px-2.5 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 font-bold">
              {courseTotals.mcqs} MCQ
            </span>
            <span className="px-2.5 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 font-bold">
              {courseTotals.trueFalse} صح/خطأ
            </span>
          </div>
        </div>

        {/* Horizontal Chapter Selector Ribbon */}
        {activeTab !== 'pdfs' && activeTab !== 'mockexam' && activeTab !== 'finalexams' && (
          <div className="border-t border-sky-100 bg-sky-50/75">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto">
              <span className="text-[11px] font-extrabold text-sky-900 shrink-0 ml-1 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-sky-600" />
                اختر الفصل:
              </span>
              {chapters.map((ch) => {
                const active = ch.id === selectedChapter.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChapterId(ch.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      active
                        ? 'bg-sky-600 border-sky-700 text-white shadow-sm'
                        : 'bg-white border-sky-200 text-slate-700 hover:border-sky-400 hover:text-sky-900'
                    }`}
                  >
                    <span className="tabular-nums">الفصل {ch.number}</span>
                    <span className="hidden xl:inline text-[11px] opacity-90 mr-1.5">
                      — {ch.title.slice(0, 24)}...
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Layout */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 print:block print:p-0">
        {/* Desktop Sidebar & Mobile Drawer */}
        <aside
          aria-label="التنقل الرئيسي"
          className={`print:hidden ${
            mobileMenuOpen ? 'block' : 'hidden'
          } lg:block lg:col-span-3 xl:col-span-2`}
        >
          <nav className="glass-panel rounded-2xl border border-sky-200/90 p-3 space-y-1.5 sticky top-32">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const dynamicBadge = item.id === 'pdfs' ? String(pdfCount) : item.badge;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    isActive
                      ? 'bg-sky-600 text-white shadow-md glow-sky'
                      : item.highlight
                      ? 'bg-sky-100/90 text-sky-900 border border-sky-300 hover:bg-sky-200/80'
                      : 'text-slate-700 hover:bg-sky-50 hover:text-sky-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-sky-100' : item.highlight ? 'text-sky-700' : 'text-sky-600'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {dynamicBadge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-black tabular-nums shrink-0 ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-sky-50 text-sky-800 border border-sky-200'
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
        <main className="lg:col-span-9 xl:col-span-10 min-w-0 print:w-full">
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

            {activeTab === 'finalexams' && <DrNaghamFinalExamView />}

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
      <footer className="print:hidden border-t border-sky-200 bg-white/85 py-4 mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
          <span className="font-bold text-sky-900">
            منصة الدراسات العليا الرسمية — الدبلوم العالي المهني في القيادة الرقمية (مادة أ.د. نغم)
          </span>
          <span className="tabular-nums text-sky-700 font-semibold">
            5 قوالب امتحان آخر السنة • 6 فصول • 150 MCQ • 150 صح وخطأ • 24 حالة • 30 مقالي • مكتبة PDF
          </span>
        </div>
      </footer>
    </div>
  );
}
