import { useState } from 'react';
import { ChevronDown, ChevronUp, FlaskConical, Lightbulb, Sparkles } from 'lucide-react';
import { chapters } from '../data';
import type { ChapterData } from '../types/course';

interface ExamplesViewProps {
  selectedChapter: ChapterData;
}

export default function ExamplesView({ selectedChapter }: ExamplesViewProps) {
  const [showAllChapters, setShowAllChapters] = useState(false);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [expandAll, setExpandAll] = useState(true);

  const list = showAllChapters
    ? chapters.flatMap((ch) =>
        ch.appliedExamples.map((ex) => ({ ex, chapterNumber: ch.number, chapterTitle: ch.title }))
      )
    : selectedChapter.appliedExamples.map((ex) => ({
        ex,
        chapterNumber: selectedChapter.number,
        chapterTitle: selectedChapter.title
      }));

  const isOpen = (id: string) => (openIds[id] !== undefined ? openIds[id] : expandAll);

  const toggleOne = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !isOpen(id) }));
  };

  const handleToggleAll = () => {
    const next = !expandAll;
    setExpandAll(next);
    setOpenIds({});
  };

  return (
    <div className="space-y-5">
      <section className="glass-panel rounded-2xl border border-slate-800/80 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-sky-400 tabular-nums">
            أسئلة وأمثلة وحالات تطبيقية محلولة • {list.length} حالات
          </div>
          <h2 className="text-xl font-extrabold text-slate-50 mt-1">
            {showAllChapters
              ? 'جميع الأمثلة والحالات التطبيقية في المادة (24 حالة — 4 لكل فصل)'
              : `الفصل ${selectedChapter.number}: 4 أمثلة وحالات تطبيقية متقدمة`}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAllChapters((prev) => !prev)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 border border-slate-700 text-slate-200 hover:border-[#C5A572] transition"
          >
            {showAllChapters ? 'عرض الفصل الحالي فقط (4)' : 'عرض كل الفصول (24)'}
          </button>
          <button
            type="button"
            onClick={handleToggleAll}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#006747]/25 border border-[#00A86B]/40 text-[#00A86B] hover:bg-[#006747]/40 transition"
          >
            {expandAll ? 'إخفاء خطوات الحل للمراجعة الذاتية' : 'إظهار جميع الحلول النموذجية'}
          </button>
        </div>
      </section>

      <div className="space-y-4">
        {list.map(({ ex, chapterNumber }, idx) => {
          const expanded = isOpen(ex.id);
          return (
            <article
              key={ex.id}
              className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden"
            >
              <div className="p-5 md:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-extrabold tabular-nums">
                      <FlaskConical className="w-3.5 h-3.5" />
                      مثال وحالة #{idx + 1}
                    </span>
                    {showAllChapters && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px] font-bold">
                        الفصل {chapterNumber}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-md bg-[#C5A572]/15 border border-[#C5A572]/35 text-[#DFC293] text-[11px] font-bold">
                      {ex.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleOne(ex.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-[#DFC293] transition"
                  >
                    <span>{expanded ? 'إخفاء الحل' : 'عرض الحل التحليلي'}</span>
                    {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                <h3 className="text-lg font-extrabold text-slate-50">{ex.title}</h3>

                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2">
                  <div className="text-xs font-bold text-slate-400">السيناريو والحالة العملية:</div>
                  <p className="text-sm text-slate-200 leading-relaxed">{ex.scenario}</p>
                </div>

                <div className="rounded-xl bg-[#006747]/15 border border-[#00A86B]/30 p-4">
                  <div className="text-xs font-bold text-[#00A86B] mb-1">المطلوب التحليلي:</div>
                  <p className="text-sm font-bold text-slate-100 leading-relaxed">{ex.question}</p>
                </div>

                {expanded && (
                  <div className="space-y-3 pt-1">
                    <div className="text-xs font-extrabold text-[#DFC293] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>خطوات الحل والتحليل النموذجي:</span>
                    </div>
                    <ol className="space-y-2.5">
                      {ex.solutionSteps.map((step, sIdx) => (
                        <li
                          key={sIdx}
                          className="flex items-start gap-3 rounded-xl bg-slate-950/80 border border-slate-800/80 p-3.5 text-sm text-slate-200 leading-relaxed"
                        >
                          <span className="shrink-0 w-6 h-6 rounded-lg bg-[#006747] text-white text-xs font-black flex items-center justify-center tabular-nums">
                            {sIdx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>

                    <div className="rounded-xl bg-[#C5A572]/10 border border-[#C5A572]/35 p-3.5 flex items-start gap-2.5">
                      <Lightbulb className="w-5 h-5 text-[#DFC293] shrink-0 mt-0.5" />
                      <div className="text-sm text-slate-100 leading-relaxed">
                        <strong className="text-[#DFC293] ml-1">الخلاصة الامتحانية:</strong>
                        {ex.keyTakeaway}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
