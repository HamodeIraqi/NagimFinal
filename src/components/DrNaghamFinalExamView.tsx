import { useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FileCheck2,
  Printer,
  RotateCcw,
  Shield,
  X,
  XCircle
} from 'lucide-react';
import { drNaghamExamPapers } from '../data/drNaghamExams';

const OPT_LETTERS = ['أ', 'ب', 'ج', 'د'];

export default function DrNaghamFinalExamView() {
  const [selectedExamId, setSelectedExamId] = useState<string>(drNaghamExamPapers[0].id);
  const [showAnswers, setShowAnswers] = useState<boolean>(false);
  const [revealedSections, setRevealedSections] = useState<Record<string, boolean>>({});
  const [mcqPicks, setMcqPicks] = useState<Record<string, number>>({});
  const [tfPicks, setTfPicks] = useState<Record<string, boolean>>({});

  const exam = drNaghamExamPapers.find((e) => e.id === selectedExamId) ?? drNaghamExamPapers[0];

  const keyForMcq = (num: number) => `${exam.id}-q3-${num}`;
  const keyForTf = (num: number) => `${exam.id}-q4-${num}`;

  const q3Score = exam.q3.questions.reduce(
    (sum, q) => sum + (mcqPicks[keyForMcq(q.number)] === q.correctIndex ? 1 : 0),
    0
  );
  const q4Score = exam.q4.questions.reduce(
    (sum, q) => sum + (tfPicks[keyForTf(q.number)] === q.isTrue ? 1 : 0),
    0
  );
  const q3Answered = exam.q3.questions.filter((q) => mcqPicks[keyForMcq(q.number)] !== undefined).length;
  const q4Answered = exam.q4.questions.filter((q) => tfPicks[keyForTf(q.number)] !== undefined).length;

  const isAnswerShown = (branchKey: string) => showAnswers || Boolean(revealedSections[branchKey]);

  const toggleBranchAnswer = (branchKey: string) => {
    setRevealedSections((prev) => ({ ...prev, [branchKey]: !prev[branchKey] }));
  };

  const handleResetExam = () => {
    setMcqPicks((prev) => {
      const next = { ...prev };
      exam.q3.questions.forEach((q) => delete next[keyForMcq(q.number)]);
      return next;
    });
    setTfPicks((prev) => {
      const next = { ...prev };
      exam.q4.questions.forEach((q) => delete next[keyForTf(q.number)]);
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {/* Control Toolbar (hidden when printing) */}
      <section className="print:hidden glass-panel rounded-2xl border border-sky-200/90 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 border border-sky-200 text-sky-800 text-xs font-extrabold">
              <FileCheck2 className="w-4 h-4 text-sky-700" />
              <span>قوالب ونماذج امتحان آخر السنة الرسمية — مادة أ.د. نغم (5 نماذج كاملة)</span>
            </div>
            <h2 className="text-xl font-black text-slate-900 mt-2">
              الامتحان النهائي الرسمي — الدبلوم العالي المهني في القيادة الرقمية
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              مطابق تماماً لنمط الورقة الامتحانية الرسمية في المعهد العالي لإعداد وتأهيل القادة (60 درجة: س1 فرعين ترك ضمني [25] + س2 خمسة فروع ترك 2 [15] + س3 عشر نقاط اختيار [10] + س4 عشر نقاط صح وخطأ [10]).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAnswers((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                showAnswers
                  ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm'
                  : 'bg-sky-600 hover:bg-sky-700 border-sky-700 text-white shadow-sm'
              }`}
            >
              {showAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{showAnswers ? 'إخفاء الإجابات النموذجية' : 'إظهار جميع الإجابات النموذجية'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-white hover:bg-sky-50 border border-sky-300 text-sky-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة الورقة الامتحانية (PDF / A4)</span>
            </button>

            <button
              type="button"
              onClick={handleResetExam}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-slate-700 hover:text-rose-700 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة الحل</span>
            </button>
          </div>
        </div>

        {/* 5 Official Model Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-1">
          {drNaghamExamPapers.map((paper) => {
            const active = paper.id === exam.id;
            return (
              <button
                key={paper.id}
                type="button"
                onClick={() => {
                  setSelectedExamId(paper.id);
                  setRevealedSections({});
                }}
                className={`text-right rounded-xl border p-3 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  active
                    ? 'bg-sky-600 border-sky-700 text-white shadow-md'
                    : 'bg-sky-50/70 hover:bg-sky-100/80 border-sky-200 text-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-black tabular-nums">
                  <span>نموذج رقم ({paper.modelNumber})</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-sky-700 border border-sky-200'
                    }`}
                  >
                    {paper.totalMarks} درجة
                  </span>
                </div>
                <div
                  className={`text-[11px] mt-1 line-clamp-2 leading-snug ${
                    active ? 'text-sky-50' : 'text-slate-600'
                  }`}
                >
                  {paper.focusArea}
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Interactive Score Bar for Q3 + Q4 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-sky-50/80 border border-sky-200 p-3 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">درجتك في س3 (اختيار من متعدد)</span>
            <span className="text-base font-black text-sky-700 tabular-nums">
              {q3Score} / {exam.q3.marks} ({q3Answered}/10 مجاب)
            </span>
          </div>
          <div className="rounded-xl bg-sky-50/80 border border-sky-200 p-3 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">درجتك في س4 (صح وخطأ)</span>
            <span className="text-base font-black text-sky-700 tabular-nums">
              {q4Score} / {exam.q4.marks} ({q4Answered}/10 مجاب)
            </span>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-900">مجموع الأسئلة الموضوعية (س3 + س4)</span>
            <span className="text-base font-black text-emerald-700 tabular-nums">
              {q3Score + q4Score} / 20
            </span>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* OFFICIAL PRINTABLE EXAM PAPER SHEET (AUTHENTIC IRAQI TEMPLATE)      */}
      {/* =================================================================== */}
      <article className="exam-paper-sheet bg-white rounded-2xl border-2 border-sky-300 shadow-lg p-6 md:p-10 space-y-6 text-slate-900">
        {/* Official 3-Column Institutional Header */}
        <header className="border-b-2 border-slate-800 pb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
            {/* Right Institutional Block */}
            <div className="text-right space-y-1 text-xs sm:text-sm font-bold text-slate-900">
              <div className="text-sky-900 font-black">الأمانة العامة لمجلس الوزراء</div>
              <div>دائرة المعهد العالي لإعداد وتأهيل القادة</div>
              <div>الدبلوم العالي المهني في القيادة الرقمية / الدورة الأولى</div>
              <div className="text-sky-800">المادة: {exam.courseName}</div>
              <div>وقت الامتحان: {exam.duration}</div>
            </div>

            {/* Center Emblem */}
            <div className="flex flex-col items-center justify-center">
              <div className="w-20 h-20 rounded-full border-4 border-sky-800 bg-gradient-to-b from-sky-50 to-sky-100 flex flex-col items-center justify-center shadow-inner">
                <Shield className="w-8 h-8 text-sky-800" />
                <span className="text-[9px] font-black text-sky-900 mt-0.5">المعهد العالي</span>
              </div>
              <span className="text-[11px] font-extrabold text-sky-800 mt-1.5 tabular-nums">
                نموذج امتحان آخر السنة #{exam.modelNumber}
              </span>
            </div>

            {/* Left Student Fields */}
            <div className="text-right md:text-right space-y-3 text-xs sm:text-sm font-bold text-slate-800 bg-sky-50/60 md:bg-transparent p-3 md:p-0 rounded-xl border border-sky-100 md:border-0">
              <div className="flex items-center gap-2">
                <span className="shrink-0">اسم الطالب الثلاثي:</span>
                <span className="flex-1 border-b border-dotted border-slate-500 h-4" />
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 flex-1">
                  <span>الشعبة:</span>
                  <span className="border-b border-dotted border-slate-500 flex-1 h-4" />
                </div>
                <div className="flex items-center gap-1.5 flex-1">
                  <span>التوقيع:</span>
                  <span className="border-b border-dotted border-slate-500 flex-1 h-4" />
                </div>
              </div>
              <div className="text-xs text-sky-900 font-extrabold">
                أستاذة المادة: {exam.instructorName} • الدرجة الكلية: {exam.totalMarks} درجة
              </div>
            </div>
          </div>

          {/* General Note Ribbon */}
          <div className="mt-4 py-2 px-4 rounded-lg bg-sky-100/90 border border-sky-300 text-center text-sm font-black text-sky-950">
            {exam.generalNote}
          </div>
        </header>

        {/* ===================== QUESTION 1 (25 Marks) ===================== */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-3 bg-sky-200/80 border-r-4 border-sky-700 px-4 py-2 rounded-lg">
            <h3 className="text-sm sm:text-base font-black text-slate-950">{exam.q1.title}</h3>
            <span className="text-xs sm:text-sm font-black text-sky-950 tabular-nums shrink-0">
              ({exam.q1.marks} درجة)
            </span>
          </div>
          <p className="text-xs text-slate-600 font-semibold pr-1">{exam.q1.instruction}</p>

          <div className="space-y-3">
            {exam.q1.branches.map((branch) => {
              const bKey = `${exam.id}-q1-${branch.label}`;
              const revealed = isAnswerShown(bKey);
              return (
                <div
                  key={bKey}
                  className="rounded-xl border border-sky-200 bg-sky-50/35 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                      <span className="shrink-0 w-7 h-7 rounded-lg bg-sky-700 text-white text-xs font-black flex items-center justify-center mt-0.5">
                        {branch.label}
                      </span>
                      <span>{branch.prompt}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBranchAnswer(bKey)}
                      className="print:hidden shrink-0 px-3 py-1 rounded-lg bg-white border border-sky-300 text-sky-800 hover:bg-sky-100 text-xs font-bold transition"
                    >
                      {revealed ? 'إخفاء الحل' : 'الإجابة النموذجية'}
                    </button>
                  </div>

                  {revealed && (
                    <div className="rounded-xl bg-white border border-emerald-300 p-4 space-y-2.5">
                      <div className="text-xs font-black text-emerald-800 flex items-center gap-1.5">
                        <Award className="w-4 h-4" />
                        <span>الإجابة النموذجية المقترحة (فرع {branch.label}):</span>
                      </div>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                        {branch.modelAnswer.map((line, idx) => (
                          <li key={idx} className="pr-3 border-r-2 border-emerald-400">
                            {line}
                          </li>
                        ))}
                      </ul>
                      {branch.gradingKey && (
                        <div className="text-[11px] font-bold text-sky-800 bg-sky-50 border border-sky-200 rounded-lg px-3 py-2">
                          {branch.gradingKey}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ===================== QUESTION 2 (15 Marks) ===================== */}
        <section className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-sky-200/80 border-r-4 border-sky-700 px-4 py-2 rounded-lg">
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-950">{exam.q2.title}</h3>
              <div className="text-xs font-extrabold text-sky-900 mt-0.5">{exam.q2.instruction}</div>
            </div>
            <span className="text-xs sm:text-sm font-black text-sky-950 tabular-nums shrink-0">
              ({exam.q2.marks} درجة)
            </span>
          </div>

          <div className="space-y-2.5">
            {exam.q2.branches.map((branch) => {
              const bKey = `${exam.id}-q2-${branch.label}`;
              const revealed = isAnswerShown(bKey);
              return (
                <div
                  key={bKey}
                  className="rounded-xl border border-sky-200/90 bg-white p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 text-sm font-bold text-slate-900 leading-relaxed">
                      <span className="shrink-0 w-6 h-6 rounded-md bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black flex items-center justify-center mt-0.5">
                        {branch.label}
                      </span>
                      <span>{branch.prompt}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBranchAnswer(bKey)}
                      className="print:hidden shrink-0 px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100 text-[11px] font-bold transition"
                    >
                      {revealed ? 'إخفاء' : 'الإجابة (5 أسطر)'}
                    </button>
                  </div>

                  {revealed && (
                    <div className="rounded-lg bg-emerald-50/60 border border-emerald-200 p-3 space-y-1.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                      {branch.modelAnswer.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ===================== QUESTION 3: 10 MCQ (10 Marks) ===================== */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-3 bg-sky-200/80 border-r-4 border-sky-700 px-4 py-2 rounded-lg">
            <h3 className="text-sm sm:text-base font-black text-slate-950">{exam.q3.title}</h3>
            <span className="text-xs sm:text-sm font-black text-sky-950 tabular-nums shrink-0">
              ({exam.q3.marks} درجات)
            </span>
          </div>

          <div className="space-y-3">
            {exam.q3.questions.map((q) => {
              const k = keyForMcq(q.number);
              const picked = mcqPicks[k];
              const isAnswered = picked !== undefined;
              const reveal = isAnswered || showAnswers;

              return (
                <div key={k} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900 leading-relaxed">
                      <span className="inline-block ml-1.5 text-sky-800 font-black tabular-nums">
                        {q.number}.
                      </span>
                      {q.question}
                    </p>
                    {isAnswered && (
                      <span
                        className={`print:hidden shrink-0 inline-flex items-center gap-1 text-xs font-extrabold ${
                          picked === q.correctIndex ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {picked === q.correctIndex ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" /> صحيح
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" /> خطأ
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isRight = optIdx === q.correctIndex;
                      const isPicked = picked === optIdx;
                      let cls =
                        'bg-white border-slate-200 hover:border-sky-400 text-slate-800';
                      if (reveal) {
                        if (isRight) {
                          cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                        } else if (isPicked && !isRight) {
                          cls = 'bg-rose-50 border-rose-500 text-rose-950';
                        } else {
                          cls = 'bg-white border-slate-200 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setMcqPicks((prev) => ({ ...prev, [k]: optIdx }))}
                          className={`text-right rounded-lg border px-3 py-2 text-xs sm:text-sm flex items-start gap-2 transition ${cls}`}
                        >
                          <span className="font-black text-sky-800 shrink-0">{OPT_LETTERS[optIdx]})</span>
                          <span className="leading-snug flex-1">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {reveal && (
                    <div className="rounded-lg bg-sky-50 border border-sky-200 px-3 py-2 text-xs text-slate-800">
                      <strong className="text-sky-900 ml-1">
                        الإجابة الصحيحة ({OPT_LETTERS[q.correctIndex]}):
                      </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ===================== QUESTION 4: 10 True/False (10 Marks) ===================== */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-3 bg-sky-200/80 border-r-4 border-sky-700 px-4 py-2 rounded-lg">
            <h3 className="text-sm sm:text-base font-black text-slate-950">{exam.q4.title}</h3>
            <span className="text-xs sm:text-sm font-black text-sky-950 tabular-nums shrink-0">
              ({exam.q4.marks} درجات)
            </span>
          </div>

          <div className="space-y-2.5">
            {exam.q4.questions.map((q) => {
              const k = keyForTf(q.number);
              const picked = tfPicks[k];
              const isAnswered = picked !== undefined;
              const reveal = isAnswered || showAnswers;

              return (
                <div
                  key={k}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <p className="text-sm font-bold text-slate-900 leading-relaxed flex-1">
                      <span className="inline-block ml-1.5 text-sky-800 font-black tabular-nums">
                        {q.number}-
                      </span>
                      {q.statement}
                    </p>

                    <div className="flex items-center gap-2 shrink-0 print:hidden">
                      {[
                        { val: true, label: 'صح', Icon: Check },
                        { val: false, label: 'خطأ', Icon: X }
                      ].map(({ val, label, Icon }) => {
                        const isPicked = picked === val;
                        const isRight = q.isTrue === val;
                        let cls = 'bg-sky-50 border-sky-200 text-sky-900 hover:bg-sky-100';
                        if (reveal) {
                          if (isRight) {
                            cls = 'bg-emerald-600 border-emerald-700 text-white';
                          } else if (isPicked && !isRight) {
                            cls = 'bg-rose-600 border-rose-700 text-white';
                          } else {
                            cls = 'bg-slate-100 border-slate-200 text-slate-400';
                          }
                        }

                        return (
                          <button
                            key={String(val)}
                            type="button"
                            onClick={() => setTfPicks((prev) => ({ ...prev, [k]: val }))}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-extrabold transition ${cls}`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {reveal && (
                    <div className="rounded-lg bg-sky-50/80 border border-sky-200 px-3 py-1.5 text-xs text-slate-800">
                      <strong className={q.isTrue ? 'text-emerald-700 ml-1' : 'text-rose-700 ml-1'}>
                        [{q.isTrue ? 'صح ✓' : 'خطأ ✕'}]
                      </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Official Exam Footer */}
        <footer className="pt-6 border-t-2 border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-right flex-1">
            <div className="text-base font-black text-sky-950">مع تمنياتي لكم بالنجاح والتوفيق</div>
          </div>
          <div className="text-center sm:text-left text-sm font-extrabold text-slate-900">
            <div>أستاذة المادة</div>
            <div className="text-sky-800 mt-0.5">{exam.instructorName}</div>
          </div>
        </footer>
      </article>
    </div>
  );
}
