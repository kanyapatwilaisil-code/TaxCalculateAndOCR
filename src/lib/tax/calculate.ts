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

export function calculateTax(input: TaxInput) {
  const income = clamp(input.annualSalary) + clamp(input.bonus);
  const expense = Math.min(income * LIMITS.expenseRate, LIMITS.expenseMax);

  const children = Math.floor(clamp(input.children));
  const childrenExtra = Math.min(Math.floor(clamp(input.childrenExtra)), Math.max(children - 1, 0));
  const health = clamp(input.healthInsurance, LIMITS.health);

  const allowances =
    LIMITS.personal +
    (input.spouseNoIncome ? LIMITS.spouseNoIncome : 0) +
    children * LIMITS.child +
    childrenExtra * LIMITS.childExtra +
    // บิดามารดาของคู่สมรสใช้สิทธิได้เฉพาะเมื่อคู่สมรสไม่มีเงินได้
    Math.floor(clamp(input.parents, input.spouseNoIncome ? 4 : 2)) * LIMITS.parent +
    clamp(input.socialSecurity, LIMITS.socialSecurity) +
    clamp(clamp(input.lifeInsurance) + health, LIMITS.lifeAndHealth) +
    clamp(input.homeInterest, LIMITS.homeInterest);

  const beforeDonation = Math.max(income - expense - allowances, 0);
  const donation = clamp(input.donation, beforeDonation * LIMITS.donationRate);
  const netIncome = beforeDonation - donation;
  const tax = taxFromNetIncome(netIncome);

  return {
    income,
    expense,
    allowances: allowances + donation,
    netIncome,
    tax,
    /** บวก = ต้องจ่ายเพิ่ม, ลบ = ได้คืน */
    balance: Math.round((tax - clamp(input.withheld)) * 100) / 100,
  };
}
