// กรอบที่ทุกหน้าใช้ร่วมกัน: เมนูด้านบน และข้อความเตือนด้านล่าง
import Link from "next/link";
import "./globals.css";

export const metadata = { title: "คำนวณภาษีเงินได้บุคคลธรรมดา" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>
        <nav>
          <Link href="/">คำนวณภาษี</Link>
          <Link href="/receipts">ใบเสร็จ</Link>
          <Link href="/summary">สรุป</Link>
        </nav>
        <main>{children}</main>
        <footer>เครื่องมือช่วยประมาณเบื้องต้น ไม่ใช่คำแนะนำทางภาษีอย่างเป็นทางการ</footer>
      </body>
    </html>
  );
}
