"use client"; // อ่านใบเสร็จจาก IndexedDB ในเครื่องผู้ใช้ จึงทำงานฝั่งเบราว์เซอร์

import Link from "next/link";
import { useEffect, useState } from "react";
import { DEDUCTION_NOTES, matchDeductions, type DeductionKey } from "@/lib/deductions/match";
import { listReceipts, type Receipt } from "@/lib/storage/receipts";
import { summarizeByCategory, summarizeByMonth, thaiMonthLabel } from "@/lib/summary/summarize";
import { TAX_YEAR } from "@/lib/tax/constants2569";

const baht = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** แถบแสดงสัดส่วน กว้างตามเปอร์เซ็นต์ของยอดรวม */
function Bar({ part, whole }: { part: number; whole: number }) {
  return <div className="bar-track" aria-hidden><div className="bar-fill" style={{ width: `${whole > 0 ? (part / whole) * 100 : 0}%` }} /></div>;
}

export default function Summary() {
  const [receipts, setReceipts] = useState<Receipt[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    listReceipts().then(setReceipts).catch(() => setError(true));
  }, []);

  if (error) return <><h1>สรุป</h1><p>เปิดที่เก็บข้อมูลในเครื่องไม่ได้ (ถ้าใช้โหมดส่วนตัว ให้ลองเปิดแบบปกติ)</p></>;
  if (!receipts) return <><h1>สรุป</h1><p className="muted">กำลังโหลด…</p></>;

  if (receipts.length === 0) {
    return (
      <>
        <h1>สรุปรายจ่าย</h1>
        <section className="card stack">
          <p>ยังไม่มีใบเสร็จให้สรุป เริ่มจากเพิ่มใบเสร็จใบแรกของคุณ</p>
          <Link className="primary" href="/receipts">ไปที่หน้าใบเสร็จ</Link>
        </section>
      </>
    );
  }

  const months = summarizeByMonth(receipts);
  const categories = summarizeByCategory(receipts);
  const grand = categories.reduce((sum, c) => sum + c.total, 0);
  const match = matchDeductions(receipts, TAX_YEAR);
  const keys = Object.keys(match.amounts) as DeductionKey[];
  const hasDeduction = keys.some((k) => match.amounts[k] > 0);

  return (
    <>
      <h1>สรุปรายจ่าย</h1>
      <p className="muted">รวมจากใบเสร็จที่บันทึกไว้ในเครื่องนี้ {receipts.length} ใบ รวมทั้งหมด <strong>{baht(grand)}</strong> บาท</p>

      <section className="card stack">
        <h2>รายการลดหย่อนที่พบ (ปีภาษี {TAX_YEAR})</h2>
        {hasDeduction ? (
          <>
            <dl>
              {keys.filter((k) => match.amounts[k] > 0).map((k) => (
                <div className="row" key={k}>
                  <dt>
                    {DEDUCTION_NOTES[k].label}
                    <span className="small muted"> · {DEDUCTION_NOTES[k].limit}</span>
                  </dt>
                  <dd>{baht(match.amounts[k])}</dd>
                </div>
              ))}
            </dl>
            <p className="small muted">เครื่องคิดภาษีจะนับไม่เกินเพดานให้เอง ถ้ายอดเกินเพดาน ส่วนที่เกินจะไม่ถูกนับ</p>
            <Link className="primary" href="/calculate">นำยอดนี้ไปคำนวณภาษี</Link>
          </>
        ) : (
          <p className="muted">ยังไม่มีใบเสร็จในหมวดที่ลดหย่อนได้ (เบี้ยประกัน ดอกเบี้ยบ้าน เงินบริจาค) ในปี {TAX_YEAR} ตอนเพิ่มใบเสร็จ ให้เลือกหมวดให้ตรงเพื่อให้ระบบนำมารวม</p>
        )}
        {match.outsideYear.length > 0 && (
          <p role="status" className="small">มี {match.outsideYear.length} ใบที่วันที่อยู่นอกปีภาษี {TAX_YEAR} จึงไม่ถูกนับ ตรวจวันที่ในใบเสร็จอีกครั้งถ้าไม่ตรงกับที่คิดไว้</p>
        )}
        <p className="small muted">ตอนนี้ยังไม่นับมาตรการ Easy E-Receipt เพราะยังไม่พบประกาศของปี {TAX_YEAR} ถ้ามีประกาศ จะเพิ่มให้ภายหลัง</p>
      </section>

      <section className="card stack">
        <h2>รวมตามหมวด</h2>
        {categories.map((c) => (
          <div key={c.category} className="stack tight">
            <div className="row nob"><span>{c.category}</span><strong>{baht(c.total)}</strong></div>
            <Bar part={c.total} whole={grand} />
          </div>
        ))}
      </section>

      <section className="stack">
        <h2>รายเดือน</h2>
        {months.map((m) => (
          <div key={m.month} className="card stack">
            <div className="row nob">
              <h3>{thaiMonthLabel(m.month)}</h3>
              <strong>{baht(m.total)} บาท</strong>
            </div>
            {m.categories.map((c) => (
              <div key={c.category} className="row nob"><span className="muted">{c.category}</span><span>{baht(c.total)}</span></div>
            ))}
          </div>
        ))}
      </section>

      <p className="muted small">ขั้นที่ 4: สรุปภาษีและลิงก์ไปยื่นภาษีกับกรมสรรพากร (ยังไม่เปิดใช้งาน)</p>
    </>
  );
}
