import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  StickyNote,
  Trash2,
  Upload
} from 'lucide-react';
import { chapters } from '../data';
import type { StoredPdfDocument } from '../types/course';
import {
  deletePdfDocument,
  formatFileSize,
  listStoredPdfs,
  savePdfDocument,
  updatePdfMetadata,
  validatePdfFile
} from '../utils/pdfStorage';

interface PdfLibraryViewProps {
  onCountChange: (count: number) => void;
}

export default function PdfLibraryView({ onCountChange }: PdfLibraryViewProps) {
  const [docs, setDocs] = useState<StoredPdfDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadChapterId, setUploadChapterId] = useState<string>('ch1');
  const [filterChapterId, setFilterChapterId] = useState<string>('all');
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = async () => {
    try {
      const list = await listStoredPdfs();
      setDocs(list);
      onCountChange(list.length);
      if (list.length > 0 && !activeDocId) {
        setActiveDocId(list[0].id);
        setNotesDraft(list[0].notes);
      }
    } catch {
      setErrorMessage('تعذر تحميل ملفات PDF المحفوظة محلياً.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDocuments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeDoc = docs.find((d) => d.id === activeDocId) ?? null;

  useEffect(() => {
    if (!activeDoc) {
      setPreviewUrl(null);
      return;
    }
    setNotesDraft(activeDoc.notes);
    const blob = new Blob([activeDoc.data], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [activeDoc]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    let addedCount = 0;
    let lastAddedId: string | null = null;

    for (const file of Array.from(fileList)) {
      const result = await validatePdfFile(file);
      if (!result.valid || !result.buffer) {
        setErrorMessage(`${file.name}: ${result.error ?? 'ملف غير صالح'}`);
        continue;
      }

      const newDoc: StoredPdfDocument = {
        id: `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        size: file.size,
        chapterId: uploadChapterId,
        uploadedAt: new Date().toISOString(),
        notes: '',
        reviewed: false,
        data: result.buffer
      };

      await savePdfDocument(newDoc);
      addedCount += 1;
      lastAddedId = newDoc.id;
    }

    if (addedCount > 0) {
      const updated = await listStoredPdfs();
      setDocs(updated);
      onCountChange(updated.length);
      if (lastAddedId) setActiveDocId(lastAddedId);
      setSuccessMessage(`تم رفع وحفظ ${addedCount} ملف PDF بنجاح داخل متصفحك للمراجعة الفورية.`);
    }
  };

  const handleDelete = async (id: string) => {
    await deletePdfDocument(id);
    const updated = await listStoredPdfs();
    setDocs(updated);
    onCountChange(updated.length);
    if (activeDocId === id) {
      setActiveDocId(updated[0]?.id ?? null);
    }
  };

  const handleToggleReviewed = async (doc: StoredPdfDocument) => {
    const updated = await updatePdfMetadata(doc.id, { reviewed: !doc.reviewed });
    if (updated) {
      setDocs((prev) => prev.map((d) => (d.id === doc.id ? updated : d)));
    }
  };

  const handleSaveNotes = async () => {
    if (!activeDoc) return;
    const updated = await updatePdfMetadata(activeDoc.id, { notes: notesDraft });
    if (updated) {
      setDocs((prev) => prev.map((d) => (d.id === activeDoc.id ? updated : d)));
      setSuccessMessage('تم حفظ ملاحظاتك الدراسية على هذا الملف.');
      setTimeout(() => setSuccessMessage(null), 2500);
    }
  };

  const handleDownload = (doc: StoredPdfDocument) => {
    const blob = new Blob([doc.data], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const getChapterLabel = (chapterId: string) => {
    if (chapterId === 'general') return 'مراجع عامة';
    const found = chapters.find((c) => c.id === chapterId);
    return found ? `الفصل ${found.number}` : 'غير مصنف';
  };

  const filteredDocs =
    filterChapterId === 'all' ? docs : docs.filter((d) => d.chapterId === filterChapterId);

  return (
    <div className="space-y-5">
      {/* Upload Studio Card */}
      <section className="glass-panel rounded-2xl border border-slate-800/80 p-5 md:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-[#00A86B]">
              استوديو رفع ومراجعة ملفات المحاضرات (PDF) — يعمل 100% على المتصفح بدون خادم (IndexedDB)
            </div>
            <h2 className="text-xl font-extrabold text-slate-50 mt-1">
              مكتبة ملفات PDF للمراجعة وتدوين الملاحظات
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              ارفع ملفات محاضراتك الست هنا لتبقى محفوظة محلياً في جهازك؛ يمكنك تصفحها مباشرة داخل المنصة،
              ربط كل ملف بفصله، وتدوين ملاحظاتك وتحديد ما تمت مراجعته.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="text-xs font-bold text-slate-300" htmlFor="pdf-chapter-select">
              ربط الملف المرفوع بـ:
            </label>
            <select
              id="pdf-chapter-select"
              value={uploadChapterId}
              onChange={(e) => setUploadChapterId(e.target.value)}
              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs font-bold text-slate-100 focus:outline-none focus:border-[#C5A572]"
            >
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  الفصل {ch.number}: {ch.title.slice(0, 40)}...
                </option>
              ))}
              <option value="general">مراجع وأسئلة سنوات سابقة (عام)</option>
            </select>
          </div>
        </div>

        {/* Drag & Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          className={`rounded-2xl border-2 border-dashed p-7 text-center transition ${
            isDragging
              ? 'border-[#00A86B] bg-[#006747]/15'
              : 'border-slate-700 bg-slate-950/60 hover:border-[#C5A572]/60'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            className="hidden"
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <Upload className="w-10 h-10 text-[#C5A572] mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-100">
            اسحب وأفلت ملفات PDF هنا، أو اضغط لاختيار ملفات المحاضرات من جهازك
          </p>
          <p className="text-xs text-slate-400 mt-1">
            يُتحقق أمنياً من توقيع ملفات PDF القياسي (%PDF-) • الحد الأقصى 50 ميغابايت لكل ملف • دعم رفع عدة ملفات دفعة واحدة
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#006747] hover:bg-[#00A86B] text-white text-xs font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]"
          >
            <FolderOpen className="w-4 h-4" />
            <span>اختيار ملفات PDF للمراجعة</span>
          </button>
        </div>

        {errorMessage && (
          <div className="rounded-xl bg-[#8B0000]/25 border border-[#DC143C]/50 p-3 flex items-center gap-2 text-xs font-bold text-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="rounded-xl bg-[#006747]/25 border border-[#00A86B]/50 p-3 flex items-center gap-2 text-xs font-bold text-emerald-200">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* 6 Lectures Attachment Status Checklist */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2 pt-1">
          {chapters.map((ch) => {
            const count = docs.filter((d) => d.chapterId === ch.id).length;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setUploadChapterId(ch.id)}
                className={`rounded-xl p-2.5 border text-right transition ${
                  count > 0
                    ? 'bg-[#006747]/15 border-[#00A86B]/40 text-emerald-200'
                    : uploadChapterId === ch.id
                    ? 'bg-slate-900 border-[#C5A572] text-slate-200'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span>الفصل {ch.number}</span>
                  <span className="tabular-nums">{count > 0 ? `${count} ملف ✓` : 'غير مرفوع'}</span>
                </div>
                <div className="text-[10px] truncate mt-0.5 opacity-80">{ch.sourceDocName}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Split Library + PDF Viewer */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Saved Files Sidebar */}
        <div className="xl:col-span-4 glass-panel rounded-2xl border border-slate-800/80 p-4 space-y-3 h-fit">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-100 tabular-nums">
              الملفات المحفوظة ({filteredDocs.length})
            </h3>
            <select
              aria-label="تصفية الملفات حسب الفصل"
              value={filterChapterId}
              onChange={(e) => setFilterChapterId(e.target.value)}
              className="rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-200"
            >
              <option value="all">جميع الفصول</option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  الفصل {ch.number}
                </option>
              ))}
              <option value="general">مراجع عامة</option>
            </select>
          </div>

          {loading ? (
            <div className="space-y-2.5">
              <div className="h-16 rounded-xl bg-slate-900 animate-pulse" />
              <div className="h-16 rounded-xl bg-slate-900 animate-pulse" />
            </div>
          ) : filteredDocs.length === 0 ? (
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-6 text-center text-xs text-slate-400 leading-relaxed">
              لم تقم برفع ملفات PDF في هذا التصنيف بعد. ارفع محاضراتك من الأعلى لتصفحها ومراجعتها مباشرة هنا.
            </div>
          ) : (
            <div className="space-y-2 max-h-[540px] overflow-y-auto pl-1">
              {filteredDocs.map((doc) => {
                const isActive = doc.id === activeDocId;
                return (
                  <div
                    key={doc.id}
                    onClick={() => setActiveDocId(doc.id)}
                    className={`cursor-pointer rounded-xl border p-3 transition space-y-2 ${
                      isActive
                        ? 'bg-[#006747]/20 border-[#00A86B]'
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <FileText className="w-5 h-5 text-[#C5A572] shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-100 truncate" title={doc.name}>
                          {doc.name}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 mt-1 tabular-nums">
                          <span className="px-1.5 py-0.5 rounded bg-slate-950 text-[#DFC293] font-semibold">
                            {getChapterLabel(doc.chapterId)}
                          </span>
                          <span>{formatFileSize(doc.size)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleToggleReviewed(doc);
                        }}
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md transition ${
                          doc.reviewed
                            ? 'bg-[#006747]/30 text-[#00A86B]'
                            : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {doc.reviewed ? 'تمت المراجعة ✓' : 'تحديد كمُراجَع'}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownload(doc);
                          }}
                          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
                          title="تنزيل الملف"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleDelete(doc.id);
                          }}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                          title="حذف الملف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Embedded PDF Reader + Study Notes */}
        <div className="xl:col-span-8 glass-panel rounded-2xl border border-slate-800/80 p-4 space-y-4">
          {activeDoc && previewUrl ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-slate-100 truncate">{activeDoc.name}</h3>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {getChapterLabel(activeDoc.chapterId)} • {formatFileSize(activeDoc.size)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 hover:border-[#C5A572] transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>فتح في نافذة كاملة</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDownload(activeDoc)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006747]/25 border border-[#00A86B]/40 text-xs font-bold text-[#00A86B]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تنزيل</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 h-[520px]">
                <iframe
                  title={activeDoc.name}
                  src={previewUrl}
                  className="w-full h-full"
                />
              </div>

              {/* Per-PDF Study Notes */}
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="pdf-study-notes"
                    className="text-xs font-extrabold text-[#DFC293] flex items-center gap-1.5"
                  >
                    <StickyNote className="w-4 h-4" />
                    <span>ملاحظات المراجعة الخاصة بك على هذا الملف</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleSaveNotes()}
                    className="px-3 py-1 rounded-lg bg-[#006747] hover:bg-[#00A86B] text-white text-xs font-bold transition"
                  >
                    حفظ الملاحظات
                  </button>
                </div>
                <textarea
                  id="pdf-study-notes"
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="اكتب هنا أهم النقاط أو أرقام الصفحات أو التعاريف التي تريد العودة إليها قبل الامتحان..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#C5A572]"
                />
              </div>
            </>
          ) : (
            <div className="h-[440px] flex flex-col items-center justify-center text-center p-8 space-y-3">
              <FileText className="w-12 h-12 text-slate-600" />
              <h3 className="text-base font-bold text-slate-300">عارض ملفات PDF التفاعلي</h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md leading-relaxed">
                ارفع أحد ملفات محاضراتك من الأعلى أو اختر ملفاً محفوظاً من القائمة الجانبية لمعاينته مباشرة
                وتدوين ملاحظاتك عليه.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
