// เก็บตัวเลขที่ผู้ใช้กรอกในเครื่องคิดภาษีไว้ในเครื่อง (localStorage) เพื่อให้หน้าสรุปผลอ่านต่อได้
// ไม่ส่งขึ้นเซิร์ฟเวอร์ ใช้ได้เฉพาะในเบราว์เซอร์
import { EMPTY_INPUT, type TaxInput } from "./calculate";

export type NumberKey = Exclude<keyof TaxInput, "spouseNoIncome">;
export type FormState = { text: Partial<Record<NumberKey, string>>; spouseNoIncome: boolean };

const KEY = "tax-form-2569";

export function loadForm(): FormState | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as FormState) : null;
  } catch {
    return null; // อ่านไม่ได้ (เช่น โหมดส่วนตัว) ถือว่ายังไม่มีข้อมูล
  }
}

export function saveForm(form: FormState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(form));
  } catch {
    // เก็บไม่ได้ก็ไม่เป็นไร ผู้ใช้ยังคำนวณต่อได้ตามปกติ
  }
}

/** แปลงข้อความที่ผู้ใช้พิมพ์เป็นตัวเลขสำหรับ calculateTax ช่องว่างหรืออ่านไม่ได้นับเป็น 0 */
export function toInput(form: FormState): TaxInput {
  const input: TaxInput = { ...EMPTY_INPUT, spouseNoIncome: form.spouseNoIncome };
  for (const [key, value] of Object.entries(form.text)) input[key as NumberKey] = Number(value) || 0;
  return input;
}
