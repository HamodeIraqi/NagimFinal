import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, Play, RotateCcw, Target, XCircle } from 'lucide-react';
import { chapters } from '../data';
import type { McqQuestion, TrueFalseQuestion } from '../types/course';

type ExamItem =
  | { kind: 'mcq'; chapterNumber: number; data: McqQuestion }
  | { kind: 'tf'; chapterNumber: number; data: TrueFalseQuestion };

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function MockExamView() {
  const [selectedChapterIds, setSelectedChapterIds] = useState<string[]>(chapters.map((c) => c.id));
  const [mcqCount, setMcqCount] = useState(25);
  const [tfCount, setTfCount] = useState(25);
  const [durationMins, setDurationMins] = useState(40);

  const [examItems, setExamItems] = useState<ExamItem[]>([]);
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [mcqResp, setMcqResp] = useState<Record<string, number>>({});
  const [tfResp, setTfResp] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!started || submitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, submitted]);

  const toggleChapter = (id: string) => {
    setSelectedChapterIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const startExam = () => {
    const chosenChapters = chapters.filter((c) => selectedChapterIds.includes(c.id));
    const mcqPool: ExamItem[] = shuffleArray(
      chosenChapters.flatMap((c) =>
        c.mcqs.map((data) => ({ kind: 'mcq' as const, chapterNumber: c.number, data }))
      )
    ).slice(0, mcqCount);

    const tfPool: ExamItem[] = shuffleArray(
      chosenChapters.flatMap((c) =>
        c.trueFalse.map((data) => ({ kind: 'tf' as const, chapterNumber: c.number, data }))
      )
    ).slice(0, tfCount);

    setExamItems([...mcqPool, ...tfPool]);
    setMcqResp({});
    setTfResp({});
    setSubmitted(false);
    setSecondsLeft(durationMins * 60);
    setStarted(true);
  };

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (!started) {
    return (
      <section className="glass-panel rounded-2xl border border-slate-800/80 p-6 md:p-8 max-w-4xl mx-auto space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A572]/15 border border-[#C5A572]/40 text-[#DFC293] text-xs font-bold">
            <Target className="w-4 h-4" />
            <span>محاكي الامتحان النهائي للدراسات العليا</span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-50">اختبر جاهزيتك بامتحان زمني شامل</h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            اختر الفصول المشمولة وعدد أسئلة الاختيار من متعدد والصواب والخطأ والمدة الزمنية، وسيُنشئ النظام
            نموذجاً امتحانياً عشوائياً فورياً مع تصحيح تفصيلي وتقرير أداء لكل فصل.
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-extrabold text-slate-300">الفصول المشمولة في الامتحان:</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {chapters.map((ch) => {
              const active = selectedChapterIds.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => toggleChapter(ch.id)}
                  className={`text-right rounded-xl border p-3 text-xs font-bold transition ${
                    active
                      ? 'bg-[#006747]/20 border-[#00A86B] text-emerald-100'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400'
                  }`}
                >
                  <span className="text-[#DFC293] ml-1.5">الفصل {ch.number}:</span>
                  {ch.title}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2">
            <label htmlFor="mcq-count" className="text-xs font-bold text-slate-300 block">
              عدد أسئلة MCQ
            </label>
            <select
              id="mcq-count"
              value={mcqCount}
              onChange={(e) => setMcqCount(Number(e.target.value))}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm font-bold text-slate-100 tabular-nums"
            >
              {[10, 15, 20, 25, 40, 50].map((n) => (
                <option key={n} value={n}>
                  {n} سؤال
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2">
            <label htmlFor="tf-count" className="text-xs font-bold text-slate-300 block">
              عدد أسئلة صح وخطأ
            </label>
            <select
              id="tf-count"
              value={tfCount}
              onChange={(e) => setTfCount(Number(e.target.value))}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm font-bold text-slate-100 tabular-nums"
            >
              {[0, 10, 15, 25, 40].map((n) => (
                <option key={n} value={n}>
                  {n} سؤال
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2">
            <label htmlFor="exam-duration" className="text-xs font-bold text-slate-300 block">
              المدة الزمنية للامتحان
            </label>
            <select
              id="exam-duration"
              value={durationMins}
              onChange={(e) => setDurationMins(Number(e.target.value))}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm font-bold text-slate-100 tabular-nums"
            >
              {[20, 30, 40, 60, 90].map((m) => (
                <option key={m} value={m}>
                  {m} دقيقة
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={startExam}
          className="w-full py-3.5 rounded-xl bg-[#006747] hover:bg-[#00A86B] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition shadow-lg glow-heritage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]"
        >
          <Play className="w-4 h-4" />
          <span>ابدأ الامتحان التجريبي الآن ({mcqCount + tfCount} سؤال)</span>
        </button>
      </section>
    );
  }

  const totalScore = examItems.reduce((acc, item) => {
    if (item.kind === 'mcq') {
      return acc + (mcqResp[item.data.id] === item.data.correctIndex ? 1 : 0);
    }
    return acc + (tfResp[item.data.id] === item.data.isTrue ? 1 : 0);
  }, 0);

  const totalAnswered = Object.keys(mcqResp).length + Object.keys(tfResp).length;
  const pct = examItems.length > 0 ? Math.round((totalScore / examItems.length) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Live Exam Header */}
      <section className="glass-panel rounded-2xl border border-slate-800/80 p-4 md:p-5 flex flex-wrap items-center justify-between gap-4 sticky top-16 z-20">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm font-black text-[#DFC293] tabular-nums">
            <Clock className="w-4 h-4 text-[#C5A572]" />
            <span>{formatClock(secondsLeft)}</span>
          </div>
          <div className="text-xs sm:text-sm font-bold text-slate-200 tabular-nums">
            أجبت على <span className="text-[#00A86B]">{totalAnswered}</span> من{' '}
            <span>{examItems.length}</span> سؤال
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {!submitted ? (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="px-5 py-2 rounded-xl bg-[#006747] hover:bg-[#00A86B] text-white text-xs font-extrabold transition"
            >
              تسليم الامتحان وعرض النتيجة
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStarted(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-100 hover:border-[#C5A572]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>امتحان جديد</span>
            </button>
          )}
        </div>
      </section>

      {/* Results Summary Card */}
      {submitted && (
        <section className="glass-panel rounded-2xl border border-[#C5A572]/50 p-6 space-y-4 glow-sovereign">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Award className="w-10 h-10 text-[#DFC293]" />
              <div>
                <h3 className="text-xl font-black text-slate-50">نتيجة الامتحان التجريبي</h3>
                <p className="text-xs text-slate-400">
                  {pct >= 85
                    ? 'مستوى ممتاز — جاهزية عالية جداً لامتحان الدراسات العليا!'
                    : pct >= 70
                    ? 'مستوى جيد جداً — راجع الأسئلة الخاطئة أدناه لتثبيت التفاصيل الدقيقة.'
                    : 'تحتاج لمراجعة إضافية للفصول ذات الأخطاء المتكررة.'}
                </p>
              </div>
            </div>
            <div className="text-center sm:text-left">
              <div className="text-3xl font-black text-[#00A86B] tabular-nums">{pct}%</div>
              <div className="text-xs font-bold text-slate-300 tabular-nums">
                {totalScore} / {examItems.length} إجابة صحيحة
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Exam Questions */}
      <div className="space-y-4">
        {examItems.map((item, idx) => {
          if (item.kind === 'mcq') {
            const q = item.data;
            const picked = mcqResp[q.id];
            return (
              <article key={q.id} className="glass-panel rounded-2xl border border-slate-800/80 p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#00A86B] tabular-nums">
                    سؤال #{idx + 1} (اختيار من متعدد — الفصل {item.chapterNumber})
                  </span>
                  {submitted &&
                    (picked === q.correctIndex ? (
                      <span className="inline-flex items-center gap-1 text-[#00A86B] font-bold">
                        <CheckCircle2 className="w-4 h-4" /> صحيح
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#DC143C] font-bold">
                        <XCircle className="w-4 h-4" /> خطأ
                      </span>
                    ))}
                </div>
                <p className="text-base font-bold text-slate-100 leading-relaxed">{q.question}</p>
                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isRight = optIdx === q.correctIndex;
                    let style = 'bg-slate-900/70 border-slate-800 text-slate-200 hover:border-[#C5A572]';
                    if (!submitted && isPicked) {
                      style = 'bg-[#C5A572]/20 border-[#C5A572] text-white';
                    } else if (submitted && isRight) {
                      style = 'bg-[#006747]/30 border-[#00A86B] text-emerald-100';
                    } else if (submitted && isPicked && !isRight) {
                      style = 'bg-[#8B0000]/30 border-[#DC143C] text-rose-100';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setMcqResp((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`text-right rounded-xl border p-3 text-sm transition ${style}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 text-xs sm:text-sm text-slate-300">
                    <strong className="text-[#DFC293] ml-1">التعليل:</strong>
                    {q.explanation}
                  </div>
                )}
              </article>
            );
          }

          const q = item.data;
          const picked = tfResp[q.id];
          return (
            <article key={q.id} className="glass-panel rounded-2xl border border-slate-800/80 p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-[#DFC293] tabular-nums">
                  سؤال #{idx + 1} (صح وخطأ — الفصل {item.chapterNumber})
                </span>
                {submitted &&
                  (picked === q.isTrue ? (
                    <span className="inline-flex items-center gap-1 text-[#00A86B] font-bold">
                      <CheckCircle2 className="w-4 h-4" /> صحيح
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#DC143C] font-bold">
                      <XCircle className="w-4 h-4" /> خطأ (الإجابة: {q.isTrue ? 'صح' : 'خطأ'})
                    </span>
                  ))}
              </div>
              <p className="text-base font-bold text-slate-100 leading-relaxed">{q.statement}</p>
              <div className="grid grid-cols-2 gap-3 max-w-sm">
                {[true, false].map((val) => {
                  const isPicked = picked === val;
                  const isRight = q.isTrue === val;
                  let style = 'bg-slate-900/70 border-slate-800 text-slate-200 hover:border-[#C5A572]';
                  if (!submitted && isPicked) {
                    style = 'bg-[#C5A572]/20 border-[#C5A572] text-white';
                  } else if (submitted && isRight) {
                    style = 'bg-[#006747]/30 border-[#00A86B] text-emerald-100';
                  } else if (submitted && isPicked && !isRight) {
                    style = 'bg-[#8B0000]/30 border-[#DC143C] text-rose-100';
                  }
                  return (
                    <button
                      key={String(val)}
                      type="button"
                      disabled={submitted}
                      onClick={() => setTfResp((prev) => ({ ...prev, [q.id]: val }))}
                      className={`rounded-xl border py-2.5 text-sm font-bold transition ${style}`}
                    >
                      {val ? 'صح' : 'خطأ'}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 text-xs sm:text-sm text-slate-300">
                  <strong className="text-[#DFC293] ml-1">التوضيح:</strong>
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
