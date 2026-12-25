// หน้าความรู้: อธิบายว่าลดหย่อนภาษีคืออะไร และมีอะไรบ้าง สำหรับคนที่ไม่มีพื้นฐาน
import Link from "next/link";
import { calculateTax, EMPTY_INPUT } from "@/lib/tax/calculate";
import { BRACKETS, TAX_YEAR } from "@/lib/tax/constants2569";
import { FUNDS, GROUPS, INSURANCE, NOT_DEDUCTIBLE, type Product } from "./content";

export const metadata = { title: "ลดหย่อนภาษีมีอะไรบ้าง | ภาษีง่ายๆ" };

const baht = (n: number) => n.toLocaleString("en-US");

// ตัวอย่างคำนวณจากสูตรจริงของเว็บ ตัวเลขจึงเปลี่ยนตามเมื่อแก้ค่าคงที่
const SALARY = 600_000;
const PREMIUM = 50_000;
const before = calculateTax({ ...EMPTY_INPUT, annualSalary: SALARY });
const after = calculateTax({ ...EMPTY_INPUT, annualSalary: SALARY, lifeInsurance: PREMIUM });

const SECTIONS = [
  ...GROUPS.map((g) => ({ id: g.id, title: g.title })),
  { id: "insurance", title: "ประกัน" },
  { id: "funds", title: "กองทุน" },
  { id: "not", title: "อะไรลดหย่อนไม่ได้" },
];

const Tag = ({ on }: { on: boolean }) => <span className={on ? "tag" : "tag off"}>{on ? "คำนวณในเว็บนี้ได้" : "ยังไม่มีในเครื่องคำนวณ"}</span>;

function Products({ items }: { items: Product[] }) {
  return (
    <div className="cards">
      {items.map((p) => (
        <article key={p.name} className="card stack tight">
          <h3>{p.name}</h3>
          <p>{p.what}</p>
          <p className="eg"><strong>ลดหย่อนได้:</strong> {p.max}</p>
          <ul className="small">{p.rules.map((r) => <li key={r}>{r}</li>)}</ul>
          <Tag on={p.inCalc} />
        </article>
      ))}
    </div>
  );
}

export default function Learn() {
  return (
    <>
      <h1>ลดหย่อนภาษีมีอะไรบ้าง</h1>
      <p>สรุปแบบอ่านง่ายสำหรับมือใหม่ ใช้กับรายได้ปี {TAX_YEAR} ที่ยื่นต้นปี {TAX_YEAR + 1} ส่วนใหญ่ต้องจ่ายหรือซื้อภายใน 31 ธันวาคม {TAX_YEAR}</p>

      <section className="card stack">
        <h2>ลดหย่อนคืออะไร</h2>
        <p>คือยอดที่กฎหมายให้หักออกจากรายได้ก่อนคิดภาษี รายได้ที่เอาไปคิดภาษีจึงน้อยลง และภาษีก็น้อยลงตาม</p>
        <p><strong>ลดหย่อน 50,000 บาท ไม่ได้แปลว่าได้เงินคืน 50,000 บาท</strong> จะประหยัดได้เท่าไรขึ้นอยู่กับอัตราภาษีของคุณ</p>
        <p className="eg">
          <strong>ตัวอย่าง:</strong> เงินเดือนเดือนละ {baht(SALARY / 12)} บาท ไม่มีลดหย่อนอื่น เสียภาษี {baht(before.tax)} บาท
          ถ้าจ่ายเบี้ยประกันชีวิต {baht(PREMIUM)} บาท ภาษีเหลือ {baht(after.tax)} บาท ประหยัดได้ {baht(before.tax - after.tax)} บาท
        </p>
        <h3>จ่ายค่าลดหย่อน 10,000 บาท ประหยัดภาษีได้เท่าไร</h3>
        <table className="rates">
          <thead><tr><th scope="col">อัตราภาษีขั้นสูงสุดของคุณ</th><th scope="col">ประหยัดได้ไม่เกิน</th></tr></thead>
          <tbody>
            {BRACKETS.map((b) => (
              <tr key={b.upTo}><td>{b.rate === 0 ? "ไม่ต้องเสียภาษี" : `${Math.round(b.rate * 100)}%`}</td><td>{baht(Math.round(10_000 * b.rate))} บาท</td></tr>
            ))}
          </tbody>
        </table>
        <p className="small muted">ถ้ารายได้ยังไม่ถึงเกณฑ์เสียภาษี การซื้อประกันหรือกองทุนเพิ่มจะไม่ช่วยลดภาษีเลย</p>
      </section>

      <nav className="jump" aria-label="หัวข้อในหน้านี้">
        {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}
      </nav>

      {GROUPS.map((g) => (
        <section key={g.id} id={g.id} className="card stack">
          <h2>{g.title}</h2>
          <p className="muted">{g.intro}</p>
          {g.items.map((i) => (
            <div key={i.name} className="allowance">
              <h3>{i.name}</h3>
              <strong>{i.max}</strong>
              <p>{i.text}</p>
              <Tag on={i.inCalc} />
            </div>
          ))}
          {g.id === "donate" && <p className="small muted">ปี {TAX_YEAR} หลายแห่งต้องบริจาคผ่านระบบ e-Donation จึงจะใช้สิทธิได้ ให้แจ้งเลขบัตรประชาชนตอนบริจาคและถามผู้รับก่อนทุกครั้ง</p>}
        </section>
      ))}

      <section id="insurance" className="stack">
        <h2>ซื้อประกัน ลดหย่อนอย่างไร</h2>
        <p>ใช้ยอดเบี้ยที่จ่ายจริงในปีนั้นมาหัก แต่ไม่เกินเพดานของแต่ละแบบ และต้องแจ้งบริษัทประกันว่าต้องการใช้สิทธิลดหย่อน บริษัทจะส่งข้อมูลให้กรมสรรพากร</p>
        <Products items={INSURANCE} />
      </section>

      <section id="funds" className="stack">
        <h2>ซื้อกองทุน ลดหย่อนอย่างไร</h2>
        <p>ใช้ยอดเงินที่ซื้อในปีนั้นมาหัก แลกกับการต้องถือไว้ตามเวลาที่กำหนด ตอนซื้อ RMF หรือ Thai ESG ต้องแจ้งบริษัทกองทุนว่าต้องการใช้สิทธิลดหย่อน</p>
        <Products items={FUNDS} />
        <div className="card stack tight">
          <h3>เพดานกลุ่มเกษียณ 500,000 บาท คืออะไร</h3>
          <p>RMF กองทุนสำรองเลี้ยงชีพ กบข. กอช. และประกันบำนาญ ใช้เพดานร่วมกัน รวมทุกอย่างแล้วต้องไม่เกิน 500,000 บาทต่อปี</p>
          <p className="eg"><strong>ตัวอย่าง:</strong> จ่ายกองทุนสำรองเลี้ยงชีพไปแล้ว 100,000 บาท กลุ่มนี้เหลือสิทธิอีกไม่เกิน 400,000 บาท</p>
        </div>
        <div className="card stack tight">
          <h3>ก่อนซื้อควรรู้</h3>
          <ul>
            <li>กองทุนมีความเสี่ยง มูลค่าอาจลดลงต่ำกว่าเงินที่ลงทุน</li>
            <li>ขายก่อนครบเงื่อนไข ต้องคืนภาษีที่เคยลดไป และอาจมีเงินเพิ่ม</li>
            <li>ซื้อเกินเพดาน ส่วนที่เกินไม่ได้ลดหย่อน</li>
            <li>เงินจะติดอยู่หลายปี ควรมีเงินสำรองใช้จ่ายก่อน</li>
          </ul>
        </div>
      </section>

      <section id="not" className="card stack">
        <h2>อะไรลดหย่อนไม่ได้</h2>
        <ul>{NOT_DEDUCTIBLE.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      <section className="card stack">
        <h2>เริ่มใช้สิทธิของคุณ</h2>
        <ol className="list">
          <li>ดูว่าคุณมีรายการไหนอยู่แล้ว เช่น ประกันสังคม พ่อแม่ ดอกเบี้ยบ้าน</li>
          <li>เก็บใบเสร็จหรือหนังสือรับรองของแต่ละรายการ</li>
          <li>ลองคำนวณว่าต้องเสียภาษีเท่าไร ก่อนตัดสินใจซื้ออะไรเพิ่ม</li>
        </ol>
        <div className="buttons">
          <Link href="/calculate" className="primary">ลองคำนวณภาษี</Link>
          <Link href="/receipts" className="secondary">เก็บใบเสร็จลดหย่อน</Link>
        </div>
      </section>

      <p className="small muted">
        หน้านี้เป็นความรู้ทั่วไป ไม่ใช่คำแนะนำการลงทุนหรือการซื้อประกัน และรวมเฉพาะรายการที่พบบ่อย ข้อมูลตรวจเมื่อ 25 ธันวาคม 2569 อ้างอิงหลักจาก{" "}
        <a href="https://www.rd.go.th/fileadmin/tax_pdf/pit/2568/Ins91_241268.pdf" target="_blank" rel="noreferrer">คู่มือ ภ.ง.ด.91 ปีภาษี 2568 ของกรมสรรพากร</a>{" "}
        ส่วนโซลาร์รูฟท็อป SSF และ e-Donation อ้างอิงจากบทความข่าวและธนาคาร โปรดตรวจเงื่อนไขล่าสุดที่กรมสรรพากรก่อนใช้สิทธิจริง
      </p>
    </>
  );
}
