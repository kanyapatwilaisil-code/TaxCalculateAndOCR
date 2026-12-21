// หน้าหลัก: อธิบายว่าเว็บทำอะไรได้ และพาไปหน้าคำนวณ
import Link from "next/link";
import { calculateTax, EMPTY_INPUT } from "@/lib/tax/calculate";
import { BRACKETS } from "@/lib/tax/constants2569";

const baht = (n: number) => n.toLocaleString("en-US");

// ตัวอย่างในหน้านี้คำนวณจากสูตรจริงของเว็บ ตัวเลขจึงไม่คลาดเคลื่อนเมื่อแก้ค่าคงที่ภายหลัง
const EXAMPLE = { annualSalary: 360_000, lifeInsurance: 30_000 };
const example = calculateTax({ ...EMPTY_INPUT, ...EXAMPLE });

const STEPS = [
  { title: "รวมรายได้ทั้งปี", text: "เงินเดือนทุกเดือนรวมกัน บวกโบนัส (ถ้ามี)", example: `เดือนละ 30,000 × 12 = ${baht(example.income)} บาท` },
  { title: "หักค่าใช้จ่าย", text: "กฎหมายให้หักอัตโนมัติ 50% ของรายได้ แต่ไม่เกิน 100,000 บาท โดยไม่ต้องมีใบเสร็จ", example: `50% ได้ ${baht(example.income * 0.5)} แต่เพดาน 100,000 จึงหัก ${baht(example.expense)} บาท` },
  { title: "หักค่าลดหย่อน", text: "ส่วนตัว 60,000 บาท บวกรายการที่คุณมี เช่น บุตร บิดามารดา ประกันสังคม เบี้ยประกัน ดอกเบี้ยบ้าน", example: `ส่วนตัว 60,000 + เบี้ยประกันชีวิต ${baht(EXAMPLE.lifeInsurance)} = ${baht(example.allowances)} บาท` },
  { title: "ได้เงินได้สุทธิ", text: "รายได้ ลบค่าใช้จ่าย ลบค่าลดหย่อน ตัวเลขนี้คือฐานที่ใช้คิดภาษี", example: `${baht(example.income)} − ${baht(example.expense)} − ${baht(example.allowances)} = ${baht(example.netIncome)} บาท` },
  { title: "คิดภาษีตามขั้นบันได", text: "เงินแต่ละช่วงเสียภาษีในอัตราของช่วงนั้น ไม่ใช่ทั้งก้อนเสียอัตราเดียว", example: `ช่วง 150,000 แรกยกเว้น ส่วน ${baht(example.netIncome - 150_000)} บาทที่เกินเสีย 5% = ${baht(example.tax)} บาท` },
  { title: "เทียบกับภาษีที่ถูกหักไว้", text: "นายจ้างมักหักภาษีไว้ล่วงหน้าทุกเดือน ถ้าหักไว้มากกว่าที่คำนวณได้ จะได้เงินคืน ถ้าน้อยกว่า ต้องจ่ายเพิ่ม", example: `ถ้าถูกหักไว้ 3,000 บาท จะได้คืน ${baht(3_000 - example.tax)} บาท` },
];

const rangeLabel = (i: number) => {
  const from = i === 0 ? 0 : BRACKETS[i - 1].upTo;
  const to = BRACKETS[i].upTo;
  return to === Infinity ? `เกิน ${baht(from)}` : `${baht(from)} – ${baht(to)}`;
};

const FEATURES = [
  { ready: true, title: "คำนวณภาษีจากเงินเดือน", text: "ใส่เงินเดือน โบนัส และค่าลดหย่อน เห็นภาษีที่ต้องจ่ายหรือได้คืนทันที" },
  { ready: true, title: "อ่านใบเสร็จจากรูป", text: "ถ่ายรูปหรืออัปโหลดใบเสร็จ ระบบจะดึงยอดเงิน วันที่ และเลขผู้เสียภาษีให้คุณตรวจ" },
  { ready: true, title: "สรุปรายจ่ายและสิทธิลดหย่อน", text: "ดูรายจ่ายแต่ละเดือนตามหมวด และรู้ว่ารายการไหนอาจนำไปลดหย่อนได้" },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>ยื่นภาษีครั้งแรก ก็คำนวณเองได้</h1>
        <p>กรอกเงินเดือนและรายการลดหย่อนทีละขั้น แล้วดูว่าต้องจ่ายภาษีเพิ่มหรือได้คืนเท่าไหร่</p>
        <Link href="/calculate" className="primary">เริ่มคำนวณภาษี</Link>
        <p className="muted small">ไม่ต้องสมัครสมาชิก ข้อมูลไม่ถูกส่งออกจากเครื่องของคุณ</p>
      </section>

      <section className="stack">
        <h2>เว็บนี้ช่วยอะไรได้บ้าง</h2>
        <div className="features">
          {FEATURES.map((f) => (
            <article key={f.title} className={f.ready ? "card ready" : "card"}>
              <p className="badge">{f.ready ? "ใช้ได้แล้ว" : "กำลังพัฒนา"}</p>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="stack">
        <h2>ภาษีคิดยังไง</h2>
        <p className="muted">ภาษีเงินได้ของคนมีเงินเดือนคิดจาก 6 ขั้นตอนนี้ ตัวอย่างใช้เงินเดือนเดือนละ 30,000 บาทและมีเบี้ยประกันชีวิตปีละ 30,000 บาท</p>
        <ol className="how">
          {STEPS.map((step, i) => (
            <li key={step.title} className="card">
              <span className="num" aria-hidden>{i + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                <p className="eg"><strong>ตัวอย่าง:</strong> {step.example}</p>
              </div>
            </li>
          ))}
        </ol>

        <h3>อัตราภาษีขั้นบันได</h3>
        <table className="rates">
          <thead><tr><th scope="col">เงินได้สุทธิ (บาท)</th><th scope="col">อัตรา</th></tr></thead>
          <tbody>
            {BRACKETS.map((b, i) => (
              <tr key={b.upTo}><td>{rangeLabel(i)}</td><td>{b.rate === 0 ? "ยกเว้น" : `${b.rate * 100}%`}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="small muted">ตัวเลขอ้างอิงคู่มือ ภ.ง.ด.91 ของกรมสรรพากร ยังไม่ครอบคลุมรายการอย่าง RMF กองทุนสำรองเลี้ยงชีพ และประกันบำนาญ</p>
        <Link href="/calculate" className="primary">ลองคำนวณด้วยตัวเลขของคุณ</Link>
      </section>

      <section className="stack">
        <h2>เตรียมอะไรก่อนเริ่ม</h2>
        <ul>
          <li>หนังสือรับรอง 50 ทวิ จากนายจ้าง หรือสลิปเงินเดือน</li>
          <li>จำนวนบุตรและบิดามารดาที่คุณดูแล</li>
          <li>หลักฐานเบี้ยประกัน ดอกเบี้ยบ้าน และเงินบริจาค (ถ้ามี)</li>
        </ul>
      </section>
    </>
  );
}
