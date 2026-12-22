// สำรอง/นำเข้าใบเสร็จเป็นไฟล์ JSON ในเครื่องผู้ใช้ ไม่ผ่านเซิร์ฟเวอร์
// ส่วนนี้เป็นฟังก์ชันล้วน (ไม่แตะเบราว์เซอร์) จึงทดสอบได้

import type { Receipt } from "./receipts";

const APP = "tax-receipts-backup";

export function buildBackup(receipts: Receipt[], now = new Date()): string {
  return JSON.stringify({ app: APP, version: 1, exportedAt: now.toISOString(), receipts }, null, 2);
}

function isReceipt(r: unknown): r is Receipt {
  if (!r || typeof r !== "object") return false;
  const x = r as Record<string, unknown>;
  return (
    typeof x.id === "string" && x.id.length > 0 &&
    typeof x.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x.date) &&
    typeof x.total === "number" && Number.isFinite(x.total) && x.total > 0 &&
    typeof x.taxId === "string" &&
    typeof x.category === "string" &&
    typeof x.note === "string"
  );
}

/** อ่านไฟล์สำรอง คืนใบเสร็จที่ถูกต้อง และจำนวนที่ข้ามไป ถ้าไฟล์ไม่ใช่ไฟล์สำรองของเว็บนี้จะโยน Error */
export function parseBackup(text: string): { receipts: Receipt[]; skipped: number } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("ไฟล์นี้ไม่ใช่ไฟล์สำรองที่ถูกต้อง");
  }
  const d = data as { app?: unknown; receipts?: unknown };
  if (!d || d.app !== APP || !Array.isArray(d.receipts)) {
    throw new Error("ไฟล์นี้ไม่ใช่ไฟล์สำรองของเว็บนี้");
  }
  const receipts = d.receipts.filter(isReceipt).map((r) => ({
    id: r.id, date: r.date, total: r.total, taxId: r.taxId, category: r.category, note: r.note,
  }));
  return { receipts, skipped: d.receipts.length - receipts.length };
}

