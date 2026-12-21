// กรอบที่ทุกหน้าใช้ร่วมกัน: แถบหัวสีน้ำเงิน เมนู และข้อความเตือนด้านล่าง
import Link from "next/link";
import { Mitr } from "next/font/google";
import "./globals.css";

// next/font ดาวน์โหลดฟอนต์ตอน build แล้วเสิร์ฟจากเว็บเราเอง ผู้ใช้จึงไม่ต้องติดต่อ Google
const font = Mitr({ subsets: ["thai", "latin"], weight: ["300", "400", "500", "600"] });

export const metadata = { title: "คำนวณภาษีสำหรับมือใหม่" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className={font.className}>
        <header>
          <div className="wrap bar">
            <Link href="/" className="brand">ภาษีง่ายๆ</Link>
            <nav>
              <Link href="/">หน้าหลัก</Link>
              <Link href="/calculate">คำนวณภาษี</Link>
              <Link href="/receipts">ใบเสร็จ</Link>
              <Link href="/summary">สรุป</Link>
              <Link href="/result">ผลภาษี</Link>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="wrap">
          เป็นการประมาณเบื้องต้น ไม่ใช่คำแนะนำทางภาษีอย่างเป็นทางการ ตัวเลขอ้างอิงคู่มือกรมสรรพากรปีภาษี 2568
        </footer>
      </body>
    </html>
  );
}
