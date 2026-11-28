import {
  BookOpen,
  CheckCircle2,
  FileCheck2,
  FileText,
  FlaskConical,
  GraduationCap,
  Layers,
  PenTool,
  Sparkles,
  Target,
  Upload
} from 'lucide-react';
import { chapters, courseTotals } from '../data';
import { drNaghamExamPapers } from '../data/drNaghamExams';
import type { ActiveTab, ChapterData } from '../types/course';

interface OverviewViewProps {
  selectedChapter: ChapterData;
  onSelectChapter: (chapterId: string) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  mcqAnswers: Record<string, number>;
  tfAnswers: Record<string, boolean>;
  pdfCount: number;
}

export default function OverviewView({
  selectedChapter,
  onSelectChapter,
  onNavigateTab,
  mcqAnswers,
  tfAnswers,
  pdfCount
}: OverviewViewProps) {
  const totalMcqCorrect = chapters.reduce(
    (acc, ch) =>
      acc +
      ch.mcqs.filter((q) => mcqAnswers[q.id] !== undefined && mcqAnswers[q.id] === q.correctIndex).length,
    0
  );
  const totalTfCorrect = chapters.reduce(
    (acc, ch) =>
      acc +
      ch.trueFalse.filter((q) => tfAnswers[q.id] !== undefined && tfAnswers[q.id] === q.isTrue).length,
    0
  );

  const totalAnswered = Object.keys(mcqAnswers).length + Object.keys(tfAnswers).length;
  const totalInteractive = courseTotals.mcqs + courseTotals.trueFalse;
  const masteryPct = totalInteractive > 0 ? Math.round(((totalMcqCorrect + totalTfCorrect) / totalInteractive) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Official Light Blue Executive Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-l from-sky-700 via-sky-600 to-cyan-600 text-white p-6 md:p-8 relative overflow-hidden shadow-lg glow-sky">
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-sky-300/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-sky-50 text-xs font-bold">
              <GraduationCap className="w-4 h-4" />
              <span>الأمانة العامة لمجلس الوزراء • المعهد العالي لإعداد وتأهيل القادة • مادة أ.د. نغم</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black leading-snug">
              الابتكار وإدارة المشاريع الرقمية والقيادة المعاصرة
            </h2>
            <p className="text-sky-50/95 text-sm md:text-base leading-relaxed">
              منصة مراجعة رسمية لطلبة الدبلوم العالي المهني في القيادة الرقمية؛ تضم 5 قوالب امتحان آخر السنة
              مطابقة تماماً لنمط الورقة الرسمية (60 درجة بالترك الضمني)، مع بنك شامل للفصول الستة ومكتبة PDF محلية.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigateTab('finalexams')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-sky-800 hover:bg-sky-50 font-black text-sm shadow transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <FileCheck2 className="w-4 h-4 text-sky-700" />
                <span>قوالب امتحان آخر السنة — أ.د. نغم ({drNaghamExamPapers.length} نماذج)</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('mcq')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-900/35 hover:bg-sky-900/50 border border-white/30 text-white font-bold text-sm transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>بنك أسئلة MCQ</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('pdfs')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-900/35 hover:bg-sky-900/50 border border-white/30 text-white font-bold text-sm transition"
              >
                <Upload className="w-4 h-4" />
                <span>مكتبة رفع PDF ({pdfCount})</span>
              </button>
            </div>
          </div>

          {/* Mastery Dial Card */}
          <div className="min-w-[230px] rounded-2xl bg-white/95 text-slate-900 border border-sky-200 p-5 flex flex-col items-center justify-center text-center shadow-lg">
            <span className="text-xs font-bold text-sky-800">مؤشر الإتقان العام للمادة</span>
            <div className="text-4xl font-black text-sky-700 tabular-nums my-2">{masteryPct}%</div>
            <div className="w-full h-2.5 rounded-full bg-sky-100 overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-l from-sky-600 to-cyan-500 transition-all duration-500"
                style={{ width: `${masteryPct}%` }}
              />
            </div>
            <div className="text-xs text-slate-600 tabular-nums">
              أجبت على <strong className="text-slate-900">{totalAnswered}</strong> من{' '}
              <strong className="text-slate-900">{totalInteractive}</strong> سؤال تفاعلي
            </div>
          </div>
        </div>
      </section>

      {/* KPI Metrics Grid */}
      <section aria-label="إحصائيات المنصة" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-7 gap-3">
        {[
          {
            label: 'امتحان آخر السنة',
            value: drNaghamExamPapers.length,
            sub: 'قوالب أ.د. نغم الرسمية',
            icon: FileCheck2,
            color: 'text-sky-700',
            bg: 'bg-sky-100',
            tab: 'finalexams' as ActiveTab
          },
          {
            label: 'أسئلة MCQ',
            value: courseTotals.mcqs,
            sub: `${totalMcqCorrect} صحيحة`,
            icon: CheckCircle2,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50',
            tab: 'mcq' as ActiveTab
          },
          {
            label: 'صح وخطأ',
            value: courseTotals.trueFalse,
            sub: `${totalTfCorrect} صحيحة`,
            icon: Sparkles,
            color: 'text-sky-600',
            bg: 'bg-sky-50',
            tab: 'truefalse' as ActiveTab
          },
          {
            label: 'أمثلة وحالات',
            value: courseTotals.examples,
            sub: '4 لكل فصل',
            icon: FlaskConical,
            color: 'text-indigo-600',
            bg: 'bg-indigo-50',
            tab: 'examples' as ActiveTab
          },
          {
            label: 'أسئلة مقالية',
            value: courseTotals.essays,
            sub: '5 لكل فصل',
            icon: PenTool,
            color: 'text-rose-600',
            bg: 'bg-rose-50',
            tab: 'essays' as ActiveTab
          },
          {
            label: 'تعاريف وتعداد',
            value: courseTotals.definitions + courseTotals.enumerations,
            sub: `${courseTotals.definitions} تعريف • ${courseTotals.enumerations} تعداد`,
            icon: Layers,
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            tab: 'glossary' as ActiveTab
          },
          {
            label: 'ملفات PDF',
            value: pdfCount,
            sub: 'حفظ محلي آمن',
            icon: FileText,
            color: 'text-cyan-700',
            bg: 'bg-cyan-50',
            tab: 'pdfs' as ActiveTab
          }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTab(card.tab)}
              className="glass-panel rounded-xl border border-sky-200/80 hover:border-sky-400 p-3.5 text-right transition group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`p-1.5 rounded-lg ${card.bg}`}>
                  <Icon className={`w-4 h-4 ${card.color}`} />
                </span>
                <span className="text-[11px] font-bold text-sky-600 group-hover:text-sky-800 transition">فتح ←</span>
              </div>
              <div className="text-2xl font-black text-slate-900 tabular-nums">{card.value}</div>
              <div className="text-xs font-extrabold text-slate-800 mt-0.5">{card.label}</div>
              <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums truncate">{card.sub}</div>
            </button>
          );
        })}
      </section>

      {/* Selected Chapter Executive Digest */}
      <section className="glass-panel rounded-2xl border border-sky-200/90 p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sky-100 pb-4">
          <div>
            <span className="text-xs font-extrabold text-sky-700">
              ملخص الفصل المحدد حالياً — الفصل {selectedChapter.number} ({selectedChapter.pageCount} صفحة)
            </span>
            <h3 className="text-xl font-black text-slate-900 mt-1">{selectedChapter.title}</h3>
            <p className="text-sm text-slate-600 mt-1">{selectedChapter.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab('mcq')}
              className="px-3.5 py-2 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100 text-xs font-bold transition"
            >
              25 سؤال MCQ
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('truefalse')}
              className="px-3.5 py-2 rounded-lg bg-cyan-50 border border-cyan-200 text-cyan-800 hover:bg-cyan-100 text-xs font-bold transition"
            >
              25 صح وخطأ
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('examples')}
              className="px-3.5 py-2 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 hover:bg-indigo-100 text-xs font-bold transition"
            >
              4 أمثلة تطبيقية
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('essays')}
              className="px-3.5 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 hover:bg-rose-100 text-xs font-bold transition"
            >
              5 أسئلة مقالية
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-sky-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-600" />
              <span>أبرز المرتكزات العلمية في هذا الفصل</span>
            </h4>
            <ul className="space-y-2.5">
              {selectedChapter.summaryPoints.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-slate-800 leading-relaxed bg-sky-50/55 border border-sky-100 rounded-xl p-3"
                >
                  <span className="shrink-0 w-6 h-6 rounded-lg bg-sky-600 text-white text-xs font-black flex items-center justify-center tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-sky-900 flex items-center gap-2">
              <Target className="w-4 h-4 text-sky-600" />
              <span>المعادلات والنماذج الحاكمة للفصل</span>
            </h4>
            <div className="space-y-3">
              {(selectedChapter.keyFormulas ?? []).map((item, idx) => (
                <article
                  key={idx}
                  className="rounded-xl bg-gradient-to-l from-sky-50 to-white border border-sky-200 p-4 space-y-2"
                >
                  <div className="text-xs font-extrabold text-sky-800">{item.title}</div>
                  <div className="text-sm font-black text-slate-900 bg-white border border-sky-200 rounded-lg p-3 leading-relaxed">
                    {item.formula}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.note}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* All 6 Chapters Mastery Matrix */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-sky-950">خريطة الفصول الستة ومستوى الإنجاز</h3>
          <span className="text-xs font-semibold text-slate-500">اضغط على أي فصل للانتقال المباشر إليه</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {chapters.map((ch) => {
            const chMcqDone = ch.mcqs.filter((q) => mcqAnswers[q.id] !== undefined).length;
            const chMcqRight = ch.mcqs.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;
            const chTfDone = ch.trueFalse.filter((q) => tfAnswers[q.id] !== undefined).length;
            const chTfRight = ch.trueFalse.filter((q) => tfAnswers[q.id] === q.isTrue).length;
            const chPct = Math.round(((chMcqRight + chTfRight) / (ch.mcqs.length + ch.trueFalse.length)) * 100);
            const isSelected = ch.id === selectedChapter.id;

            return (
              <article
                key={ch.id}
                onClick={() => onSelectChapter(ch.id)}
                className={`cursor-pointer glass-panel rounded-2xl border p-5 transition space-y-3 ${
                  isSelected
                    ? 'border-sky-600 ring-2 ring-sky-200 glow-sky'
                    : 'border-sky-200/80 hover:border-sky-400'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="px-2.5 py-1 rounded-lg bg-sky-100 border border-sky-200 text-sky-800 text-xs font-black tabular-nums">
                    الفصل {ch.number}
                  </span>
                  <span className="text-xs font-extrabold text-sky-700 tabular-nums">{chPct}% إتقان</span>
                </div>
                <h4 className="text-sm font-black text-slate-900 leading-snug line-clamp-2">{ch.title}</h4>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{ch.subtitle}</p>
                <div className="w-full h-1.5 rounded-full bg-sky-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-l from-sky-600 to-cyan-400 transition-all"
                    style={{ width: `${chPct}%` }}
                  />
                </div>
                <div className="grid grid-cols-4 gap-1.5 pt-1 text-center text-[11px] tabular-nums">
                  <div className="rounded-lg bg-sky-50/80 py-1.5 px-1 border border-sky-100">
                    <div className="font-black text-slate-900">
                      {chMcqDone}/{ch.mcqs.length}
                    </div>
                    <div className="text-slate-500 text-[10px]">MCQ</div>
                  </div>
                  <div className="rounded-lg bg-sky-50/80 py-1.5 px-1 border border-sky-100">
                    <div className="font-black text-slate-900">
                      {chTfDone}/{ch.trueFalse.length}
                    </div>
                    <div className="text-slate-500 text-[10px]">صح/خطأ</div>
                  </div>
                  <div className="rounded-lg bg-sky-50/80 py-1.5 px-1 border border-sky-100">
                    <div className="font-black text-slate-900">{ch.appliedExamples.length}</div>
                    <div className="text-slate-500 text-[10px]">أمثلة</div>
                  </div>
                  <div className="rounded-lg bg-sky-50/80 py-1.5 px-1 border border-sky-100">
                    <div className="font-black text-slate-900">{ch.essays.length}</div>
                    <div className="text-slate-500 text-[10px]">مقالي</div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
