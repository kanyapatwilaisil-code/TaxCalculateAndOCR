// ขั้นที่ 2: อ่านข้อความจากรูปใบเสร็จด้วย Tesseract.js (ภาษาไทย + อังกฤษ)
// รูปถูกประมวลผลในเบราว์เซอร์ของผู้ใช้ ไม่ถูกส่งไปที่ไหน
// หมายเหตุ: ครั้งแรกเบราว์เซอร์ต้องดาวน์โหลดตัวอ่าน OCR และข้อมูลภาษาจาก CDN (ใช้เวลาสักครู่ แล้วจะถูกเก็บไว้ใช้ซ้ำ)

export async function readImage(image: File, onProgress: (percent: number, status: string) => void): Promise<string> {
  const { createWorker } = await import("tesseract.js"); // โหลดเมื่อใช้งานจริงเท่านั้น เพื่อให้หน้าเว็บอื่นเปิดเร็ว
  const worker = await createWorker(["tha", "eng"], 1, {
    logger: (m: { status: string; progress: number }) => onProgress(Math.round(m.progress * 100), m.status),
  });
  try {
    const { data } = await worker.recognize(image);
    return data.text;
  } finally {
    await worker.terminate();
  }
}
