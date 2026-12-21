// ขั้นที่ 2: แปลงข้อความจาก Tesseract.js เป็นยอดเงิน วันที่ เลขผู้เสียภาษี
// ฟังก์ชันในไฟล์นี้เป็น "ฟังก์ชันล้วน" (ใส่ข้อความเข้า ได้ผลลัพธ์ออก) จึงเทสต์ง่าย
// ผลที่ได้เป็นแค่ "คำแนะนำ" ผู้ใช้ต้องตรวจและแก้เองเสมอ เพราะ OCR ไม่แม่นทุกใบ

/** date เป็น ค.ศ. รูปแบบ YYYY-MM-DD (แสดงเป็น พ.ศ. ตอนโชว์ผู้ใช้) */
export type ReceiptFields = { total: number | null; date: string | null; taxId: string | null };

const THAI_DIGITS = "๐๑๒๓๔๕๖๗๘๙";
const toArabic = (text: string) => text.replace(/[๐-๙]/g, (d) => String(THAI_DIGITS.indexOf(d)));

/** ตรวจเลขประจำตัว 13 หลักด้วยตัวเลขตรวจสอบ (หลักสุดท้าย) */
export function isValidTaxId(id: string): boolean {
  if (!/^\d{13}$/.test(id)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(id[i]) * (13 - i);
  return (11 - (sum % 11)) % 10 === Number(id[12]);
}

function findTaxId(text: string): string | null {
  // เลข 13 หลักที่อาจมีขีดหรือเว้นวรรคคั่น เช่น 1-1017-00230-67-3
  const candidates = text.match(/\d(?:[\s-]?\d){12}/g) ?? [];
  for (const c of candidates) {
    const id = c.replace(/\D/g, "");
    if (id.length === 13 && isValidTaxId(id)) return id;
  }
  return null;
}

const MONTHS: [string, number][] = [
  ["มกราคม", 1], ["กุมภาพันธ์", 2], ["มีนาคม", 3], ["เมษายน", 4], ["พฤษภาคม", 5], ["มิถุนายน", 6],
  ["กรกฎาคม", 7], ["สิงหาคม", 8], ["กันยายน", 9], ["ตุลาคม", 10], ["พฤศจิกายน", 11], ["ธันวาคม", 12],
  ["ม.ค.", 1], ["ก.พ.", 2], ["มี.ค.", 3], ["เม.ย.", 4], ["พ.ค.", 5], ["มิ.ย.", 6],
  ["ก.ค.", 7], ["ส.ค.", 8], ["ก.ย.", 9], ["ต.ค.", 10], ["พ.ย.", 11], ["ธ.ค.", 12],
];

/** ปี 4 หลักมากกว่า 2400 ถือเป็น พ.ศ.; ปี 2 หลัก 43–99 เป็น พ.ศ. 25xx, 00–42 เป็น ค.ศ. 20xx */
function toCommonEra(year: number): number {
  if (year < 100) return year >= 43 ? 2500 + year - 543 : 2000 + year;
  return year > 2400 ? year - 543 : year;
}

function makeDate(day: number, month: number, rawYear: number): string | null {
  const year = toCommonEra(rawYear);
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;
  if (year < 2000 || year > 2100) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** จำนวนตัวอักษรที่ต่างกัน (ใช้จับชื่อเดือนที่ OCR อ่านเพี้ยน เช่น มทราคม = มกราคม) */
function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

/** หาเดือนที่ใกล้เคียงที่สุด (ต่างได้ 1 ตัวอักษร) จากคำที่ OCR อ่านได้ */
function fuzzyMonth(word: string): number | null {
  if (word.length < 5) return null; // คำสั้นเกินไปจะเดาผิดง่าย
  const full = MONTHS.filter(([name]) => !name.includes("."));
  const best = full.map(([name, month]) => [editDistance(word, name), month] as const).sort((a, b) => a[0] - b[0])[0];
  return best[0] <= 1 ? best[1] : null;
}

function findDate(text: string): string | null {
  for (const m of text.matchAll(/(\d{1,2})\s*[/\-.]\s*(\d{1,2})\s*[/\-.]\s*(\d{4}|\d{2})(?!\d)/g)) {
    const date = makeDate(Number(m[1]), Number(m[2]), Number(m[3]));
    if (date) return date;
  }
  for (const [name, month] of MONTHS) {
    const pattern = new RegExp(`(\\d{1,2})\\s*${name.replace(/\./g, "\\.")}\\s*(\\d{4}|\\d{2})(?!\\d)`);
    const m = text.match(pattern);
    if (m) {
      const date = makeDate(Number(m[1]), month, Number(m[2]));
      if (date) return date;
    }
  }
  // ชื่อเดือนที่ OCR อ่านเพี้ยนไปหนึ่งตัวอักษร เช่น "15 มทราคม 2030"
  for (const m of text.matchAll(/(\d{1,2})\s*([ก-๙]{5,12})\s*(\d{4})(?!\d)/g)) {
    const month = fuzzyMonth(m[2]);
    const date = month === null ? null : makeDate(Number(m[1]), month, Number(m[3]));
    if (date) return date;
  }
  return null;
}

// จำนวนเงินที่พบบ่อยในใบเสร็จไทย: 1,200.00 / 20,000.-  / 20.000.- (OCR มักอ่านจุลภาคเป็นจุด) / 21,400 บาท
// ต้องมีอย่างน้อยหนึ่งอย่าง: หลักพันคั่นด้วย , หรือ . / ทศนิยม 2 ตำแหน่ง / ท้าย .- / ตามด้วยคำว่าบาท
// เพื่อไม่เก็บเลขอื่นอย่างจำนวนชิ้น เบอร์โทร เลขที่เอกสาร มาเป็นยอดเงิน
const AMOUNT =
  /(?<!\d)(?:\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2}|[.,][-=])?|\d+(?:[.,]\d{2}|[.,][-=])|\d+(?=\s*บาท))(?!\d)/g;

function toNumber(token: string): number {
  const t = token.replace(/[.,][-=]$/, ""); // ตัด ".-" ท้ายตัวเลขออก
  const decimal = t.match(/^(.*\d)[.,](\d{2})$/);
  // ถ้าตัวสุดท้ายหลังจุดมี 2 หลักคือสตางค์ ส่วน 3 หลักคือหลักพัน (ไม่ว่า OCR จะอ่านเป็น , หรือ .)
  if (decimal && !/^\d{1,3}[.,]\d{3}$/.test(t)) return Number(decimal[1].replace(/[.,]/g, "") + "." + decimal[2]);
  return Number(t.replace(/[.,]/g, ""));
}
const amountsIn = (line: string) => (line.match(AMOUNT) ?? []).map(toNumber);

// คำบอกยอดรวม (เทียบหลังตัดช่องว่าง เพราะ OCR มักแทรกช่องว่างกลางคำไทย)
const STRONG = ["รวมทั้งสิ้น", "ทั้งสิ้น", "ยอดสุทธิ", "สุทธิ", "grandtotal", "nettotal", "netamount", "totalamount", "amountdue"];
const MEDIUM = ["รวมเงิน", "ยอดรวม", "total", "รวม"];
const NOT_TOTAL = ["ทอน", "change", "เงินสด", "cash", "รับเงิน", "ส่วนลด", "discount"];
const VAT = ["vat", "ภาษี"];

function findTotal(text: string): number | null {
  const lines = text.split("\n").map((l) => l.trim());
  const strong: number[] = [];
  const medium: number[] = [];
  const all: number[] = [];

  lines.forEach((line, i) => {
    const key = line.replace(/\s+/g, "").toLowerCase();
    const own = amountsIn(line);
    all.push(...own);
    // ถ้าบรรทัดมีแต่คำ ไม่มีตัวเลข ให้ดูบรรทัดถัดไป
    const amounts = own.length > 0 ? own : amountsIn(lines[i + 1] ?? "");
    if (amounts.length === 0 || NOT_TOTAL.some((w) => key.includes(w))) return;
    const value = Math.max(...amounts);
    if (STRONG.some((w) => key.includes(w))) strong.push(value);
    else if (!VAT.some((w) => key.includes(w)) && MEDIUM.some((w) => key.includes(w))) medium.push(value);
  });

  const pick = (list: number[]) => (list.length > 0 ? Math.max(...list) : null);
  return pick(strong) ?? pick(medium) ?? pick(all);
}

export function parseReceipt(rawText: string): ReceiptFields {
  const text = toArabic(rawText);
  return { total: findTotal(text), date: findDate(text), taxId: findTaxId(text) };
}
