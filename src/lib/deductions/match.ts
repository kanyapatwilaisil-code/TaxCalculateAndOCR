// ขั้นที่ 3: จับคู่ใบเสร็จกับสิทธิลดหย่อน แล้วส่งยอดเข้า calculateTax
// หมายเหตุ: ยังไม่พบมาตรการ Easy E-Receipt ของปีภาษี 2569 (รอบล่าสุดที่พบคือ ม.ค.–ก.พ. 2568)
// จึงยังไม่นับใบเสร็จทั่วไปเป็นลดหย่อน นับเฉพาะหมวดที่ผู้ใช้เลือกเองว่าเป็นประกัน ดอกเบี้ยบ้าน หรือบริจาค
import { DEDUCTION_BY_CATEGORY } from "../categories";
import type { Receipt } from "../storage/receipts";
import { LIMITS } from "../tax/constants2569";
import type { TaxInput } from "../tax/calculate";

export type DeductionKey = (typeof DEDUCTION_BY_CATEGORY)[keyof typeof DEDUCTION_BY_CATEGORY];

export type DeductionMatch = {
  /** ยอดรวมจากใบเสร็จของแต่ละช่องในเครื่องคิดภาษี (ยังไม่ตัดเพดาน) */
  amounts: Record<DeductionKey, number>;
  /** ใบเสร็จที่นับ / ที่ไม่นับเพราะอยู่นอกปีภาษี */
  counted: Receipt[];
  outsideYear: Receipt[];
};

/** ปีภาษี พ.ศ. 2569 = ปีปฏิทิน ค.ศ. 2026 (เงินได้ 1 ม.ค. – 31 ธ.ค.) */
const calendarYear = (taxYearBE: number) => taxYearBE - 543;

export function matchDeductions(receipts: Receipt[], taxYearBE: number): DeductionMatch {
  const amounts: DeductionMatch["amounts"] = { lifeInsurance: 0, healthInsurance: 0, homeInterest: 0, donation: 0 };
  const counted: Receipt[] = [];
  const outsideYear: Receipt[] = [];
  const year = String(calendarYear(taxYearBE));

  for (const r of receipts) {
    const key = (DEDUCTION_BY_CATEGORY as Record<string, DeductionKey | undefined>)[r.category];
    if (!key) continue; // ไม่ใช่หมวดลดหย่อน
    if (!r.date.startsWith(year)) {
      outsideYear.push(r);
      continue;
    }
    amounts[key] = Math.round((amounts[key] + r.total) * 100) / 100;
    counted.push(r);
  }
  return { amounts, counted, outsideYear };
}

/** เพดานของแต่ละช่อง เพื่อบอกผู้ใช้ว่าส่วนที่เกินจะไม่ถูกนับ (เครื่องคิดภาษีตัดเพดานเองอยู่แล้ว) */
export const DEDUCTION_NOTES: Record<DeductionKey, { label: string; limit: string }> = {
  lifeInsurance: { label: "เบี้ยประกันชีวิต", limit: `รวมกับประกันสุขภาพไม่เกิน ${LIMITS.lifeAndHealth.toLocaleString("en-US")} บาท` },
  healthInsurance: { label: "เบี้ยประกันสุขภาพ", limit: `ไม่เกิน ${LIMITS.health.toLocaleString("en-US")} บาท` },
  homeInterest: { label: "ดอกเบี้ยบ้าน", limit: `ไม่เกิน ${LIMITS.homeInterest.toLocaleString("en-US")} บาท` },
  donation: { label: "เงินบริจาค", limit: "ไม่เกิน 10% ของเงินได้หลังหักค่าใช้จ่ายและลดหย่อนอื่น" },
};

/** ใส่ยอดที่จับคู่ได้ลงในข้อมูลของเครื่องคิดภาษี เฉพาะช่องที่มียอด */
export function applyToInput(input: TaxInput, match: DeductionMatch): TaxInput {
  const next = { ...input };
  for (const key of Object.keys(match.amounts) as DeductionKey[]) {
    if (match.amounts[key] > 0) next[key] = match.amounts[key];
  }
  return next;
}

/** ช่องในเครื่องคิดภาษีที่ใบเสร็จใบนี้นับได้ คืน null ถ้าไม่ใช่หมวดลดหย่อนหรืออยู่นอกปีภาษี */
export function deductionKeyFor(receipt: Pick<Receipt, "category" | "date">, taxYearBE: number): DeductionKey | null {
  const key = (DEDUCTION_BY_CATEGORY as Record<string, DeductionKey | undefined>)[receipt.category];
  return key && receipt.date.startsWith(String(calendarYear(taxYearBE))) ? key : null;
}
