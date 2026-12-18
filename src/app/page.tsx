"use client"; // หน้านี้ทำงานในเบราว์เซอร์ เพราะต้องตอบสนองตอนผู้ใช้พิมพ์

import { useState } from "react";
import { calculateTax, EMPTY_INPUT, type TaxInput } from "@/lib/tax/calculate";
import { TAX_YEAR } from "@/lib/tax/constants2569";

type NumberKey = Exclude<keyof TaxInput, "spouseNoIncome">;

const GROUPS: { title: string; fields: [NumberKey, string][] }[] = [
  { title: "รายได้", fields: [["annualSalary", "เงินเดือนรวมทั้งปี"], ["bonus", "โบนัสทั้งปี"], ["withheld", "ภาษีหัก ณ ที่จ่ายแล้ว"]] },
  { title: "ครอบครัว (จำนวนคน)", fields: [["children", "บุตร"], ["childrenExtra", "บุตรคนที่ 2 ขึ้นไปที่เกิดตั้งแต่ปี 2561"], ["parents", "บิดามารดาที่อุปการะ (อายุ 60+ เงินได้ไม่เกิน 30,000 บาท/ปี)"]] },
  { title: "ค่าลดหย่อนอื่น (บาท)", fields: [["socialSecurity", "ประกันสังคม"], ["lifeInsurance", "เบี้ยประกันชีวิต"], ["healthInsurance", "เบี้ยประกันสุขภาพตนเอง"], ["homeInterest", "ดอกเบี้ยบ้าน"], ["donation", "เงินบริจาคทั่วไป"]] },
];

const baht = (n: number) => n.toLocaleString("th-TH", { maximumFractionDigits: 2 });

export default function Home() {
  const [input, setInput] = useState<TaxInput>(EMPTY_INPUT);
  const r = calculateTax(input);

  return (
    <>
      <h1>คำนวณภาษี ปีภาษี {TAX_YEAR}</h1>
      {GROUPS.map((group) => (
        <fieldset key={group.title}>
          <legend>{group.title}</legend>
          {group.fields.map(([key, label]) => (
            <label key={key}>
              {label}
              <input type="number" min={0} inputMode="decimal" value={input[key] || ""} placeholder="0"
                onChange={(e) => setInput({ ...input, [key]: Number(e.target.value) })} />
            </label>
          ))}
        </fieldset>
      ))}
      <label>
        คู่สมรสไม่มีเงินได้
        <input type="checkbox" checked={input.spouseNoIncome}
          onChange={(e) => setInput({ ...input, spouseNoIncome: e.target.checked })} />
      </label>
      <section className="result" aria-live="polite">
        <p>เงินได้ {baht(r.income)} − ค่าใช้จ่าย {baht(r.expense)} − ลดหย่อน {baht(r.allowances)}</p>
        <p>เงินได้สุทธิ {baht(r.netIncome)} บาท · ภาษี {baht(r.tax)} บาท</p>
        <h2>{r.balance >= 0 ? `ต้องจ่ายเพิ่ม ${baht(r.balance)}` : `ได้คืน ${baht(-r.balance)}`} บาท</h2>
      </section>
    </>
  );
}
