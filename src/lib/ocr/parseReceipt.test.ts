import { describe, expect, it } from "vitest";
import { isValidTaxId, parseReceipt } from "./parseReceipt";

describe("isValidTaxId", () => {
  it("ยอมรับเลขที่ตัวเลขตรวจสอบถูกต้อง", () => {
    expect(isValidTaxId("0105536000003")).toBe(true);
    expect(isValidTaxId("1101700230678")).toBe(true);
  });
  it("ปฏิเสธเลขที่ไม่ครบ 13 หลัก", () => {
    expect(isValidTaxId("123")).toBe(false);
  });
});

describe("parseReceipt: วันที่", () => {
  it("อ่านปี พ.ศ. แบบ วว/ดด/พศ แล้วเก็บเป็น ค.ศ.", () => {
    expect(parseReceipt("วันที่ 05/03/2568").date).toBe("2025-03-05");
  });
  it("อ่านปี ค.ศ.", () => {
    expect(parseReceipt("Date: 05-03-2025").date).toBe("2025-03-05");
  });
  it("อ่านปี 2 หลักแบบ พ.ศ. และ ค.ศ.", () => {
    expect(parseReceipt("12/01/68").date).toBe("2025-01-12");
    expect(parseReceipt("12/01/25").date).toBe("2025-01-12");
  });
  it("อ่านเดือนเป็นตัวอักษรไทย", () => {
    expect(parseReceipt("5 มีนาคม 2568").date).toBe("2025-03-05");
    expect(parseReceipt("5 ม.ค. 68").date).toBe("2025-01-05");
  });
  it("ชื่อเดือนที่ OCR อ่านเพี้ยนหนึ่งตัวอักษร", () => {
    expect(parseReceipt("วันที่: 15 มทราคม 2030").date).toBe("2030-01-15");
  });
  it("ซ่อมวันที่ที่ OCR อ่านเลขสลับ (05 -> 65) และบอกว่าเดา", () => {
    expect(parseReceipt("วันที่ 65/03/2569")).toMatchObject({ date: "2026-03-05", dateGuessed: true });
    expect(parseReceipt("วันที่ 15/63/2569")).toMatchObject({ date: "2026-03-15", dateGuessed: true });
  });
  it("วันที่ที่อ่านได้ตรงๆ ไม่ถูกมองว่าเดา", () => {
    expect(parseReceipt("05/03/2569").dateGuessed).toBe(false);
  });
  it("ไม่เดาเมื่อซ่อมไม่ได้หรือเพี้ยนทั้งวันและเดือน", () => {
    expect(parseReceipt("99/99/2569").date).toBeNull();
    expect(parseReceipt("60/03/2569").date).toBeNull(); // แก้ทีละหลักแล้วไม่มีค่าที่เป็นวันที่ได้
  });
  it("อ่านเลขไทย", () => {
    expect(parseReceipt("๐๕/๐๓/๒๕๖๘").date).toBe("2025-03-05");
  });
  it("ปฏิเสธวันที่ที่ไม่มีอยู่จริง", () => {
    expect(parseReceipt("31/02/2568").date).toBeNull();
    expect(parseReceipt("99/99/2568").date).toBeNull();
  });
});

describe("parseReceipt: เลขผู้เสียภาษี", () => {
  it("เจอเลข 13 หลักที่ถูกต้อง แม้มีขีดและเว้นวรรค", () => {
    expect(parseReceipt("เลขประจำตัวผู้เสียภาษี 1-1017-00230-67-8").taxId).toBe("1101700230678");
    expect(parseReceipt("Tax ID 1 1017 00230 67 8").taxId).toBe("1101700230678");
  });
  it("ข้ามเลข 13 หลักที่ตัวเลขตรวจสอบผิด", () => {
    expect(parseReceipt("TAX 1234567890123").taxId).toBeNull();
  });
  it("เลือกเลขที่ถูกต้องเมื่อมีหลายชุด", () => {
    expect(parseReceipt("0000000000000\n1101700230678").taxId).toBe("1101700230678");
  });
});

describe("parseReceipt: ยอดเงิน", () => {
  it("ใช้ยอดรวมทั้งสิ้น ไม่ใช่ราคาสินค้าหรือ VAT", () => {
    const text = "ข้าวมันไก่ 50.00\nน้ำ 20.00\nรวมเงิน 70.00\nVAT 7% 4.58\nรวมทั้งสิ้น 74.58";
    expect(parseReceipt(text).total).toBe(74.58);
  });
  it("อ่านจุลภาคหลักพัน", () => {
    expect(parseReceipt("Grand Total 12,345.50").total).toBe(12345.5);
  });
  it("ทนต่อช่องว่างที่ OCR แทรกในคำภาษาไทย", () => {
    expect(parseReceipt("ร ว ม ทั้ง ส ิ้ น 1,200.00").total).toBe(1200);
  });
  it("ตัวเลขอยู่บรรทัดถัดไป", () => {
    expect(parseReceipt("ยอดสุทธิ\n350.00").total).toBe(350);
  });
  it("ไม่เอาเงินทอนหรือเงินสดที่รับมา", () => {
    expect(parseReceipt("รวมทั้งสิ้น 85.00\nเงินสด 100.00\nเงินทอน 15.00").total).toBe(85);
  });
  it("ไม่มีคำบอกยอด ใช้จำนวนเงินที่มากที่สุด", () => {
    expect(parseReceipt("กาแฟ 65.00\nขนม 45.00").total).toBe(65);
  });
  it("OCR อ่านจุลภาคเป็นจุด และท้ายตัวเลขเป็น .-", () => {
    expect(parseReceipt("จำนวนเงินรวมทั้งสิ้น (บาท) 20.000.-").total).toBe(20000);
    expect(parseReceipt("จำนวนเงินรวมทั้งสิ้น (บาท) 20,000.-").total).toBe(20000);
    expect(parseReceipt("รวมทั้งสิ้น 1.234,50").total).toBe(1234.5);
  });
  it("ใบเสร็จรับเงินแบบตาราง (ตัวอย่างจากผู้ใช้)", () => {
    const text = [
      "เลขที่ 000000001", "วันที่ 15 มกราคม 2030", "โทร +123-456-7890",
      "1 Project โปรโมท สินค้าใหม่ 1 20.000.- 20.000.-",
      "ราคารวมสินค้า (บาท) 20.000.-", "อื่นๆ 0.-", "จำนวนเงินรวมทั้งสิ้น (บาท) 20.000.-",
      "เงินสด ชำระวันที่ 15/01/2030 ยอด 21,400 บาท",
    ].join("\n");
    expect(parseReceipt(text)).toMatchObject({ total: 20000, date: "2030-01-15" });
  });
  it("ยอดที่เขียนว่า N บาท", () => {
    expect(parseReceipt("ชำระ 21,400 บาท").total).toBe(21400);
  });
  it("ไม่เอาเบอร์โทรหรือเลขที่เอกสารเป็นยอด", () => {
    expect(parseReceipt("โทร 0812345678\nเลขที่ 000000001").total).toBeNull();
  });
  it("ไม่พบอะไรเลยได้ null", () => {
    expect(parseReceipt("").total).toBeNull();
  });
});
