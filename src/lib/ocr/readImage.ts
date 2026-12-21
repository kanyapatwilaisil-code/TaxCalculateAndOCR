// ขั้นที่ 2: อ่านข้อความจากรูปใบเสร็จด้วย Tesseract.js (ภาษาไทย + อังกฤษ)
// รูปถูกประมวลผลในเบราว์เซอร์ของผู้ใช้ ไม่ถูกส่งไปที่ไหน
// หมายเหตุ: ครั้งแรกเบราว์เซอร์ต้องดาวน์โหลดตัวอ่าน OCR และข้อมูลภาษาจาก CDN (ใช้เวลาสักครู่ แล้วจะถูกเก็บไว้ใช้ซ้ำ)

/** ปรับภาพให้อ่านง่ายขึ้น: ย่อ/ขยายให้ด้านยาวราว 2,200 พิกเซล และทำเป็นขาวดำเพิ่มความคมชัด
 *  ภาพเล็กเกินไปทำให้ OCR สับสนตัวเลข (เช่น 0 กับ 6) ส่วนภาพจากกล้องมือถือที่ใหญ่เกินไปทำให้ช้า */
async function prepare(image: File): Promise<HTMLCanvasElement | File> {
  try {
    const bitmap = await createImageBitmap(image);
    const scale = Math.min(Math.max(2200 / Math.max(bitmap.width, bitmap.height), 0.25), 3);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return image;
    ctx.filter = "grayscale(1) contrast(1.3)";
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas;
  } catch {
    return image; // เบราว์เซอร์เปิดรูปไม่ได้ ก็ส่งไฟล์เดิมให้ OCR
  }
}

export async function readImage(image: File, onProgress: (percent: number, status: string) => void): Promise<string> {
  const { createWorker } = await import("tesseract.js"); // โหลดเมื่อใช้งานจริงเท่านั้น เพื่อให้หน้าเว็บอื่นเปิดเร็ว
  const worker = await createWorker(["tha", "eng"], 1, {
    logger: (m: { status: string; progress: number }) => onProgress(Math.round(m.progress * 100), m.status),
  });
  try {
    const { data } = await worker.recognize(await prepare(image));
    return data.text;
  } finally {
    await worker.terminate();
  }
}
