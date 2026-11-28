import { useState } from 'react';
import { Check, Eye, EyeOff, Flame, RotateCcw, Search, Shuffle, X } from 'lucide-react';
import { chapters } from '../data';
import type { ChapterData, TrueFalseQuestion } from '../types/course';

interface TrueFalseViewProps {
  selectedChapter: ChapterData;
  answers: Record<string, boolean>;
  onSelectAnswer: (questionId: string, val: boolean) => void;
  onReset: (questionIds: string[]) => void;
}

export default function TrueFalseView({
  selectedChapter,
  answers,
  onSelectAnswer,
  onReset
}: TrueFalseViewProps) {
  const [mode, setMode] = useState<'chapter' | 'all' | 'mixed25'>('chapter');
  const [revealAll, setRevealAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mixedSeed, setMixedSeed] = useState(1);

  const allItems = chapters.flatMap((ch) =>
    ch.trueFalse.map((q) => ({ q, chapterNumber: ch.number }))
  );

  let sourceList: Array<{ q: TrueFalseQuestion; chapterNumber: number }>;
  if (mode === 'all') {
    sourceList = allItems;
  } else if (mode === 'mixed25') {
    // Deterministic shuffle per seed selecting 25 balanced questions across all 6 chapters
    const copy = [...allItems];
    let s = mixedSeed * 9301 + 49297;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    sourceList = copy.slice(0, 25);
  } else {
    sourceList = selectedChapter.trueFalse.map((q) => ({
      q,
      chapterNumber: selectedChapter.number
    }));
  }

  const filtered = sourceList.filter(({ q }) => {
    if (!searchQuery.trim()) return true;
    const needle = searchQuery.trim().toLowerCase();
    return `${q.statement} ${q.topic} ${q.explanation}`.toLowerCase().includes(needle);
  });

  const answeredCount = sourceList.filter(({ q }) => answers[q.id] !== undefined).length;
  const correctCount = sourceList.filter(({ q }) => answers[q.id] === q.isTrue).length;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  return (
    <div className="space-y-5">
      <section className="glass-panel rounded-2xl border border-slate-800/80 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-[#DFC293] tabular-nums">
              أسئلة الصواب والخطأ مع التصحيح الأكاديمي • {sourceList.length} سؤال
            </div>
            <h2 className="text-xl font-extrabold text-slate-50 mt-1">
              {mode === 'chapter'
                ? `الفصل ${selectedChapter.number}: ${selectedChapter.title}`
                : mode === 'mixed25'
                ? 'اختبار سريع شامل (25 سؤال صح وخطأ من جميع الفصول)'
                : 'بنك الصواب والخطأ الكامل (150 سؤالاً)'}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode('chapter')}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                mode === 'chapter'
                  ? 'bg-[#006747]/30 border-[#00A86B] text-[#00A86B]'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              الفصل الحالي (25)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('mixed25');
                setMixedSeed((n) => n + 1);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                mode === 'mixed25'
                  ? 'bg-[#C5A572]/20 border-[#C5A572] text-[#DFC293]'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>25 سؤال شامل عشوائي</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('all')}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                mode === 'all'
                  ? 'bg-[#C5A572]/20 border-[#C5A572] text-[#DFC293]'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              الكل (150)
            </button>
            <button
              type="button"
              onClick={() => setRevealAll((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                revealAll
                  ? 'bg-[#006747] border-[#00A86B] text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-200'
              }`}
            >
              {revealAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{revealAll ? 'إخفاء الحلول' : 'إظهار الحلول والتصحيح'}</span>
            </button>
            <button
              type="button"
              onClick={() => onReset(sourceList.map((item) => item.q.id))}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 border border-slate-700 text-slate-300 hover:border-[#DC143C] hover:text-rose-300 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">المجاب عليها</div>
            <div className="text-lg font-black text-slate-100 tabular-nums">
              {answeredCount} / {sourceList.length}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">الإجابات الصحيحة</div>
            <div className="text-lg font-black text-[#00A86B] tabular-nums">{correctCount}</div>
          </div>
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">نسبة الدقة</div>
            <div className="text-lg font-black text-[#DFC293] tabular-nums">{accuracy}%</div>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في عبارات الصواب والخطأ..."
            className="w-full rounded-xl bg-slate-950/90 border border-slate-800 pr-10 pl-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#C5A572]"
          />
        </div>
      </section>

      <div className="space-y-3.5">
        {filtered.map(({ q, chapterNumber }, idx) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const showFeedback = isAnswered || revealAll;

          return (
            <article
              key={q.id}
              className="glass-panel rounded-2xl border border-slate-800/80 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs font-extrabold tabular-nums">
                    #{idx + 1}
                  </span>
                  {mode !== 'chapter' && (
                    <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px] font-bold">
                      الفصل {chapterNumber}
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-800/90 text-slate-300 text-[11px]">
                    {q.topic}
                  </span>
                  {q.isHighYield && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#C5A572]/20 border border-[#C5A572]/40 text-[#DFC293] text-[11px] font-bold">
                      <Flame className="w-3 h-3" /> فخ امتحاني متوقع
                    </span>
                  )}
                </div>

                {showFeedback && (
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                      q.isTrue
                        ? 'bg-[#006747]/25 text-[#00A86B] border border-[#00A86B]/40'
                        : 'bg-[#8B0000]/25 text-rose-300 border border-[#DC143C]/40'
                    }`}
                  >
                    الإجابة الصحيحة: {q.isTrue ? 'صح ✓' : 'خطأ ✕'}
                  </span>
                )}
              </div>

              <p className="text-base font-bold text-slate-100 leading-relaxed">{q.statement}</p>

              <div className="grid grid-cols-2 gap-3 max-w-md">
                {[
                  { value: true, label: 'عبارة صحيحة (صح)', Icon: Check },
                  { value: false, label: 'عبارة خاطئة (خطأ)', Icon: X }
                ].map(({ value, label, Icon }) => {
                  const isPicked = picked === value;
                  const isRightOpt = q.isTrue === value;

                  let cls = 'bg-slate-900/80 border-slate-700 text-slate-200 hover:border-[#C5A572]';
                  if (showFeedback) {
                    if (isRightOpt) {
                      cls = 'bg-[#006747]/30 border-[#00A86B] text-emerald-100';
                    } else if (isPicked && !isRightOpt) {
                      cls = 'bg-[#8B0000]/30 border-[#DC143C] text-rose-100';
                    } else {
                      cls = 'bg-slate-950/60 border-slate-800 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={String(value)}
                      type="button"
                      onClick={() => onSelectAnswer(q.id, value)}
                      className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] ${cls}`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              {showFeedback && (
                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 text-sm text-slate-200 leading-relaxed">
                  <span className="font-extrabold text-[#DFC293] ml-1.5">التوضيح والتصحيح:</span>
                  {q.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
