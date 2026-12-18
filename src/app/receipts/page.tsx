export default function Receipts() {
  return (
    <>
      <h1>ใบเสร็จ</h1>
      <p>ขั้นที่ 2: อัปโหลดหรือถ่ายรูป → OCR → ตรวจและแก้ → บันทึกในเครื่อง</p>
      <input type="file" accept="image/*" capture="environment" disabled />
      <p>(ยังไม่เปิดใช้งาน)</p>
    </>
  );
}
