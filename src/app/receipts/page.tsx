"use client"; // ต้องใช้กล้อง/ไฟล์ และ IndexedDB ของเบราว์เซอร์ จึงทำงานฝั่งผู้ใช้

import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent } from "react";
import { deductionKeyFor, matchDeductions } from "@/lib/deductions/match";
import { loadForm, saveForm } from "@/lib/tax/savedForm";
import { TAX_YEAR } from "@/lib/tax/constants2569";
import { isValidTaxId, parseReceipt } from "@/lib/ocr/parseReceipt";
import { readImage } from "@/lib/ocr/readImage";
import { DEDUCTIBLE_CATEGORIES, SPENDING_CATEGORIES } from "@/lib/categories";
import { deleteReceipt, importReceipts, listReceipts, saveReceipt, type Receipt } from "@/lib/storage/receipts";
import { buildBackup, parseBackup } from "@/lib/storage/backup";

const baht = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 2025-03-05 -> 05/03/2568 */
const thaiDate = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${Number(y) + 543}`;
};

type Draft = { date: string; total: string; taxId: string; category: string; note: string };
const EMPTY_DRAFT: Draft = { date: "", total: "", taxId: "", category: SPENDING_CATEGORIES[0], note: "" };

export default function Receipts() {
  const [saved, setSaved] = useState<Receipt[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [progress, setProgress] = useState<{ percent: number; status: string } | null>(null);
  const [rawText, setRawText] = useState("");
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [dateGuessed, setDateGuessed] = useState(false);

  useEffect(() => {
    listReceipts().then(setSaved).catch(() => setMessage("เปิดที่เก็บข้อมูลในเครื่องไม่ได้ (ถ้าใช้โหมดส่วนตัว ให้ลองเปิดแบบปกติ)"));
  }, []);

  // คืนหน่วยความจำของรูปตัวอย่างเมื่อเปลี่ยนรูปหรือออกจากหน้า
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // เลือกรูปเดิมซ้ำได้
    if (!file) return;
    setMessage("");
    setDraft(null);
    setDateGuessed(false);
    setPreview(URL.createObjectURL(file));
    setProgress({ percent: 0, status: "เริ่มทำงาน" });
    try {
      const text = await readImage(file, (percent, status) => setProgress({ percent, status }));
      const found = parseReceipt(text);
      setRawText(text);
      setDateGuessed(found.dateGuessed);
      setDraft({ ...EMPTY_DRAFT, date: found.date ?? "", total: found.total === null ? "" : String(found.total), taxId: found.taxId ?? "" });
      setMessage(found.total === null && !found.date ? "อ่านข้อมูลจากรูปนี้ไม่ได้ กรุณากรอกเอง หรือลองถ่ายใหม่ให้ชัดขึ้น" : "");
    } catch {
      setMessage("อ่านรูปไม่สำเร็จ (ครั้งแรกต้องต่ออินเทอร์เน็ตเพื่อโหลดตัวอ่านภาษาไทย) กรอกข้อมูลเองได้เลย");
      setDraft({ ...EMPTY_DRAFT });
    } finally {
      setProgress(null);
    }
  }

  const total = Number(draft?.total);
  const taxIdOk = !draft?.taxId || isValidTaxId(draft.taxId);
  const canSave = draft !== null && /^\d{4}-\d{2}-\d{2}$/.test(draft.date) && total > 0 && taxIdOk;

  const router = useRouter();
  const deductionKey = draft ? deductionKeyFor(draft, TAX_YEAR) : null;

  async function onSave(goCalculate = false) {
    if (!draft || !canSave) return;
    const receipt = await saveReceipt({ date: draft.date, total, taxId: draft.taxId, category: draft.category, note: draft.note.trim() });
    setSaved((list) => [receipt, ...list].sort((a, b) => b.date.localeCompare(a.date)));
    setDraft(null);
    setPreview(null);
    setDateGuessed(false);
    setMessage("บันทึกแล้ว");

    if (goCalculate && deductionKey) {
      // เติมเฉพาะช่องของหมวดนี้ ด้วยยอดรวมทุกใบในปีภาษี ช่องอื่นที่กรอกไว้ไม่ถูกแตะ
      const amount = matchDeductions(await listReceipts(), TAX_YEAR).amounts[deductionKey];
      const form = loadForm() ?? { text: {}, spouseNoIncome: false };
      saveForm({ ...form, text: { ...form.text, [deductionKey]: String(amount) } });
      router.push("/calculate?step=3");
    }
  }

  async function onDelete(id: string) {
    await deleteReceipt(id);
    setSaved((list) => list.filter((r) => r.id !== id));
  }

  function onExport() {
    const blob = new Blob([buildBackup(saved)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `สำรองใบเสร็จ-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const { receipts, skipped } = parseBackup(await file.text());
      await importReceipts(receipts);
      setSaved(await listReceipts());
      setMessage(`นำเข้าแล้ว ${receipts.length} ใบ${skipped ? ` (ข้าม ${skipped} รายการที่ข้อมูลไม่ครบ)` : ""}`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "นำเข้าไม่สำเร็จ");
    }
  }

  const set = (key: keyof Draft, value: string) => setDraft((d) => (d ? { ...d, [key]: value } : d));

  return (
    <>
      <h1>ใบเสร็จของฉัน</h1>
      <p className="muted">ถ่ายรูปหรือเลือกรูปใบเสร็จ ระบบจะอ่านยอดเงิน วันที่ และเลขผู้เสียภาษีให้ แล้วคุณตรวจและแก้ก่อนบันทึก</p>
      <p className="ready">🔒 รูปและข้อมูลอยู่ในเครื่องของคุณเท่านั้น ไม่ถูกส่งไปที่เซิร์ฟเวอร์ใด</p>

      <section className="card stack">
        <h2>1. เลือกรูปใบเสร็จ</h2>
        <div className="actions">
          <label className="primary pick">
            ถ่ายรูป
            <input type="file" accept="image/*" capture="environment" onChange={onPick} hidden />
          </label>
          <label className="pick outline">
            เลือกรูปจากเครื่อง
            <input type="file" accept="image/*" onChange={onPick} hidden />
          </label>
        </div>
        {progress && (
          <div role="status">
            <p>กำลังอ่านรูป… {progress.percent}%</p>
            <progress max={100} value={progress.percent} style={{ width: "100%" }} />
            <p className="small muted">ครั้งแรกอาจนานกว่าปกติ เพราะต้องโหลดตัวอ่านภาษาไทย</p>
          </div>
        )}
        {message && <p role="status">{message}</p>}
      </section>

      {draft && (
        <section className="card stack">
          <h2>2. ตรวจและแก้ให้ถูกต้อง</h2>
          <p className="muted">ระบบอาจอ่านผิด โปรดเทียบกับรูปทุกครั้ง</p>
          <div className="columns">
            {preview && <img src={preview} alt="รูปใบเสร็จที่เลือก" className="receipt-img" />}
            <div className="form">
              <div className="field">
                <label htmlFor="date">วันที่ในใบเสร็จ</label>
                <div>
                  <input id="date" type="date" className="left" value={draft.date} onChange={(e) => set("date", e.target.value)} />
                </div>
                {draft.date && <p className="small muted">ตรงกับ {thaiDate(draft.date)} (พ.ศ.)</p>}
                {dateGuessed && <p role="status" className="small warn">ระบบอ่านตัวเลขวันที่ในรูปไม่ชัด จึงเดาจากตัวเลขใกล้เคียง โปรดเทียบกับใบเสร็จอีกครั้ง</p>}
                {!draft.date && <p className="small muted">อ่านวันที่จากรูปไม่ได้ กรุณาเลือกวันที่เอง</p>}
              </div>
              <div className="field">
                <label htmlFor="total">ยอดรวม</label>
                <div>
                  <input id="total" inputMode="decimal" value={draft.total} onChange={(e) => set("total", e.target.value.replace(/[^0-9.]/g, ""))} />
                  <span>บาท</span>
                </div>
              </div>
              <div className="field">
                <label htmlFor="taxId">เลขประจำตัวผู้เสียภาษีของร้าน (13 หลัก ไม่บังคับ)</label>
                <div>
                  <input id="taxId" inputMode="numeric" maxLength={13} value={draft.taxId} onChange={(e) => set("taxId", e.target.value.replace(/\D/g, ""))} />
                </div>
                {!taxIdOk && <p role="alert" className="error">เลขนี้ไม่ถูกต้อง (ต้อง 13 หลักและผ่านการตรวจเลขท้าย) โปรดตรวจอีกครั้งหรือเว้นว่าง</p>}
              </div>
              <div className="field">
                <label htmlFor="category">หมวดหมู่</label>
                <div>
                  <select id="category" value={draft.category} onChange={(e) => set("category", e.target.value)}>
                    <optgroup label="รายจ่ายทั่วไป">
                      {SPENDING_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </optgroup>
                    <optgroup label="ลดหย่อนภาษีได้">
                      {DEDUCTIBLE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </optgroup>
                  </select>
                </div>
                <p className="small muted">เลือกกลุ่ม "ลดหย่อนภาษีได้" เมื่อเป็นเบี้ยประกัน ดอกเบี้ยบ้าน หรือเงินบริจาค ระบบจะนำไปรวมในหน้าสรุปและเครื่องคิดภาษี</p>
              </div>
              <div className="field">
                <label htmlFor="note">บันทึกช่วยจำ (ไม่บังคับ)</label>
                <div>
                  <input id="note" className="left" value={draft.note} onChange={(e) => set("note", e.target.value)} />
                </div>
              </div>
              {rawText && (
                <details>
                  <summary>ดูข้อความที่ระบบอ่านได้</summary>
                  <pre className="raw">{rawText}</pre>
                </details>
              )}
              <div className="actions">
                <button onClick={() => { setDraft(null); setPreview(null); }}>ยกเลิก</button>
                {canSave ? (
                  <>
                    <button className="primary" onClick={() => onSave()}>บันทึกใบเสร็จ</button>
                    <button type="button" className="primary" disabled={!deductionKey} onClick={() => onSave(true)}>บันทึกและไปคำนวณภาษี</button>
                  </>
                ) : (
                  <p className="muted small">กรอกวันที่และยอดรวมให้ครบจึงจะบันทึกได้</p>
                )}
              </div>
              {canSave && !deductionKey && (
                <p className="small muted">ปุ่มไปคำนวณภาษีใช้ได้เมื่อเลือกหมวดในกลุ่ม "ลดหย่อนภาษีได้" และใบเสร็จลงวันที่ในปี {TAX_YEAR}</p>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="card stack">
        <h2>ใบเสร็จที่บันทึกไว้ ({saved.length})</h2>
        {saved.length === 0 && <p className="muted">ยังไม่มีใบเสร็จ</p>}
        {saved.map((r) => (
          <div key={r.id} className="row receipt-row">
            <span>
              {thaiDate(r.date)} · {r.category}
              {r.note && <span className="muted"> · {r.note}</span>}
            </span>
            <span className="amount">
              <strong>{baht(r.total)} บาท</strong>
              <button aria-label={`ลบใบเสร็จวันที่ ${thaiDate(r.date)}`} onClick={() => onDelete(r.id)}>ลบ</button>
            </span>
          </div>
        ))}
        <div className="actions">
          {saved.length > 0 && <button className="pick outline" onClick={onExport}>ดาวน์โหลดข้อมูลสำรอง</button>}
          <label className="pick outline">
            นำเข้าข้อมูลสำรอง
            <input type="file" accept="application/json,.json" onChange={onImport} hidden />
          </label>
        </div>
        <p className="muted">ไฟล์สำรองเก็บในเครื่องของคุณเอง ไม่ถูกส่งไปที่ไหน ใช้ย้ายข้อมูลไปเครื่องหรือเบราว์เซอร์อื่นได้</p>
      </section>
    </>
  );
}
