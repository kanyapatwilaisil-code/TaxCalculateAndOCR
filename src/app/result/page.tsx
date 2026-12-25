"use client"; // อ่านตัวเลขที่เก็บไว้ในเครื่อง (localStorage) จึงทำงานฝั่งเบราว์เซอร์

import Link from "next/link";
import { useEffect, useState } from "react";
import { calculateTax } from "@/lib/tax/calculate";
import { TAX_YEAR } from "@/lib/tax/constants2569";
import { loadForm, toInput, type FormState } from "@/lib/tax/savedForm";

const baht = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

// ลิงก์ที่หน้าแรกของกรมสรรพากร (rd.go.th) ใช้ชี้ไปยังการยื่นแบบออนไลน์ ตรวจเมื่อ 21 ธ.ค. 2569 (ค.ศ. 2026)
const EFILING_URL = "https://efiling.rd.go.th/rd-cms/";

const CHECKLIST = [
  "หนังสือรับรองการหักภาษี ณ ที่จ่าย (50 ทวิ) จากนายจ้าง",
  "เอกสารประกันสังคมและเบี้ยประกัน (กรมธรรม์/ใบรับรองการชำระเบี้ย)",
  "ใบเสร็จเงินบริจาค หนังสือรับรองดอกเบี้ยบ้านจากธนาคาร",
  "หนังสือรับรองการซื้อกองทุน RMF หรือ Thai ESG และยอดเงินสะสมกองทุนสำรองเลี้ยงชีพ (ถ้ามี)",
  "บัญชีธนาคารที่ผูกพร้อมเพย์ ไว้รับเงินภาษีคืน",
  "เลขประจำตัวประชาชนและรหัสผ่านเข้าระบบกรมสรรพากร (สมัครล่วงหน้าได้ที่เว็บกรมสรรพากร)",
];

export default function Result() {
  const [form, setForm] = useState<FormState | null | undefined>(undefined); // undefined = กำลังโหลด

  useEffect(() => setForm(loadForm()), []);

  if (form === undefined) return <><h1>สรุปผลภาษี</h1><p className="muted">กำลังโหลด…</p></>;

  const input = form ? toInput(form) : null;
  if (!input || input.annualSalary + input.bonus <= 0) {
    return (
      <>
        <h1>สรุปผลภาษี</h1>
        <section className="card stack">
          <p>ยังไม่มีตัวเลขให้สรุป เริ่มจากกรอกรายได้ในหน้าคำนวณภาษีก่อน</p>
          <Link className="primary" href="/calculate">ไปคำนวณภาษี</Link>
        </section>
      </>
    );
  }

  const r = calculateTax(input);
  const refund = r.balance < 0;

  return (
    <>
      <h1>สรุปผลภาษีปี {TAX_YEAR}</h1>

      <section className="total" aria-live="polite">
        <p>{r.balance === 0 ? "ไม่ต้องจ่ายเพิ่มและไม่มีภาษีคืน" : refund ? "คุณจะได้ภาษีคืน" : "คุณต้องจ่ายภาษีเพิ่ม"}</p>
        {r.balance !== 0 && <strong>{baht(Math.abs(r.balance))} บาท</strong>}
        <p className="muted small">ภาษีทั้งปี {baht(r.tax)} บาท หักด้วยภาษีที่ถูกหักไว้แล้ว {baht(input.withheld)} บาท</p>
      </section>

      <section className="card stack">
        <h2>คิดมาจากอะไร</h2>
        <dl>
          <div className="row"><dt>รายได้ทั้งปี (เงินเดือน + โบนัส)</dt><dd>{baht(r.income)}</dd></div>
          <div className="row"><dt>หักค่าใช้จ่าย (50% ไม่เกิน 100,000)</dt><dd>− {baht(r.expense)}</dd></div>
          <div className="row"><dt>หักค่าลดหย่อนรวม</dt><dd>− {baht(r.allowances)}</dd></div>
          <div className="row"><dt><strong>เงินได้สุทธิที่นำไปคิดภาษี</strong></dt><dd><strong>{baht(r.netIncome)}</strong></dd></div>
        </dl>
      </section>

      <section className="card stack">
        <h2>ค่าลดหย่อนที่ใช้</h2>
        <dl>
          {r.allowanceItems.map((i) => (
            <div className="row" key={i.label}><dt>{i.label}</dt><dd>{baht(i.amount)}</dd></div>
          ))}
        </dl>
        <p className="small muted">ยอดที่เกินเพดานถูกตัดออกแล้ว ถ้าอยากเพิ่มหรือแก้รายการ กลับไปที่หน้า<Link href="/calculate">คำนวณภาษี</Link></p>
      </section>

      <section className="card stack">
        <h2>ภาษีแต่ละขั้น</h2>
        <dl>
          {r.brackets.map((b) => (
            <div className="row" key={b.from}>
              <dt>{baht(b.from)} – {baht(b.to)} บาท · อัตรา {b.rate * 100}%</dt>
              <dd>{baht(b.tax)}</dd>
            </div>
          ))}
          <div className="row"><dt><strong>รวมภาษีทั้งปี</strong></dt><dd><strong>{baht(r.tax)}</strong></dd></div>
        </dl>
      </section>

      <section className="card stack">
        <h2>เตรียมยื่นภาษี</h2>
        <p>เอกสารที่ควรมีใกล้มือ</p>
        <ul className="list">
          {CHECKLIST.map((c) => <li key={c}>{c}</li>)}
        </ul>
        <a className="primary" href={EFILING_URL} target="_blank" rel="noopener noreferrer">ไปยื่นภาษีที่เว็บกรมสรรพากร</a>
        <p className="small muted">กำหนดวันยื่นของปีนี้ยังไม่พบประกาศ โดยปกติยื่นช่วงมกราคมถึงต้นเมษายนของปีถัดไป (ปีที่แล้วออนไลน์ถึง 8 เมษายน) โปรดตรวจวันล่าสุดที่เว็บกรมสรรพากรก่อนยื่น</p>
        <button type="button" onClick={() => window.print()}>พิมพ์หรือบันทึกเป็น PDF</button>
      </section>

      <p className="small muted">ตัวเลขนี้เป็นการประมาณเบื้องต้น ไม่ใช่คำแนะนำทางภาษีอย่างเป็นทางการ ก่อนยื่นจริงโปรดตรวจกับเอกสารและเงื่อนไขล่าสุดของกรมสรรพากร ยังไม่รวมบางรายการ เช่น กบข. โซลาร์รูฟท็อป และเงินบริจาคที่นับ 2 เท่า</p>
    </>
  );
}
