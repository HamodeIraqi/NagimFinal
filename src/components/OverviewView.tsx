import {
  BookOpen,
  CheckCircle2,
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
      {/* Executive Hero Banner */}
      <section className="glass-panel rounded-2xl border border-slate-800/80 p-6 md:p-8 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#006747]/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#C5A572]/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#006747]/20 border border-[#00A86B]/30 text-[#00A86B] text-xs font-bold">
              <GraduationCap className="w-4 h-4" />
              <span>منصة الدراسات العليا التفاعلية — المراجعة والامتحان النهائي</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-50 leading-snug">
              الابتكار وإدارة المشاريع الرقمية والقيادة المعاصرة
            </h2>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed">
              منظومة مراجعة أكاديمية متكاملة تغطي المحاضرات الست بالكامل بأسئلة صعبة ومتوقعة لمستوى الدراسات العليا،
              مع محاكي امتحاني، إجابات نموذجية مشروحة، بنك تعاريف وتعداد، واستوديو محلي لرفع ومراجعة ملفات PDF.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigateTab('mcq')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#006747] hover:bg-[#00A86B] text-white font-bold text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>ابدأ بنك أسئلة MCQ</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('mockexam')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C5A572]/15 hover:bg-[#C5A572]/25 border border-[#C5A572]/40 text-[#DFC293] font-bold text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]"
              >
                <Target className="w-4 h-4" />
                <span>محاكي الامتحان الشامل</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('pdfs')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-100 font-bold text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]"
              >
                <Upload className="w-4 h-4 text-[#C5A572]" />
                <span>مكتبة رفع ومراجعة PDF ({pdfCount})</span>
              </button>
            </div>
          </div>

          {/* Mastery Dial Card */}
          <div className="min-w-[230px] rounded-2xl bg-slate-900/90 border border-slate-800 p-5 flex flex-col items-center justify-center text-center glow-heritage">
            <span className="text-xs font-semibold text-slate-400">مؤشر الإتقان العام للمادة</span>
            <div className="text-4xl font-black text-[#00A86B] tabular-nums my-2">{masteryPct}%</div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-l from-[#00A86B] to-[#C5A572] transition-all duration-500"
                style={{ width: `${masteryPct}%` }}
              />
            </div>
            <div className="text-xs text-slate-400 tabular-nums">
              تمت الإجابة على <strong className="text-slate-100">{totalAnswered}</strong> من{' '}
              <strong className="text-slate-100">{totalInteractive}</strong> سؤال تفاعلي
            </div>
          </div>
        </div>
      </section>

      {/* KPI Metrics Grid */}
      <section aria-label="إحصائيات المنصة" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {[
          {
            label: 'أسئلة MCQ (25/فصل)',
            value: courseTotals.mcqs,
            sub: `${totalMcqCorrect} صحيحة`,
            icon: CheckCircle2,
            color: 'text-[#00A86B]',
            tab: 'mcq' as ActiveTab
          },
          {
            label: 'أسئلة صح وخطأ',
            value: courseTotals.trueFalse,
            sub: `${totalTfCorrect} صحيحة`,
            icon: Sparkles,
            color: 'text-[#C5A572]',
            tab: 'truefalse' as ActiveTab
          },
          {
            label: 'أمثلة وحالات تطبيقية',
            value: courseTotals.examples,
            sub: '4 لكل فصل',
            icon: FlaskConical,
            color: 'text-sky-400',
            tab: 'examples' as ActiveTab
          },
          {
            label: 'أسئلة مقالية قوية',
            value: courseTotals.essays,
            sub: '5 لكل فصل',
            icon: PenTool,
            color: 'text-[#DC143C]',
            tab: 'essays' as ActiveTab
          },
          {
            label: 'تعاريف وتعداد',
            value: courseTotals.definitions + courseTotals.enumerations,
            sub: `${courseTotals.definitions} تعريف • ${courseTotals.enumerations} تعداد`,
            icon: Layers,
            color: 'text-[#DFC293]',
            tab: 'glossary' as ActiveTab
          },
          {
            label: 'ملفات PDF مرفوعة',
            value: pdfCount,
            sub: 'حفظ محلي آمن',
            icon: FileText,
            color: 'text-emerald-400',
            tab: 'pdfs' as ActiveTab
          }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTab(card.tab)}
              className="glass-panel rounded-xl border border-slate-800/80 hover:border-[#C5A572]/50 p-4 text-right transition group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]"
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-5 h-5 ${card.color}`} />
                <span className="text-[11px] text-slate-400 group-hover:text-[#DFC293] transition">فتح ←</span>
              </div>
              <div className="text-2xl font-black text-slate-50 tabular-nums">{card.value}</div>
              <div className="text-xs font-bold text-slate-200 mt-1">{card.label}</div>
              <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">{card.sub}</div>
            </button>
          );
        })}
      </section>

      {/* Selected Chapter Executive Digest */}
      <section className="glass-panel rounded-2xl border border-slate-800/80 p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold text-[#C5A572]">
              ملخص الفصل المحدد حالياً — الفصل {selectedChapter.number} ({selectedChapter.pageCount} صفحة)
            </span>
            <h3 className="text-xl font-extrabold text-slate-50 mt-1">{selectedChapter.title}</h3>
            <p className="text-sm text-slate-400 mt-1">{selectedChapter.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab('mcq')}
              className="px-3.5 py-2 rounded-lg bg-[#006747]/20 border border-[#00A86B]/40 text-[#00A86B] hover:bg-[#006747]/30 text-xs font-bold transition"
            >
              25 سؤال MCQ
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('truefalse')}
              className="px-3.5 py-2 rounded-lg bg-[#C5A572]/15 border border-[#C5A572]/40 text-[#DFC293] hover:bg-[#C5A572]/25 text-xs font-bold transition"
            >
              25 صح وخطأ
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('examples')}
              className="px-3.5 py-2 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-300 hover:bg-sky-500/25 text-xs font-bold transition"
            >
              4 أمثلة تطبيقية
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('essays')}
              className="px-3.5 py-2 rounded-lg bg-[#8B0000]/25 border border-[#DC143C]/40 text-rose-300 hover:bg-[#8B0000]/40 text-xs font-bold transition"
            >
              5 أسئلة مقالية
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-[#DFC293] flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>أبرز المرتكزات العلمية في هذا الفصل</span>
            </h4>
            <ul className="space-y-2.5">
              {selectedChapter.summaryPoints.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed bg-slate-900/60 border border-slate-800/80 rounded-xl p-3"
                >
                  <span className="shrink-0 w-6 h-6 rounded-lg bg-[#006747]/25 border border-[#00A86B]/30 text-[#00A86B] text-xs font-bold flex items-center justify-center tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold text-[#00A86B] flex items-center gap-2">
              <Target className="w-4 h-4" />
              <span>المعادلات والنماذج الحاكمة للفصل</span>
            </h4>
            <div className="space-y-3">
              {(selectedChapter.keyFormulas ?? []).map((item, idx) => (
                <article
                  key={idx}
                  className="rounded-xl bg-slate-900/80 border border-[#C5A572]/30 p-4 space-y-2"
                >
                  <div className="text-xs font-bold text-[#DFC293]">{item.title}</div>
                  <div className="text-sm font-extrabold text-slate-50 bg-slate-950/80 border border-slate-800 rounded-lg p-3 leading-relaxed">
                    {item.formula}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.note}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* All 6 Chapters Mastery Matrix */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-100">خريطة الفصول الستة ومستوى الإنجاز</h3>
          <span className="text-xs text-slate-400">اضغط على أي فصل للانتقال المباشر إليه</span>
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
                    ? 'border-[#00A86B] ring-1 ring-[#00A86B]/40 glow-heritage'
                    : 'border-slate-800/80 hover:border-[#C5A572]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="px-2.5 py-1 rounded-lg bg-[#006747]/25 border border-[#00A86B]/30 text-[#00A86B] text-xs font-extrabold tabular-nums">
                    الفصل {ch.number}
                  </span>
                  <span className="text-xs font-bold text-[#DFC293] tabular-nums">{chPct}% إتقان</span>
                </div>
                <h4 className="text-sm font-extrabold text-slate-100 leading-snug line-clamp-2">{ch.title}</h4>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{ch.subtitle}</p>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-l from-[#00A86B] to-[#C5A572] transition-all"
                    style={{ width: `${chPct}%` }}
                  />
                </div>
                <div className="grid grid-cols-4 gap-1.5 pt-1 text-center text-[11px] tabular-nums">
                  <div className="rounded-lg bg-slate-900/80 py-1.5 px-1 border border-slate-800">
                    <div className="font-bold text-slate-100">
                      {chMcqDone}/{ch.mcqs.length}
                    </div>
                    <div className="text-slate-400 text-[10px]">MCQ</div>
                  </div>
                  <div className="rounded-lg bg-slate-900/80 py-1.5 px-1 border border-slate-800">
                    <div className="font-bold text-slate-100">
                      {chTfDone}/{ch.trueFalse.length}
                    </div>
                    <div className="text-slate-400 text-[10px]">صح/خطأ</div>
                  </div>
                  <div className="rounded-lg bg-slate-900/80 py-1.5 px-1 border border-slate-800">
                    <div className="font-bold text-slate-100">{ch.appliedExamples.length}</div>
                    <div className="text-slate-400 text-[10px]">أمثلة</div>
                  </div>
                  <div className="rounded-lg bg-slate-900/80 py-1.5 px-1 border border-slate-800">
                    <div className="font-bold text-slate-100">{ch.essays.length}</div>
                    <div className="text-slate-400 text-[10px]">مقالي</div>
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
