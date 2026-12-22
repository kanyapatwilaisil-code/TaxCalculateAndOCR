"use client"; // หน้านี้ทำงานในเบราว์เซอร์ เพราะต้องตอบสนองตอนผู้ใช้พิมพ์

import { useEffect, useState } from "react";
import { DEDUCTION_NOTES, matchDeductions, type DeductionKey, type DeductionMatch } from "@/lib/deductions/match";
import { listReceipts } from "@/lib/storage/receipts";
import Link from "next/link";
import { calculateTax } from "@/lib/tax/calculate";
import { loadForm, saveForm, toInput } from "@/lib/tax/savedForm";
import { TAX_YEAR } from "@/lib/tax/constants2569";
import { STEPS, type NumberKey } from "./steps";

const baht = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

/** ใส่จุลภาคให้อ่านง่าย โดยคงจุดทศนิยมที่กำลังพิมพ์ไว้ */
const withCommas = (raw: string) => {
  const [whole, decimal] = raw.split(".");
  const formatted = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decimal === undefined ? formatted : `${formatted}.${decimal}`;
};

/** รับเฉพาะตัวเลขกับจุดทศนิยมหนึ่งจุด (สตางค์ไม่เกิน 2 ตำแหน่ง) */
const clean = (text: string) => text.replace(/[^0-9.]/g, "").match(/^\d{0,10}(\.\d{0,2})?/)?.[0] ?? "";

export default function Calculate() {
  const [step, setStep] = useState(0);
  const [text, setText] = useState<Partial<Record<NumberKey, string>>>({});
  const [spouseNoIncome, setSpouse] = useState(false);
  const [fromReceipts, setFromReceipts] = useState<DeductionMatch | null>(null);

  // ดูว่ามีใบเสร็จที่ลดหย่อนได้ในเครื่องไหม ถ้ามีจะเสนอให้เติมยอดให้ในขั้น "ลดหย่อนอื่น"
  useEffect(() => {
    listReceipts()
      .then((list) => setFromReceipts(matchDeductions(list, TAX_YEAR)))
      .catch(() => setFromReceipts(null)); // เปิดที่เก็บข้อมูลไม่ได้ ก็คำนวณต่อได้ตามปกติ
  }, []);

  const keys = fromReceipts ? (Object.keys(fromReceipts.amounts) as DeductionKey[]).filter((k) => fromReceipts.amounts[k] > 0) : [];
  const useReceiptAmounts = () => {
    if (!fromReceipts) return;
    setText((t) => ({ ...t, ...Object.fromEntries(keys.map((k) => [k, String(fromReceipts.amounts[k])])) }));
  };

  const [loaded, setLoaded] = useState(false);

  // กลับมาเปิดหน้านี้ใหม่ ตัวเลขที่เคยกรอกต้องยังอยู่
  useEffect(() => {
    const saved = loadForm();
    if (saved) {
      setText(saved.text);
      setSpouse(saved.spouseNoIncome);
    }
    // มาจากหน้าใบเสร็จ (?step=3) ให้เปิดขั้นลดหย่อนอื่นทันที
    const wanted = Number(new URLSearchParams(window.location.search).get("step"));
    if (wanted >= 1 && wanted <= STEPS.length) setStep(wanted - 1);
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) saveForm({ text, spouseNoIncome }); // รอโหลดเสร็จก่อน ไม่งั้นค่าว่างจะทับของเดิม
  }, [loaded, text, spouseNoIncome]);

  // ล้างเฉพาะตัวเลขที่กรอกในหน้านี้ ใบเสร็จที่บันทึกไว้ไม่ถูกลบ
  const hasData = spouseNoIncome || Object.values(text).some(Boolean);
  const clearAll = () => {
    if (!window.confirm("ล้างตัวเลขที่กรอกไว้ทั้งหมดใช่ไหม ล้างแล้วเรียกคืนไม่ได้ (ใบเสร็จที่บันทึกไว้ยังอยู่)")) return;
    setText({});
    setSpouse(false);
    setStep(0);
  };

  const input = toInput({ text, spouseNoIncome });
  const r = calculateTax(input);
  const current = STEPS[step];
  const last = STEPS.length - 1;

  return (
    <>
      <div>
        <h1>มาคำนวณภาษีปี {TAX_YEAR} กันทีละขั้น</h1>
        <p className="muted">ไม่ต้องรู้ศัพท์ภาษีมาก่อน กรอกเท่าที่มี ช่องไหนไม่มีให้เว้นว่างไว้ ข้อมูลไม่ถูกส่งออกจากเครื่อง</p>
      </div>

      <div className="steps">
        {STEPS.map((s, i) => (
          <button key={s.label} type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}>
            <span>{i + 1}</span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      <div className="columns">
        <section className="card form">
          <div>
            <h2>{current.heading}</h2>
            <p className="muted">{current.intro}</p>
          </div>

          {step === 2 && keys.length > 0 && fromReceipts && (
            <div className="ready card stack tight" role="region" aria-label="ยอดจากใบเสร็จ">
              <strong>พบยอดจากใบเสร็จที่คุณบันทึกไว้</strong>
              {keys.map((k) => (
                <p key={k} className="small">{DEDUCTION_NOTES[k].label}: {baht(fromReceipts.amounts[k])} บาท</p>
              ))}
              <button type="button" className="primary" onClick={useReceiptAmounts}>ใช้ยอดนี้เติมในช่องด้านล่าง</button>
              <p className="small muted">เติมแล้วยังแก้ตัวเลขเองได้ เครื่องคิดภาษีจะนับไม่เกินเพดานให้</p>
            </div>
          )}

          {current.fields.map(([key, label, help, unit]) => (
            <div className="field" key={key}>
              <label htmlFor={key}>{label}</label>
              <p className="muted small" id={`${key}-help`}>{help}</p>
              <div>
                <input id={key} aria-describedby={`${key}-help`} type="text" inputMode="decimal" placeholder="0"
                  value={withCommas(text[key] ?? "")}
                  onChange={(e) => setText({ ...text, [key]: clean(e.target.value) })} />
                <span>{unit}</span>
              </div>
            </div>
          ))}

          {step === 1 && (
            <label className="check">
              <input type="checkbox" checked={spouseNoIncome} onChange={(e) => setSpouse(e.target.checked)} />
              ฉันมีคู่สมรสที่ไม่มีรายได้
            </label>
          )}

          {step === last && (
            <>
              <dl>
                {([
                  ["รายได้ทั้งปี", r.income],
                  ["หักค่าใช้จ่าย", r.expense],
                  ["หักค่าลดหย่อน", r.allowances],
                  ["เงินได้สุทธิที่นำไปคิดภาษี", r.netIncome],
                  ["ภาษีทั้งปี", r.tax],
                  ["ถูกหักไว้แล้ว", input.withheld],
                ] as const).map(([label, value]) => (
                  <div className="row" key={label}>
                    <dt>{label}</dt>
                    <dd>{baht(value)}</dd>
                  </div>
                ))}
              </dl>
              <Link className="primary" href="/result">ดูสรุปผลฉบับเต็ม และเตรียมยื่นภาษี</Link>
            </>
          )}

          <div className="actions">
            <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>ย้อนกลับ</button>
            <button type="button" className="primary" onClick={() => setStep(step === last ? 0 : step + 1)}>
              {step === last ? "กลับไปขั้นแรก" : "ถัดไป"}
            </button>
          </div>
        </section>

        <aside>
          <div className="total" aria-live="polite">
            <p>{r.balance < 0 ? "คุณจะได้ภาษีคืน" : "ภาษีที่ต้องจ่ายเพิ่ม"}</p>
            <strong>{baht(Math.abs(r.balance))}</strong>
            <p>บาท</p>
            <p className="muted small">ตัวเลขเปลี่ยนทันทีเมื่อคุณกรอก</p>
          </div>
          <div className="card">
            <h3>{current.tipTitle}</h3>
            <p>{current.tip}</p>
          </div>
          <button type="button" disabled={!hasData} onClick={clearAll}>ล้างข้อมูลที่กรอกทั้งหมด</button>
        </aside>
      </div>
    </>
  );
}
