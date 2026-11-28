import type { StoredPdfDocument } from '../types/course';

const DB_NAME = 'NagimFinalStudyDB';
const DB_VERSION = 1;
const STORE_NAME = 'pdf_documents';
const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB limit

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('chapterId', 'chapterId', { unique: false });
        store.createIndex('uploadedAt', 'uploadedAt', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('فشل فتح قاعدة البيانات المحلية'));
  });
}

export async function validatePdfFile(file: File): Promise<{ valid: boolean; error?: string; buffer?: ArrayBuffer }> {
  const lowerName = file.name.toLowerCase();
  if (!lowerName.endsWith('.pdf') && file.type !== 'application/pdf') {
    return { valid: false, error: 'يُسمح فقط برفع ملفات بصيغة PDF.' };
  }

  if (file.size === 0) {
    return { valid: false, error: 'الملف فارغ ولا يحتوي على بيانات.' };
  }

  if (file.size > MAX_PDF_BYTES) {
    return { valid: false, error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (50 ميغابايت).' };
  }

  const buffer = await file.arrayBuffer();
  const headerBytes = new Uint8Array(buffer.slice(0, 5));
  const headerText = String.fromCharCode(...headerBytes);

  if (headerText !== '%PDF-') {
    return { valid: false, error: 'الملف غير صالح — التوقيع الداخلي للملف لا يطابق صيغة PDF القياسية.' };
  }

  return { valid: true, buffer };
}

export async function listStoredPdfs(): Promise<StoredPdfDocument[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();

    req.onsuccess = () => {
      const docs = (req.result as StoredPdfDocument[]).sort(
        (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );
      resolve(docs);
    };
    req.onerror = () => reject(req.error ?? new Error('تعذر قراءة الملفات المحفوظة'));
    tx.oncomplete = () => db.close();
  });
}

export async function savePdfDocument(doc: StoredPdfDocument): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(doc);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('تعذر حفظ ملف PDF'));
    tx.oncomplete = () => db.close();
  });
}

export async function updatePdfMetadata(
  id: string,
  updates: Partial<Pick<StoredPdfDocument, 'chapterId' | 'notes' | 'reviewed'>>
): Promise<StoredPdfDocument | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(id);

    getReq.onsuccess = () => {
      const existing = getReq.result as StoredPdfDocument | undefined;
      if (!existing) {
        resolve(null);
        return;
      }
      const updated: StoredPdfDocument = { ...existing, ...updates };
      const putReq = store.put(updated);
      putReq.onsuccess = () => resolve(updated);
      putReq.onerror = () => reject(putReq.error ?? new Error('تعذر تحديث بيانات الملف'));
    };
    getReq.onerror = () => reject(getReq.error ?? new Error('تعذر العثور على الملف'));
    tx.oncomplete = () => db.close();
  });
}

export async function deletePdfDocument(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('تعذر حذف الملف'));
    tx.oncomplete = () => db.close();
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
