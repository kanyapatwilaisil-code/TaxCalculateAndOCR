// หน้าหลัก: อธิบายว่าเว็บทำอะไรได้ และพาไปหน้าคำนวณ
import Link from "next/link";
import { calculateTax, EMPTY_INPUT } from "@/lib/tax/calculate";
import { BRACKETS } from "@/lib/tax/constants2569";
import HeroArt from "./HeroArt";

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
  { href: "/receipts", title: "ถ่ายรูปใบเสร็จลดหย่อน", text: "เบี้ยประกัน ดอกเบี้ยบ้าน เงินบริจาค ระบบอ่านยอดเงิน วันที่ และเลขผู้เสียภาษีให้คุณตรวจ" },
  { href: "/calculate", title: "กรอกทีละขั้น", text: "ไม่ต้องรู้ศัพท์ภาษี เห็นยอดภาษีเปลี่ยนทันที" },
  { href: "/result", title: "ดูผลและเตรียมยื่น", text: "รู้ว่าต้องจ่ายเพิ่มหรือได้คืน พร้อมรายการเอกสาร" },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>ง่าย · ครบ · ปลอดภัย</h1>
          <p>คำนวณภาษีเงินได้บุคคลธรรมดาสำหรับมือใหม่ ถ่ายรูปใบเสร็จลดหย่อน กรอกทีละขั้น แล้วรู้ผลทันที</p>
          <p>“ยื่นภาษีครั้งแรก ก็คำนวณเองได้”</p>
          <div className="buttons">
            <Link href="/calculate" className="primary">เริ่มคำนวณภาษี</Link>
            <Link href="/receipts" className="secondary">สแกนใบเสร็จลดหย่อน</Link>
          </div>
          <p className="muted small">ไม่ต้องสมัครสมาชิก ข้อมูลไม่ถูกส่งออกจากเครื่องของคุณ</p>
        </div>
        <HeroArt />
      </section>

      <section className="features" aria-label="เว็บนี้ช่วยอะไรได้บ้าง">
        {FEATURES.map((f, i) => (
          <Link key={f.href} href={f.href} className="card">
            <span className="num" aria-hidden>{i + 1}</span>
            <div>
              <h3>{f.title}</h3>
              <p className="small muted">{f.text}</p>
            </div>
          </Link>
        ))}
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
        <p className="small muted">ตัวเลขอ้างอิงคู่มือ ภ.ง.ด.91 ของกรมสรรพากร ยังไม่ครอบคลุมบางรายการ เช่น กบข. โซลาร์รูฟท็อป และเงินบริจาคที่นับ 2 เท่า</p>
        <div className="buttons">
          <Link href="/calculate" className="primary">ลองคำนวณด้วยตัวเลขของคุณ</Link>
          <Link href="/learn" className="secondary">ดูว่าลดหย่อนอะไรได้บ้าง</Link>
        </div>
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
