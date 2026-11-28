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
      <section className="glass-panel rounded-2xl border border-sky-200/90 p-6 md:p-8 max-w-4xl mx-auto space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 border border-sky-200 text-sky-800 text-xs font-extrabold">
            <Target className="w-4 h-4 text-sky-700" />
            <span>محاكي الامتحان الزمني العشوائي</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900">اختبر جاهزيتك بامتحان زمني شامل</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            اختر الفصول المشمولة وعدد أسئلة الاختيار من متعدد والصواب والخطأ والمدة الزمنية، وسيُنشئ النظام
            نموذجاً امتحانياً عشوائياً فورياً مع تصحيح تفصيلي وتقرير أداء فوري.
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-extrabold text-sky-900">الفصول المشمولة في الامتحان:</div>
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
                      ? 'bg-sky-100 border-sky-500 text-sky-950'
                      : 'bg-white border-sky-200 text-slate-500 hover:border-sky-300'
                  }`}
                >
                  <span className="text-sky-700 font-black ml-1.5">الفصل {ch.number}:</span>
                  {ch.title}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-sky-50/75 border border-sky-200 p-4 space-y-2">
            <label htmlFor="mcq-count" className="text-xs font-extrabold text-sky-900 block">
              عدد أسئلة MCQ
            </label>
            <select
              id="mcq-count"
              value={mcqCount}
              onChange={(e) => setMcqCount(Number(e.target.value))}
              className="w-full rounded-lg bg-white border border-sky-300 px-3 py-2 text-sm font-bold text-slate-900 tabular-nums"
            >
              {[10, 15, 20, 25, 40, 50].map((n) => (
                <option key={n} value={n}>
                  {n} سؤال
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl bg-sky-50/75 border border-sky-200 p-4 space-y-2">
            <label htmlFor="tf-count" className="text-xs font-extrabold text-sky-900 block">
              عدد أسئلة صح وخطأ
            </label>
            <select
              id="tf-count"
              value={tfCount}
              onChange={(e) => setTfCount(Number(e.target.value))}
              className="w-full rounded-lg bg-white border border-sky-300 px-3 py-2 text-sm font-bold text-slate-900 tabular-nums"
            >
              {[0, 10, 15, 25, 40].map((n) => (
                <option key={n} value={n}>
                  {n} سؤال
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl bg-sky-50/75 border border-sky-200 p-4 space-y-2">
            <label htmlFor="exam-duration" className="text-xs font-extrabold text-sky-900 block">
              المدة الزمنية للامتحان
            </label>
            <select
              id="exam-duration"
              value={durationMins}
              onChange={(e) => setDurationMins(Number(e.target.value))}
              className="w-full rounded-lg bg-white border border-sky-300 px-3 py-2 text-sm font-bold text-slate-900 tabular-nums"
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
          className="w-full py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black text-sm inline-flex items-center justify-center gap-2 transition shadow-md glow-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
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
      <section className="glass-panel rounded-2xl border border-sky-200/90 p-4 md:p-5 flex flex-wrap items-center justify-between gap-4 sticky top-16 z-20">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sky-100 border border-sky-300 text-sm font-black text-sky-900 tabular-nums">
            <Clock className="w-4 h-4 text-sky-700" />
            <span>{formatClock(secondsLeft)}</span>
          </div>
          <div className="text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
            أجبت على <span className="text-sky-700 font-black">{totalAnswered}</span> من{' '}
            <span>{examItems.length}</span> سؤال
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {!submitted ? (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold transition"
            >
              تسليم الامتحان وعرض النتيجة
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStarted(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-sky-300 text-xs font-bold text-sky-900 hover:bg-sky-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>امتحان جديد</span>
            </button>
          )}
        </div>
      </section>

      {submitted && (
        <section className="glass-panel rounded-2xl border-2 border-sky-400 p-6 space-y-4 glow-sky">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Award className="w-10 h-10 text-sky-600" />
              <div>
                <h3 className="text-xl font-black text-slate-900">نتيجة الامتحان التجريبي</h3>
                <p className="text-xs text-slate-600">
                  {pct >= 85
                    ? 'مستوى ممتاز — جاهزية عالية جداً لامتحان الدراسات العليا!'
                    : pct >= 70
                    ? 'مستوى جيد جداً — راجع الأسئلة الخاطئة أدناه لتثبيت التفاصيل الدقيقة.'
                    : 'تحتاج لمراجعة إضافية للفصول ذات الأخطاء المتكررة.'}
                </p>
              </div>
            </div>
            <div className="text-center sm:text-left">
              <div className="text-3xl font-black text-sky-700 tabular-nums">{pct}%</div>
              <div className="text-xs font-bold text-slate-700 tabular-nums">
                {totalScore} / {examItems.length} إجابة صحيحة
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="space-y-4">
        {examItems.map((item, idx) => {
          if (item.kind === 'mcq') {
            const q = item.data;
            const picked = mcqResp[q.id];
            return (
              <article key={q.id} className="glass-panel rounded-2xl border border-sky-200/90 p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-black text-sky-800 tabular-nums">
                    سؤال #{idx + 1} (اختيار من متعدد — الفصل {item.chapterNumber})
                  </span>
                  {submitted &&
                    (picked === q.correctIndex ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-extrabold">
                        <CheckCircle2 className="w-4 h-4" /> صحيح
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-700 font-extrabold">
                        <XCircle className="w-4 h-4" /> خطأ
                      </span>
                    ))}
                </div>
                <p className="text-base font-extrabold text-slate-900 leading-relaxed">{q.question}</p>
                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isRight = optIdx === q.correctIndex;
                    let style = 'bg-sky-50/40 border-sky-200 text-slate-800 hover:border-sky-500';
                    if (!submitted && isPicked) {
                      style = 'bg-sky-600 border-sky-700 text-white font-bold';
                    } else if (submitted && isRight) {
                      style = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                    } else if (submitted && isPicked && !isRight) {
                      style = 'bg-rose-50 border-rose-500 text-rose-950';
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
                  <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 text-xs sm:text-sm text-slate-800">
                    <strong className="text-sky-900 ml-1">التعليل:</strong>
                    {q.explanation}
                  </div>
                )}
              </article>
            );
          }

          const q = item.data;
          const picked = tfResp[q.id];
          return (
            <article key={q.id} className="glass-panel rounded-2xl border border-sky-200/90 p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-black text-sky-800 tabular-nums">
                  سؤال #{idx + 1} (صح وخطأ — الفصل {item.chapterNumber})
                </span>
                {submitted &&
                  (picked === q.isTrue ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-extrabold">
                      <CheckCircle2 className="w-4 h-4" /> صحيح
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-rose-700 font-extrabold">
                      <XCircle className="w-4 h-4" /> خطأ (الإجابة: {q.isTrue ? 'صح' : 'خطأ'})
                    </span>
                  ))}
              </div>
              <p className="text-base font-extrabold text-slate-900 leading-relaxed">{q.statement}</p>
              <div className="grid grid-cols-2 gap-3 max-w-sm">
                {[true, false].map((val) => {
                  const isPicked = picked === val;
                  const isRight = q.isTrue === val;
                  let style = 'bg-sky-50/60 border-sky-200 text-sky-950 hover:border-sky-500';
                  if (!submitted && isPicked) {
                    style = 'bg-sky-600 border-sky-700 text-white';
                  } else if (submitted && isRight) {
                    style = 'bg-emerald-600 border-emerald-700 text-white';
                  } else if (submitted && isPicked && !isRight) {
                    style = 'bg-rose-600 border-rose-700 text-white';
                  }
                  return (
                    <button
                      key={String(val)}
                      type="button"
                      disabled={submitted}
                      onClick={() => setTfResp((prev) => ({ ...prev, [q.id]: val }))}
                      className={`rounded-xl border py-2.5 text-sm font-extrabold transition ${style}`}
                    >
                      {val ? 'صح' : 'خطأ'}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 text-xs sm:text-sm text-slate-800">
                  <strong className="text-sky-900 ml-1">التوضيح:</strong>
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
