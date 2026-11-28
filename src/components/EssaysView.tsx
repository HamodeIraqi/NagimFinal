import { useState } from 'react';
import { Award, ChevronDown, ChevronUp, Copy, Check, Flame, PenTool } from 'lucide-react';
import { chapters } from '../data';
import type { ChapterData, EssayQuestion } from '../types/course';

interface EssaysViewProps {
  selectedChapter: ChapterData;
}

export default function EssaysView({ selectedChapter }: EssaysViewProps) {
  const [showAllChapters, setShowAllChapters] = useState(false);
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
  const [expandAll, setExpandAll] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const items: Array<{ essay: EssayQuestion; chapterNumber: number }> = showAllChapters
    ? chapters.flatMap((ch) => ch.essays.map((essay) => ({ essay, chapterNumber: ch.number })))
    : selectedChapter.essays.map((essay) => ({ essay, chapterNumber: selectedChapter.number }));

  const isExpanded = (id: string) => (openMap[id] !== undefined ? openMap[id] : expandAll);

  const handleCopy = async (essay: EssayQuestion) => {
    const formatted = [
      `السؤال: ${essay.question}`,
      `\nالمقدمة: ${essay.modelAnswerIntro}`,
      ...essay.keyPoints.map((kp) => `\n${kp.heading}:\n${kp.detail}`),
      `\nالخاتمة: ${essay.conclusion}`,
      `\nنصيحة امتحانية: ${essay.examTips}`
    ].join('\n');

    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(essay.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="space-y-5">
      <section className="glass-panel rounded-2xl border border-sky-200/90 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-extrabold text-sky-700 tabular-nums">
            الأسئلة المقالية القوية والمتوقعة للدراسات العليا • {items.length} أسئلة نموذجية
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-1">
            {showAllChapters
              ? 'بنك الأسئلة المقالية الشامل (30 سؤالاً قوياً — 5 لكل فصل)'
              : `الفصل ${selectedChapter.number}: 5 أسئلة مقالية محورية بإجاباتها النموذجية`}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAllChapters((prev) => !prev)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-sky-200 text-slate-700 hover:border-sky-400 transition"
          >
            {showAllChapters ? 'الفصل الحالي فقط (5)' : 'جميع الفصول (30)'}
          </button>
          <button
            type="button"
            onClick={() => {
              setExpandAll((prev) => !prev);
              setOpenMap({});
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-sky-600 hover:bg-sky-700 text-white transition"
          >
            {expandAll ? 'إخفاء الإجابات للمراجعة' : 'إظهار جميع الإجابات النموذجية'}
          </button>
        </div>
      </section>

      <div className="space-y-4">
        {items.map(({ essay, chapterNumber }, idx) => {
          const open = isExpanded(essay.id);
          return (
            <article
              key={essay.id}
              className="glass-panel rounded-2xl border border-sky-200/90 p-5 md:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-100 border border-sky-200 text-sky-900 text-xs font-black tabular-nums">
                    <PenTool className="w-3.5 h-3.5 text-sky-700" />
                    مقالي #{idx + 1}
                  </span>
                  {showAllChapters && (
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                      الفصل {chapterNumber}
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-bold">
                    {essay.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold">
                    <Flame className="w-3 h-3 text-amber-600" />
                    {essay.expectedImportance}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(essay)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-sky-200 text-xs font-bold text-slate-700 hover:border-sky-400 transition"
                    title="نسخ السؤال والإجابة النموذجية"
                  >
                    {copiedId === essay.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" /> تم النسخ
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-sky-600" /> نسخ
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenMap((prev) => ({ ...prev, [essay.id]: !open }))}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-sky-700 hover:text-sky-900 transition"
                  >
                    <span>{open ? 'طي الإجابة' : 'عرض الإجابة النموذجية'}</span>
                    {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <h3 className="text-base md:text-lg font-black text-slate-900 leading-relaxed">
                {essay.question}
              </h3>

              {open && (
                <div className="space-y-4 pt-2 border-t border-sky-100">
                  <div className="rounded-xl bg-sky-50/75 border border-sky-200 p-4 space-y-1">
                    <div className="text-xs font-black text-sky-800">أولاً: المدخل والتمهيد الأكاديمي</div>
                    <p className="text-sm text-slate-800 leading-relaxed">{essay.modelAnswerIntro}</p>
                  </div>

                  <div className="space-y-3">
                    <div className="text-xs font-black text-sky-900">ثانياً: محاور التحليل والإجابة النموذجية</div>
                    {essay.keyPoints.map((kp, kIdx) => (
                      <div
                        key={kIdx}
                        className="rounded-xl bg-white border border-sky-200/80 p-4 space-y-1.5"
                      >
                        <h4 className="text-sm font-black text-sky-950">{kp.heading}</h4>
                        <p className="text-sm text-slate-700 leading-relaxed">{kp.detail}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-1">
                    <div className="text-xs font-black text-emerald-800">ثالثاً: الخلاصة الاستنتاجية</div>
                    <p className="text-sm text-emerald-950 leading-relaxed">{essay.conclusion}</p>
                  </div>

                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5">
                    <Award className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm text-slate-900 leading-relaxed">
                      <strong className="text-amber-900 ml-1">نصيحة للحصول على الدرجة الكاملة:</strong>
                      {essay.examTips}
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
