// ขั้นที่ 2: เก็บใบเสร็จในเครื่องผู้ใช้เท่านั้น (IndexedDB) ไม่ส่งขึ้นเซิร์ฟเวอร์
export type Receipt = { id: string; date: string; total: number; taxId: string; category: string };
// TODO ขั้นที่ 2: saveReceipt / listReceipts / deleteReceipt
