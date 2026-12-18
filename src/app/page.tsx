// หน้าหลัก: อธิบายว่าเว็บทำอะไรได้ และพาไปหน้าคำนวณ
import Link from "next/link";

const FEATURES = [
  { ready: true, title: "คำนวณภาษีจากเงินเดือน", text: "ใส่เงินเดือน โบนัส และค่าลดหย่อน เห็นภาษีที่ต้องจ่ายหรือได้คืนทันที" },
  { ready: false, title: "อ่านใบเสร็จจากรูป", text: "ถ่ายรูปหรืออัปโหลดใบเสร็จ ระบบจะดึงยอดเงิน วันที่ และเลขผู้เสียภาษีให้คุณตรวจ" },
  { ready: false, title: "สรุปรายจ่ายและสิทธิลดหย่อน", text: "ดูรายจ่ายแต่ละเดือนตามหมวด และรู้ว่ารายการไหนอาจนำไปลดหย่อนได้" },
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
