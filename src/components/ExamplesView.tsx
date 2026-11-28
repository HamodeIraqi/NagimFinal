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
      <section className="glass-panel rounded-2xl border border-sky-200/90 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-extrabold text-sky-700 tabular-nums">
            أسئلة وأمثلة وحالات تطبيقية محلولة • {list.length} حالات
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-1">
            {showAllChapters
              ? 'جميع الأمثلة والحالات التطبيقية في المادة (24 حالة — 4 لكل فصل)'
              : `الفصل ${selectedChapter.number}: 4 أمثلة وحالات تطبيقية متقدمة`}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAllChapters((prev) => !prev)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-sky-200 text-slate-700 hover:border-sky-400 transition"
          >
            {showAllChapters ? 'عرض الفصل الحالي فقط (4)' : 'عرض كل الفصول (24)'}
          </button>
          <button
            type="button"
            onClick={handleToggleAll}
            className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-sky-600 hover:bg-sky-700 text-white transition"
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
              className="glass-panel rounded-2xl border border-sky-200/90 overflow-hidden"
            >
              <div className="p-5 md:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-100 border border-sky-200 text-sky-900 text-xs font-black tabular-nums">
                      <FlaskConical className="w-3.5 h-3.5 text-sky-700" />
                      مثال وحالة #{idx + 1}
                    </span>
                    {showAllChapters && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                        الفصل {chapterNumber}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-800 text-[11px] font-bold">
                      {ex.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleOne(ex.id)}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-sky-700 hover:text-sky-900 transition"
                  >
                    <span>{expanded ? 'إخفاء الحل' : 'عرض الحل التحليلي'}</span>
                    {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                <h3 className="text-lg font-black text-slate-900">{ex.title}</h3>

                <div className="rounded-xl bg-sky-50/70 border border-sky-200/80 p-4 space-y-1.5">
                  <div className="text-xs font-extrabold text-sky-800">السيناريو والحالة العملية:</div>
                  <p className="text-sm text-slate-800 leading-relaxed">{ex.scenario}</p>
                </div>

                <div className="rounded-xl bg-sky-600/10 border border-sky-300 p-4">
                  <div className="text-xs font-black text-sky-900 mb-1">المطلوب التحليلي:</div>
                  <p className="text-sm font-extrabold text-slate-900 leading-relaxed">{ex.question}</p>
                </div>

                {expanded && (
                  <div className="space-y-3 pt-1">
                    <div className="text-xs font-black text-emerald-800 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      <span>خطوات الحل والتحليل النموذجي:</span>
                    </div>
                    <ol className="space-y-2.5">
                      {ex.solutionSteps.map((step, sIdx) => (
                        <li
                          key={sIdx}
                          className="flex items-start gap-3 rounded-xl bg-white border border-sky-200/80 p-3.5 text-sm text-slate-800 leading-relaxed"
                        >
                          <span className="shrink-0 w-6 h-6 rounded-lg bg-sky-600 text-white text-xs font-black flex items-center justify-center tabular-nums">
                            {sIdx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>

                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5">
                      <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div className="text-sm text-slate-900 leading-relaxed">
                        <strong className="text-amber-900 ml-1">الخلاصة الامتحانية:</strong>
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
