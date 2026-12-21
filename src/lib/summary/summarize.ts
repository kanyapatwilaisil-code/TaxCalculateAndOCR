// ขั้นที่ 3: รวมยอดใบเสร็จตามเดือนและหมวด เป็นฟังก์ชันล้วน (ไม่แตะเบราว์เซอร์) จึงเทสต์ง่าย
import type { Receipt } from "../storage/receipts";

export type MonthSummary = {
  /** YYYY-MM (ค.ศ.) */
  month: string;
  total: number;
  /** ยอดรวมแต่ละหมวดในเดือนนั้น เรียงจากมากไปน้อย */
  categories: { category: string; total: number }[];
};

/** ปัดทศนิยมกันเลขเพี้ยนจากการบวกทศนิยม (0.1 + 0.2) */
const round2 = (n: number) => Math.round(n * 100) / 100;

const byTotalDesc = (a: { total: number }, b: { total: number }) => b.total - a.total;

/** รวมตามเดือน (ใหม่ไปเก่า) และในแต่ละเดือนแยกตามหมวด */
export function summarizeByMonth(receipts: Pick<Receipt, "date" | "total" | "category">[]): MonthSummary[] {
  const months = new Map<string, Map<string, number>>();
  for (const r of receipts) {
    const key = r.date.slice(0, 7);
    const cats = months.get(key) ?? new Map<string, number>();
    cats.set(r.category, (cats.get(r.category) ?? 0) + r.total);
    months.set(key, cats);
  }
  return [...months.entries()]
    .map(([month, cats]) => {
      const categories = [...cats.entries()].map(([category, total]) => ({ category, total: round2(total) })).sort(byTotalDesc);
      return { month, total: round2(categories.reduce((sum, c) => sum + c.total, 0)), categories };
    })
    .sort((a, b) => b.month.localeCompare(a.month));
}

/** รวมตามหมวดทั้งหมด เรียงจากมากไปน้อย */
export function summarizeByCategory(receipts: Pick<Receipt, "total" | "category">[]): { category: string; total: number }[] {
  const totals = new Map<string, number>();
  for (const r of receipts) totals.set(r.category, (totals.get(r.category) ?? 0) + r.total);
  return [...totals.entries()].map(([category, total]) => ({ category, total: round2(total) })).sort(byTotalDesc);
}

const THAI_MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];

/** 2026-03 -> มีนาคม 2569 */
export function thaiMonthLabel(month: string): string {
  const [year, m] = month.split("-");
  return `${THAI_MONTHS[Number(m) - 1]} ${Number(year) + 543}`;
}
