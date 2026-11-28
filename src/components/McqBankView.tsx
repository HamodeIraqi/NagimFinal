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
      <section className="glass-panel rounded-2xl border border-sky-200/90 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold text-sky-700">
              <span>بنك أسئلة الاختيار من متعدد (MCQ)</span>
              <span>•</span>
              <span className="tabular-nums">{sourceList.length} سؤال متقدم</span>
            </div>
            <h2 className="text-xl font-black text-slate-900 mt-1">
              {scopeAll ? 'جميع الفصول الستة (150 سؤال MCQ)' : `الفصل ${selectedChapter.number}: ${selectedChapter.title}`}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setScopeAll((prev) => !prev)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                scopeAll
                  ? 'bg-sky-100 border-sky-400 text-sky-900'
                  : 'bg-white border-sky-200 text-slate-700 hover:border-sky-400'
              }`}
            >
              {scopeAll ? 'عرض الفصل الحالي فقط (25)' : 'عرض كل الفصول (150)'}
            </button>

            <button
              type="button"
              onClick={() => setRevealAllAnswers((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                revealAllAnswers
                  ? 'bg-emerald-600 border-emerald-700 text-white'
                  : 'bg-sky-600 hover:bg-sky-700 border-sky-700 text-white'
              }`}
            >
              {revealAllAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{revealAllAnswers ? 'إخفاء الإجابات التلقائية' : 'إظهار جميع الإجابات الصحيحة'}</span>
            </button>

            <button
              type="button"
              onClick={() => onResetChapter(sourceList.map((item) => item.q.id))}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:border-rose-300 hover:text-rose-700 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة التمرين</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="rounded-xl bg-sky-50/80 border border-sky-200 p-3">
            <div className="text-[11px] font-bold text-slate-600">المجاب عليها</div>
            <div className="text-lg font-black text-slate-900 tabular-nums">
              {answeredCount} / {sourceList.length}
            </div>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
            <div className="text-[11px] font-bold text-emerald-800">إجابات صحيحة</div>
            <div className="text-lg font-black text-emerald-700 tabular-nums">{correctCount}</div>
          </div>
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3">
            <div className="text-[11px] font-bold text-rose-800">إجابات خاطئة</div>
            <div className="text-lg font-black text-rose-700 tabular-nums">{answeredCount - correctCount}</div>
          </div>
          <div className="rounded-xl bg-sky-50/80 border border-sky-200 p-3">
            <div className="text-[11px] font-bold text-sky-800">دقة الإجابة</div>
            <div className="text-lg font-black text-sky-700 tabular-nums">{accuracy}%</div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3 pt-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-sky-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث داخل الأسئلة أو المحاور أو الشروحات..."
              className="w-full rounded-xl bg-white border border-sky-200 pr-10 pl-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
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
                    ? 'bg-sky-600 border-sky-700 text-white'
                    : 'bg-white border-sky-200 text-slate-700 hover:bg-sky-50'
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
                  ? 'bg-amber-100 border-amber-400 text-amber-900'
                  : 'bg-white border-sky-200 text-slate-700 hover:bg-sky-50'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              <span>المتوقعة جداً</span>
            </button>

            <select
              aria-label="تصفية حسب حالة الإجابة"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'unanswered' | 'wrong')}
              className="rounded-lg bg-white border border-sky-200 px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-sky-500"
            >
              <option value="all">كل الحالات</option>
              <option value="unanswered">غير المجابة فقط</option>
              <option value="wrong">الأخطاء للمراجعة</option>
            </select>
          </div>
        </div>
      </section>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl border border-sky-200 p-10 text-center text-slate-500">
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
                className="glass-panel rounded-2xl border border-sky-200/90 p-5 md:p-6 space-y-4 transition hover:border-sky-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-sky-100 border border-sky-200 text-sky-900 text-xs font-black tabular-nums">
                      سؤال #{idx + 1}
                    </span>
                    {scopeAll && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                        الفصل {chapterNumber}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-md bg-sky-50 text-sky-800 border border-sky-100 text-[11px] font-bold">
                      {q.topic}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${
                        q.difficulty === 'متقدم جداً'
                          ? 'bg-rose-50 border-rose-200 text-rose-800'
                          : q.difficulty === 'صعب'
                          ? 'bg-amber-50 border-amber-200 text-amber-800'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      }`}
                    >
                      {q.difficulty}
                    </span>
                    {q.isHighYield && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-extrabold">
                        <Flame className="w-3 h-3 text-amber-600" />
                        متوقع جداً
                      </span>
                    )}
                  </div>

                  {isAnswered && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-extrabold ${
                        selectedOpt === q.correctIndex ? 'text-emerald-700' : 'text-rose-700'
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

                <h3 className="text-base md:text-lg font-extrabold text-slate-900 leading-relaxed">{q.question}</h3>

                <div className="grid grid-cols-1 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = optIdx === q.correctIndex;
                    const isPicked = selectedOpt === optIdx;

                    let cardStyle =
                      'bg-sky-50/40 border-sky-200/80 hover:border-sky-500 hover:bg-sky-50 text-slate-800';
                    if (showFeedback) {
                      if (isCorrect) {
                        cardStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                      } else if (isPicked && !isCorrect) {
                        cardStyle = 'bg-rose-50 border-rose-500 text-rose-950';
                      } else {
                        cardStyle = 'bg-slate-50 border-slate-200 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => onSelectAnswer(q.id, optIdx)}
                        className={`w-full text-right rounded-xl border p-3.5 flex items-start gap-3 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${cardStyle}`}
                      >
                        <span
                          className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black border ${
                            showFeedback && isCorrect
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : showFeedback && isPicked && !isCorrect
                              ? 'bg-rose-600 border-rose-600 text-white'
                              : 'bg-white border-sky-200 text-sky-800'
                          }`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="text-sm leading-relaxed flex-1">{opt}</span>
                        {showFeedback && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        )}
                        {showFeedback && isPicked && !isCorrect && (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {showFeedback && (
                  <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 space-y-1">
                    <div className="text-xs font-black text-sky-900">
                      التعليل الأكاديمي والإجابة الصحيحة ({OPTION_LETTERS[q.correctIndex]}):
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed">{q.explanation}</p>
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
