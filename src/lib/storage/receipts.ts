// ขั้นที่ 2: เก็บใบเสร็จในเครื่องผู้ใช้เท่านั้น (IndexedDB) ไม่ส่งขึ้นเซิร์ฟเวอร์
// เก็บเฉพาะตัวเลขกับข้อความที่ผู้ใช้ตรวจแล้ว ไม่เก็บรูปภาพใบเสร็จ
// ใช้ได้เฉพาะในเบราว์เซอร์ (ไฟล์ที่เรียกใช้ต้องเป็น "use client")

export { CATEGORIES } from "../categories";

export type Receipt = {
  id: string;
  /** ค.ศ. รูปแบบ YYYY-MM-DD */
  date: string;
  total: number;
  /** เลขผู้เสียภาษี 13 หลักของร้าน เว้นว่างได้ */
  taxId: string;
  category: string;
  note: string;
};

const DB_NAME = "tax-receipts";
const STORE = "receipts";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** เปิดฐานข้อมูล ทำงานกับ store แล้วรอจนธุรกรรมเสร็จจริง */
async function withStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = run(tx.objectStore(STORE));
    tx.oncomplete = () => {
      db.close();
      resolve(request.result);
    };
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveReceipt(data: Omit<Receipt, "id">): Promise<Receipt> {
  const receipt: Receipt = { ...data, id: crypto.randomUUID() };
  await withStore("readwrite", (s) => s.put(receipt));
  return receipt;
}

/** เรียงวันที่ใหม่ไปเก่า */
export async function listReceipts(): Promise<Receipt[]> {
  const all = await withStore<Receipt[]>("readonly", (s) => s.getAll());
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export async function deleteReceipt(id: string): Promise<void> {
  await withStore("readwrite", (s) => s.delete(id));
}

/** นำเข้าหลายรายการ ใบเสร็จที่ id ซ้ำกับที่มีอยู่จะถูกเขียนทับ (ไม่เกิดรายการซ้ำ) */
export async function importReceipts(items: Receipt[]): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    items.forEach((r) => store.put(r));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error);
  });
}
