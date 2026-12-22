import { describe, expect, it } from "vitest";
import { EMPTY_INPUT } from "../tax/calculate";
import type { Receipt } from "../storage/receipts";
import { deductionKeyFor, applyToInput, matchDeductions } from "./match";

const r = (date: string, total: number, category: string): Receipt => ({ id: date + category, date, total, category, taxId: "", note: "" });

describe("matchDeductions (ปีภาษี 2569 = ค.ศ. 2026)", () => {
  const receipts = [
    r("2026-03-01", 12000, "เบี้ยประกันชีวิต"),
    r("2026-09-01", 8000, "เบี้ยประกันชีวิต"),
    r("2026-05-01", 5000, "เบี้ยประกันสุขภาพ"),
    r("2026-06-01", 40000, "ดอกเบี้ยบ้าน"),
    r("2026-12-31", 1000, "เงินบริจาค"),
    r("2025-12-31", 999, "เงินบริจาค"), // นอกปีภาษี
    r("2026-04-01", 300, "อาหารและเครื่องดื่ม"), // ไม่ใช่หมวดลดหย่อน
  ];
  const m = matchDeductions(receipts, 2569);

  it("รวมยอดแต่ละช่อง", () => {
    expect(m.amounts).toEqual({ lifeInsurance: 20000, healthInsurance: 5000, homeInterest: 40000, donation: 1000 });
  });
  it("แยกใบเสร็จนอกปีภาษีไว้ต่างหาก", () => {
    expect(m.outsideYear).toHaveLength(1);
    expect(m.counted).toHaveLength(5);
  });
  it("applyToInput ใส่เฉพาะช่องที่มียอด ไม่แตะช่องอื่น", () => {
    const next = applyToInput({ ...EMPTY_INPUT, annualSalary: 600000, healthInsurance: 1 }, matchDeductions([r("2026-01-01", 7000, "เบี้ยประกันชีวิต")], 2569));
    expect(next).toMatchObject({ annualSalary: 600000, lifeInsurance: 7000, healthInsurance: 1, donation: 0 });
  });
});

describe("deductionKeyFor", () => {
  it("คืนช่องเฉพาะหมวดลดหย่อนในปีภาษี", () => {
    expect(deductionKeyFor({ category: "เงินบริจาค", date: "2026-03-01" }, 2569)).toBe("donation");
    expect(deductionKeyFor({ category: "เงินบริจาค", date: "2025-03-01" }, 2569)).toBeNull();
    expect(deductionKeyFor({ category: "อาหารและเครื่องดื่ม", date: "2026-03-01" }, 2569)).toBeNull();
  });
});
