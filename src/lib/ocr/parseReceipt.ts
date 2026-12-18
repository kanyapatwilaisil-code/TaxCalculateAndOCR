// ขั้นที่ 2 (10–31 ม.ค.): แปลงข้อความจาก Tesseract.js เป็นยอดเงิน วันที่ เลขผู้เสียภาษี
export type ReceiptFields = { total: number | null; date: string | null; taxId: string | null };

export function parseReceipt(_text: string): ReceiptFields {
  // TODO ขั้นที่ 2
  return { total: null, date: null, taxId: null };
}
