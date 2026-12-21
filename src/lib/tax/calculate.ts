// สูตรคำนวณภาษี เป็นฟังก์ชันล้วน ๆ (ใส่ตัวเลขเข้า ได้ตัวเลขออก) ไม่ผูกกับหน้าเว็บ จึงทดสอบง่าย
import { BRACKETS, LIMITS } from "./constants2569";

export type TaxInput = {
  annualSalary: number; // เงินเดือนรวมทั้งปี
  bonus: number;
  withheld: number; // ภาษีที่นายจ้างหักไว้แล้ว
  spouseNoIncome: boolean;
  children: number;
  childrenExtra: number; // บุตรคนที่ 2 ขึ้นไปที่เกิดตั้งแต่ปี 2561
  parents: number;
  socialSecurity: number;
  lifeInsurance: number;
  healthInsurance: number;
  homeInterest: number;
  donation: number; // บริจาคทั่วไป
};

export const EMPTY_INPUT: TaxInput = {
  annualSalary: 0, bonus: 0, withheld: 0, spouseNoIncome: false,
  children: 0, childrenExtra: 0, parents: 0, socialSecurity: 0,
  lifeInsurance: 0, healthInsurance: 0, homeInterest: 0, donation: 0,
};

/** กันค่าติดลบหรือค่าว่าง และตัดไม่ให้เกินเพดาน */
const clamp = (value: number, max = Infinity) =>
  Math.min(Math.max(Number.isFinite(value) ? value : 0, 0), max);

export function taxFromNetIncome(netIncome: number): number {
  let tax = 0;
  let lower = 0;
  for (const { upTo, rate } of BRACKETS) {
    if (netIncome <= lower) break;
    tax += (Math.min(netIncome, upTo) - lower) * rate;
    lower = upTo;
  }
  return Math.round(tax * 100) / 100;
}

/** แจกแจงภาษีเป็นรายขั้นบันได (ใช้แสดงในหน้าสรุปผล) เฉพาะขั้นที่มีเงินได้ตกอยู่ */
export function taxByBracket(netIncome: number): { from: number; to: number; rate: number; amount: number; tax: number }[] {
  const rows = [];
  let lower = 0;
  for (const { upTo, rate } of BRACKETS) {
    if (netIncome <= lower) break;
    const amount = Math.min(netIncome, upTo) - lower;
    rows.push({ from: lower, to: Math.min(netIncome, upTo), rate, amount, tax: Math.round(amount * rate * 100) / 100 });
    lower = upTo;
  }
  return rows;
}

export function calculateTax(input: TaxInput) {
  const income = clamp(input.annualSalary) + clamp(input.bonus);
  const expense = Math.min(income * LIMITS.expenseRate, LIMITS.expenseMax);

  const children = Math.floor(clamp(input.children));
  const childrenExtra = Math.min(Math.floor(clamp(input.childrenExtra)), Math.max(children - 1, 0));
  const health = clamp(input.healthInsurance, LIMITS.health);

  const lifeAndHealth = clamp(clamp(input.lifeInsurance) + health, LIMITS.lifeAndHealth);
  // รายการลดหย่อนแต่ละอย่างหลังตัดเพดานแล้ว (แสดงในหน้าสรุปผล) ใส่เฉพาะรายการที่มียอด
  const items: { label: string; amount: number }[] = [
    { label: "ส่วนตัว", amount: LIMITS.personal },
    { label: "คู่สมรสไม่มีเงินได้", amount: input.spouseNoIncome ? LIMITS.spouseNoIncome : 0 },
    { label: "บุตร", amount: children * LIMITS.child },
    { label: "บุตรคนที่ 2 ขึ้นไปที่เกิดตั้งแต่ปี 2561 (เพิ่ม)", amount: childrenExtra * LIMITS.childExtra },
    // บิดามารดาของคู่สมรสใช้สิทธิได้เฉพาะเมื่อคู่สมรสไม่มีเงินได้
    { label: "บิดามารดา", amount: Math.floor(clamp(input.parents, input.spouseNoIncome ? 4 : 2)) * LIMITS.parent },
    { label: "ประกันสังคม", amount: clamp(input.socialSecurity, LIMITS.socialSecurity) },
    { label: "ประกันชีวิตและประกันสุขภาพ", amount: lifeAndHealth },
    { label: "ดอกเบี้ยบ้าน", amount: clamp(input.homeInterest, LIMITS.homeInterest) },
  ].filter((i) => i.amount > 0);
  const allowances = items.reduce((sum, i) => sum + i.amount, 0);

  const beforeDonation = Math.max(income - expense - allowances, 0);
  const donation = clamp(input.donation, beforeDonation * LIMITS.donationRate);
  if (donation > 0) items.push({ label: "เงินบริจาค", amount: donation });
  const netIncome = beforeDonation - donation;
  const tax = taxFromNetIncome(netIncome);

  return {
    income,
    expense,
    allowances: allowances + donation,
    allowanceItems: items,
    brackets: taxByBracket(netIncome),
    netIncome,
    tax,
    /** บวก = ต้องจ่ายเพิ่ม, ลบ = ได้คืน */
    balance: Math.round((tax - clamp(input.withheld)) * 100) / 100,
  };
}
