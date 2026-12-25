// กรอบที่ทุกหน้าใช้ร่วมกัน: แถบหัว เมนู และข้อความเตือนด้านล่าง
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
            <Link href="/" className="brand">
              <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
                <rect width="34" height="34" rx="10" fill="#2bdcd4" />
                <path d="M11 9h12v17l-3-2-3 2-3-2-3 2z" fill="#fff" />
                <path d="M14 14h6M14 18h6" stroke="#0f766e" strokeWidth="1.8" />
              </svg>
              ภาษีง่ายๆ
            </Link>
            <nav>
              <Link href="/">หน้าหลัก</Link>
              <Link href="/learn">ความรู้</Link>
              <Link href="/calculate">คำนวณภาษี</Link>
              <Link href="/receipts">ใบเสร็จ</Link>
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
