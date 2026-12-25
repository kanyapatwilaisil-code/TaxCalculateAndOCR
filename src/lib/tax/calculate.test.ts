import { describe, expect, it } from "vitest";
import { calculateTax, EMPTY_INPUT, taxFromNetIncome } from "./calculate";

describe("อัตราขั้นบันได", () => {
  // ตัวเลข "ภาษีสะสมสูงสุดของขั้น" จากตารางที่ 1 ในคู่มือ ภ.ง.ด.91 ของกรมสรรพากร
  it.each([
    [150_000, 0], [300_000, 7_500], [500_000, 27_500], [750_000, 65_000],
    [1_000_000, 115_000], [2_000_000, 365_000], [5_000_000, 1_265_000],
    [6_000_000, 1_615_000],
  ])("เงินได้สุทธิ %i ภาษี %i", (net, tax) => {
    expect(taxFromNetIncome(net)).toBe(tax);
  });
});

// กรณีด้านล่างคำนวณมือเอง ไม่ใช่ตัวอย่างของกรมสรรพากร
describe("คำนวณจากเงินเดือน", () => {
  it("เงินเดือน 600,000 + โบนัส 50,000 + ประกันสังคม", () => {
    const r = calculateTax({ ...EMPTY_INPUT, annualSalary: 600_000, bonus: 50_000, socialSecurity: 10_500, withheld: 30_000 });
    expect(r.expense).toBe(100_000);
    expect(r.netIncome).toBe(479_500); // 650,000 - 100,000 - 60,000 - 10,500
    expect(r.tax).toBe(25_450); // 7,500 + 179,500 x 10%
    expect(r.balance).toBe(-4_550); // ได้คืน
  });

  it("ตัดยอดที่เกินเพดาน", () => {
    const r = calculateTax({ ...EMPTY_INPUT, annualSalary: 1_000_000, socialSecurity: 99_999, lifeInsurance: 90_000, healthInsurance: 50_000, homeInterest: 200_000 });
    expect(r.allowances).toBe(60_000 + 10_500 + 100_000 + 100_000);
  });

  it("เงินบริจาคไม่เกิน 10% ของเงินได้หลังหักรายการอื่น", () => {
    const r = calculateTax({ ...EMPTY_INPUT, annualSalary: 500_000, donation: 100_000 });
    expect(r.netIncome).toBe(306_000); // 340,000 - 34,000
  });

  it("บุตรสองคน คนที่สองเกิดตั้งแต่ปี 2561", () => {
    const r = calculateTax({ ...EMPTY_INPUT, annualSalary: 500_000, children: 2, childrenExtra: 1 });
    expect(r.allowances).toBe(60_000 + 90_000);
  });

  it("คู่สมรสมีเงินได้ หักบิดามารดาได้แค่ของตนเอง 2 คน", () => {
    const r = calculateTax({ ...EMPTY_INPUT, annualSalary: 500_000, parents: 4 });
    expect(r.allowances).toBe(60_000 + 60_000);
  });

  it("รายได้น้อยและค่าติดลบ ไม่เสียภาษี", () => {
    expect(calculateTax({ ...EMPTY_INPUT, annualSalary: 200_000, bonus: -5 }).tax).toBe(0);
  });
});

describe("แจกแจงรายการ (หน้าสรุปผล)", () => {
  const r = calculateTax({ ...EMPTY_INPUT, annualSalary: 600_000, socialSecurity: 10_500, lifeInsurance: 30_000, donation: 1_000 });

  it("รายการลดหย่อนรวมกันเท่ากับยอดลดหย่อนทั้งหมด", () => {
    expect(r.allowanceItems.reduce((sum, i) => sum + i.amount, 0)).toBe(r.allowances);
    expect(r.allowanceItems.map((i) => i.label)).toEqual(["ส่วนตัว", "ประกันสังคม", "ประกันชีวิตและประกันสุขภาพ", "เงินบริจาค"]);
  });
  it("ภาษีรายขั้นรวมกันเท่ากับภาษีทั้งปี", () => {
    expect(r.brackets.reduce((sum, b) => sum + b.tax, 0)).toBeCloseTo(r.tax, 2);
    expect(r.brackets.reduce((sum, b) => sum + b.amount, 0)).toBeCloseTo(r.netIncome, 2);
  });
  it("เงินได้สุทธิไม่เกิน 150,000 อยู่ขั้นยกเว้น ภาษีเป็น 0", () => {
    const { brackets } = calculateTax({ ...EMPTY_INPUT, annualSalary: 200_000 });
    expect(brackets).toHaveLength(1);
    expect(brackets[0]).toMatchObject({ rate: 0, tax: 0 });
  });
});

describe("กองทุนและประกันเพิ่มเติม", () => {
  const amounts = (input: Partial<typeof EMPTY_INPUT>) =>
    Object.fromEntries(calculateTax({ ...EMPTY_INPUT, ...input }).allowanceItems.map((i) => [i.label, i.amount]));

  it("ตัดตามเพดานของแต่ละรายการ", () => {
    const a = amounts({ annualSalary: 600_000, bonus: 100_000, pvd: 200_000, nsf: 50_000, rmf: 999_999, thaiEsg: 999_999, parentsHealth: 20_000 });
    expect(a).toMatchObject({
      กองทุนสำรองเลี้ยงชีพ: 90_000, // 15% ของ 600,000 ไม่รวมโบนัส
      "กองทุนการออมแห่งชาติ (กอช.)": 30_000,
      RMF: 210_000, // 30% ของ 700,000
      "Thai ESG": 210_000,
      ประกันสุขภาพบิดามารดา: 15_000,
    });
  });

  it("กลุ่มเกษียณรวมไม่เกิน 500,000 แต่ Thai ESG แยกต่างหาก", () => {
    const a = amounts({ annualSalary: 3_000_000, lifeInsurance: 100_000, pvd: 300_000, pensionInsurance: 200_000, rmf: 500_000, thaiEsg: 500_000 });
    expect(a.กองทุนสำรองเลี้ยงชีพ + a.ประกันบำนาญ).toBe(500_000);
    expect(a.RMF).toBeUndefined(); // สิทธิเต็มแล้ว
    expect(a["Thai ESG"]).toBe(300_000);
  });

  it("ประกันบำนาญเติมเพดานประกันชีวิตที่เหลือก่อน", () => {
    expect(amounts({ annualSalary: 600_000, lifeInsurance: 40_000, pensionInsurance: 300_000 }).ประกันบำนาญ).toBe(60_000 + 90_000);
    expect(amounts({ annualSalary: 600_000, lifeInsurance: 100_000, pensionInsurance: 300_000 }).ประกันบำนาญ).toBe(90_000);
  });

  it("ภาษีลดลงตามจริง และเงินบริจาคคิดหลังหักกองทุน", () => {
    const r = calculateTax({ ...EMPTY_INPUT, annualSalary: 600_000, rmf: 50_000, thaiEsg: 50_000, donation: 100_000 });
    expect(r.netIncome).toBe(306_000); // (600,000 - 100,000 - 60,000 - 100,000) x 90%
    expect(r.tax).toBe(8_100);
  });
});
