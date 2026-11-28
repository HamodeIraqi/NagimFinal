import { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  RotateCcw,
  Search,
  XCircle
} from 'lucide-react';
import { chapters } from '../data';
import type { ChapterData, Difficulty, McqQuestion } from '../types/course';

interface McqBankViewProps {
  selectedChapter: ChapterData;
  answers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onResetChapter: (questionIds: string[]) => void;
}

const OPTION_LETTERS = ['أ', 'ب', 'ج', 'د'];

export default function McqBankView({
  selectedChapter,
  answers,
  onSelectAnswer,
  onResetChapter
}: McqBankViewProps) {
  const [scopeAll, setScopeAll] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'الكل'>('الكل');
  const [highYieldOnly, setHighYieldOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'unanswered' | 'wrong'>('all');
  const [revealAllAnswers, setRevealAllAnswers] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const sourceList: Array<{ q: McqQuestion; chapterNumber: number; chapterTitle: string }> = scopeAll
    ? chapters.flatMap((ch) =>
        ch.mcqs.map((q) => ({ q, chapterNumber: ch.number, chapterTitle: ch.title }))
      )
    : selectedChapter.mcqs.map((q) => ({
        q,
        chapterNumber: selectedChapter.number,
        chapterTitle: selectedChapter.title
      }));

  const filtered = sourceList.filter(({ q }) => {
    if (difficultyFilter !== 'الكل' && q.difficulty !== difficultyFilter) return false;
    if (highYieldOnly && !q.isHighYield) return false;
    const chosen = answers[q.id];
    if (statusFilter === 'unanswered' && chosen !== undefined) return false;
    if (statusFilter === 'wrong' && (chosen === undefined || chosen === q.correctIndex)) return false;
    if (searchQuery.trim()) {
      const needle = searchQuery.trim().toLowerCase();
      const hay = `${q.question} ${q.topic} ${q.explanation} ${q.options.join(' ')}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  const answeredCount = sourceList.filter(({ q }) => answers[q.id] !== undefined).length;
  const correctCount = sourceList.filter(({ q }) => answers[q.id] === q.correctIndex).length;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Sticky Controls Header */}
      <section className="glass-panel rounded-2xl border border-slate-800/80 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#00A86B]">
              <span>بنك أسئلة الاختيار من متعدد (MCQ)</span>
              <span>•</span>
              <span className="tabular-nums">{sourceList.length} سؤال متقدم</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-50 mt-1">
              {scopeAll ? 'جميع الفصول الستة (150 سؤال MCQ)' : `الفصل ${selectedChapter.number}: ${selectedChapter.title}`}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setScopeAll((prev) => !prev)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] ${
                scopeAll
                  ? 'bg-[#C5A572]/20 border-[#C5A572] text-[#DFC293]'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              {scopeAll ? 'عرض الفصل الحالي فقط (25)' : 'عرض كل الفصول (150)'}
            </button>

            <button
              type="button"
              onClick={() => setRevealAllAnswers((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] ${
                revealAllAnswers
                  ? 'bg-[#006747] border-[#00A86B] text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-[#00A86B]'
              }`}
            >
              {revealAllAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{revealAllAnswers ? 'إخفاء الإجابات التلقائية' : 'إظهار جميع الإجابات الصحيحة'}</span>
            </button>

            <button
              type="button"
              onClick={() => onResetChapter(sourceList.map((item) => item.q.id))}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 border border-slate-700 text-slate-300 hover:border-[#DC143C] hover:text-rose-300 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة التمرين</span>
            </button>
          </div>
        </div>

        {/* Score Telemetry Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">المجاب عليها</div>
            <div className="text-lg font-black text-slate-100 tabular-nums">
              {answeredCount} / {sourceList.length}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">إجابات صحيحة</div>
            <div className="text-lg font-black text-[#00A86B] tabular-nums">{correctCount}</div>
          </div>
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">إجابات خاطئة</div>
            <div className="text-lg font-black text-[#DC143C] tabular-nums">{answeredCount - correctCount}</div>
          </div>
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">دقة الإجابة</div>
            <div className="text-lg font-black text-[#DFC293] tabular-nums">{accuracy}%</div>
          </div>
        </div>

        {/* Filters Row */}
        <div className="flex flex-col md:flex-row gap-3 pt-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث داخل الأسئلة أو المحاور أو الشروحات..."
              className="w-full rounded-xl bg-slate-950/90 border border-slate-800 pr-10 pl-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#C5A572] focus:ring-1 focus:ring-[#C5A572]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['الكل', 'متوسط', 'صعب', 'متقدم جداً'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficultyFilter(level)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                  difficultyFilter === level
                    ? 'bg-[#006747]/30 border-[#00A86B] text-[#00A86B]'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {level}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setHighYieldOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                highYieldOnly
                  ? 'bg-[#C5A572]/20 border-[#C5A572] text-[#DFC293]'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>المتوقعة جداً</span>
            </button>

            <select
              aria-label="تصفية حسب حالة الإجابة"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'unanswered' | 'wrong')}
              className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 focus:outline-none focus:border-[#C5A572]"
            >
              <option value="all">كل الحالات</option>
              <option value="unanswered">غير المجابة فقط</option>
              <option value="wrong">الأخطاء للمراجعة</option>
            </select>
          </div>
        </div>
      </section>

      {/* Questions List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl border border-slate-800 p-10 text-center text-slate-400">
            لا توجد أسئلة مطابقة لعوامل التصفية الحالية.
          </div>
        ) : (
          filtered.map(({ q, chapterNumber }, idx) => {
            const selectedOpt = answers[q.id];
            const isAnswered = selectedOpt !== undefined;
            const showFeedback = isAnswered || revealAllAnswers;

            return (
              <article
                key={q.id}
                className="glass-panel rounded-2xl border border-slate-800/80 p-5 md:p-6 space-y-4 transition hover:border-slate-700"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs font-extrabold tabular-nums">
                      سؤال #{idx + 1}
                    </span>
                    {scopeAll && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px] font-bold">
                        الفصل {chapterNumber}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-800/90 text-slate-300 text-[11px] font-semibold">
                      {q.topic}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${
                        q.difficulty === 'متقدم جداً'
                          ? 'bg-[#8B0000]/25 border-[#DC143C]/40 text-rose-300'
                          : q.difficulty === 'صعب'
                          ? 'bg-[#C5A572]/15 border-[#C5A572]/40 text-[#DFC293]'
                          : 'bg-[#006747]/20 border-[#00A86B]/30 text-[#00A86B]'
                      }`}
                    >
                      {q.difficulty}
                    </span>
                    {q.isHighYield && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#C5A572]/20 border border-[#C5A572]/50 text-[#DFC293] text-[11px] font-bold">
                        <Flame className="w-3 h-3" />
                        متوقع جداً
                      </span>
                    )}
                  </div>

                  {isAnswered && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold ${
                        selectedOpt === q.correctIndex ? 'text-[#00A86B]' : 'text-[#DC143C]'
                      }`}
                    >
                      {selectedOpt === q.correctIndex ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> إجابة صحيحة
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" /> إجابة خاطئة
                        </>
                      )}
                    </span>
                  )}
                </div>

                <h3 className="text-base md:text-lg font-bold text-slate-50 leading-relaxed">{q.question}</h3>

                <div className="grid grid-cols-1 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = optIdx === q.correctIndex;
                    const isPicked = selectedOpt === optIdx;

                    let cardStyle =
                      'bg-slate-900/70 border-slate-800 hover:border-[#C5A572]/60 text-slate-200';
                    if (showFeedback) {
                      if (isCorrect) {
                        cardStyle =
                          'bg-[#006747]/25 border-[#00A86B] text-emerald-100 shadow-[0_0_16px_rgba(0,168,107,0.16)]';
                      } else if (isPicked && !isCorrect) {
                        cardStyle = 'bg-[#8B0000]/25 border-[#DC143C] text-rose-100';
                      } else {
                        cardStyle = 'bg-slate-950/60 border-slate-800/60 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => onSelectAnswer(q.id, optIdx)}
                        className={`w-full text-right rounded-xl border p-3.5 flex items-start gap-3 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] ${cardStyle}`}
                      >
                        <span
                          className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold border ${
                            showFeedback && isCorrect
                              ? 'bg-[#00A86B] border-[#00A86B] text-slate-950'
                              : showFeedback && isPicked && !isCorrect
                              ? 'bg-[#DC143C] border-[#DC143C] text-white'
                              : 'bg-slate-950 border-slate-700 text-slate-300'
                          }`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="text-sm leading-relaxed flex-1">{opt}</span>
                        {showFeedback && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-[#00A86B] shrink-0 mt-0.5" />
                        )}
                        {showFeedback && isPicked && !isCorrect && (
                          <XCircle className="w-5 h-5 text-[#DC143C] shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {showFeedback && (
                  <div className="rounded-xl bg-slate-950/80 border border-[#C5A572]/35 p-4 space-y-1.5">
                    <div className="text-xs font-extrabold text-[#DFC293]">
                      التعليل الأكاديمي والإجابة الصحيحة ({OPTION_LETTERS[q.correctIndex]}):
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed">{q.explanation}</p>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
