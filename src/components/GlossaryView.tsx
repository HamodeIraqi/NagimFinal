import { useState } from 'react';
import { BookMarked, Eye, EyeOff, ListOrdered, Search } from 'lucide-react';
import { chapters } from '../data';
import type { ChapterData } from '../types/course';

interface GlossaryViewProps {
  selectedChapter: ChapterData;
}

export default function GlossaryView({ selectedChapter }: GlossaryViewProps) {
  const [scopeAll, setScopeAll] = useState(false);
  const [subTab, setSubTab] = useState<'both' | 'definitions' | 'enumerations'>('both');
  const [searchQuery, setSearchQuery] = useState('');
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const targetChapters = scopeAll ? chapters : [selectedChapter];
  const needle = searchQuery.trim().toLowerCase();

  const definitions = targetChapters.flatMap((ch) =>
    ch.definitions
      .filter((d) =>
        !needle
          ? true
          : `${d.term} ${d.englishTerm ?? ''} ${d.definition} ${d.distinction ?? ''}`
              .toLowerCase()
              .includes(needle)
      )
      .map((d) => ({ item: d, chapterNumber: ch.number }))
  );

  const enumerations = targetChapters.flatMap((ch) =>
    ch.enumerations
      .filter((en) =>
        !needle
          ? true
          : `${en.title} ${en.items.map((i) => `${i.label} ${i.detail ?? ''}`).join(' ')}`
              .toLowerCase()
              .includes(needle)
      )
      .map((en) => ({ item: en, chapterNumber: ch.number }))
  );

  return (
    <div className="space-y-5">
      <section className="glass-panel rounded-2xl border border-sky-200/90 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-extrabold text-sky-700 tabular-nums">
              بنك التعاريف المصطلحية والتعدادات والجداول المحورية • {definitions.length} تعريف • {enumerations.length} تعداد
            </div>
            <h2 className="text-xl font-black text-slate-900 mt-1">
              {scopeAll ? 'التعاريف والتعدادات الشاملة للمادة' : `الفصل ${selectedChapter.number}: التعاريف والتعداد`}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setScopeAll((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-sky-200 text-slate-700 hover:border-sky-400 transition"
            >
              {scopeAll ? 'الفصل الحالي فقط' : 'عرض جميع الفصول الستة'}
            </button>

            <button
              type="button"
              onClick={() => {
                setFlashcardMode((prev) => !prev);
                setRevealedIds({});
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                flashcardMode
                  ? 'bg-sky-600 border-sky-700 text-white'
                  : 'bg-sky-100 border-sky-300 text-sky-900 hover:bg-sky-200'
              }`}
            >
              {flashcardMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{flashcardMode ? 'إلغاء وضع اختبار الحفظ' : 'تفعيل وضع اختبار الحفظ (إخفاء)'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-sky-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن مصطلح، تعريف، تعداد، أو مصطلح إنجليزي (مثل Agile, ESG, SCAMPER)..."
              className="w-full rounded-xl bg-white border border-sky-200 pr-10 pl-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
            />
          </div>

          <div className="flex gap-2">
            {(
              [
                { id: 'both', label: 'الكل' },
                { id: 'definitions', label: `التعاريف (${definitions.length})` },
                { id: 'enumerations', label: `التعداد (${enumerations.length})` }
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setSubTab(btn.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition tabular-nums ${
                  subTab === btn.id
                    ? 'bg-sky-600 border-sky-700 text-white'
                    : 'bg-white border-sky-200 text-slate-700 hover:bg-sky-50'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {(subTab === 'both' || subTab === 'definitions') && (
        <section className="space-y-3">
          <h3 className="text-base font-black text-sky-950 flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-sky-600" />
            <span>التعاريف والمفاهيم الأساسية ({definitions.length})</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {definitions.map(({ item, chapterNumber }) => {
              const hidden = flashcardMode && !revealedIds[item.id];
              return (
                <article
                  key={item.id}
                  onClick={() =>
                    flashcardMode && setRevealedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                  className={`glass-panel rounded-2xl border border-sky-200/90 p-5 space-y-2.5 transition ${
                    flashcardMode ? 'cursor-pointer hover:border-sky-500' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base font-black text-slate-900">{item.term}</h4>
                    <div className="flex items-center gap-1.5">
                      {item.englishTerm && (
                        <span
                          dir="ltr"
                          className="px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-sky-800 text-[11px] font-mono font-bold"
                        >
                          {item.englishTerm}
                        </span>
                      )}
                      {scopeAll && (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                          ف{chapterNumber}
                        </span>
                      )}
                    </div>
                  </div>

                  {hidden ? (
                    <div className="rounded-xl bg-sky-50/70 border border-dashed border-sky-300 p-4 text-center text-xs font-bold text-sky-800">
                      اضغط على البطاقة لإظهار التعريف الدقيق
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-slate-800 leading-relaxed">{item.definition}</p>
                      {item.distinction && (
                        <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-950 leading-relaxed">
                          <strong className="text-amber-900">نقطة تمييز امتحانية:</strong> {item.distinction}
                        </div>
                      )}
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {(subTab === 'both' || subTab === 'enumerations') && (
        <section className="space-y-3 pt-2">
          <h3 className="text-base font-black text-sky-950 flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-sky-600" />
            <span>التعدادات والنقاط المحورية ({enumerations.length})</span>
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {enumerations.map(({ item, chapterNumber }) => {
              const hidden = flashcardMode && !revealedIds[item.id];
              return (
                <article
                  key={item.id}
                  onClick={() =>
                    flashcardMode && setRevealedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                  className={`glass-panel rounded-2xl border border-sky-200/90 p-5 space-y-3 ${
                    flashcardMode ? 'cursor-pointer hover:border-sky-500' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-sky-100 pb-3">
                    <h4 className="text-sm md:text-base font-black text-slate-900">{item.title}</h4>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-100 border border-sky-200 text-sky-900 text-xs font-black tabular-nums">
                        {item.count} نقاط
                      </span>
                      {scopeAll && (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                          ف{chapterNumber}
                        </span>
                      )}
                    </div>
                  </div>

                  {hidden ? (
                    <div className="rounded-xl bg-sky-50/70 border border-dashed border-sky-300 p-6 text-center text-xs font-bold text-sky-800">
                      اختبر نفسك في استحضار النقاط الـ {item.count} ثم اضغط لإظهار التعداد الكامل
                    </div>
                  ) : (
                    <ol className="space-y-2">
                      {item.items.map((entry, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm bg-sky-50/50 border border-sky-100 rounded-xl p-2.5"
                        >
                          <span className="shrink-0 w-5 h-5 rounded-md bg-sky-600 text-white text-[11px] font-black flex items-center justify-center tabular-nums mt-0.5">
                            {idx + 1}
                          </span>
                          <div className="leading-relaxed">
                            <span className="font-extrabold text-slate-900">{entry.label}</span>
                            {entry.detail && (
                              <span className="text-slate-600 text-xs block mt-0.5">{entry.detail}</span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
