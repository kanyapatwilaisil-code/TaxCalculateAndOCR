import { describe, expect, it } from "vitest";
import { summarizeByCategory, summarizeByMonth, thaiMonthLabel } from "./summarize";

const r = (date: string, total: number, category: string) => ({ date, total, category });

describe("summarizeByMonth", () => {
  it("รวมยอดตามเดือน เรียงเดือนใหม่ก่อน และแยกหมวดมากไปน้อย", () => {
    const result = summarizeByMonth([
      r("2026-01-05", 100, "อาหารและเครื่องดื่ม"),
      r("2026-02-10", 300, "ซื้อสินค้า"),
      r("2026-01-20", 250.5, "ซื้อสินค้า"),
      r("2026-01-21", 50, "อาหารและเครื่องดื่ม"),
    ]);
    expect(result.map((m) => m.month)).toEqual(["2026-02", "2026-01"]);
    expect(result[1].total).toBe(400.5);
    expect(result[1].categories).toEqual([
      { category: "ซื้อสินค้า", total: 250.5 },
      { category: "อาหารและเครื่องดื่ม", total: 150 },
    ]);
  });
  it("ไม่เพี้ยนจากการบวกทศนิยม", () => {
    expect(summarizeByMonth([r("2026-01-01", 0.1, "อื่นๆ"), r("2026-01-02", 0.2, "อื่นๆ")])[0].total).toBe(0.3);
  });
  it("ไม่มีใบเสร็จได้ลิสต์ว่าง", () => {
    expect(summarizeByMonth([])).toEqual([]);
  });
});

describe("summarizeByCategory", () => {
  it("รวมตามหมวด", () => {
    expect(summarizeByCategory([r("2026-01-01", 10, "ก"), r("2026-02-01", 30, "ข"), r("2026-03-01", 5, "ก")])).toEqual([
      { category: "ข", total: 30 },
      { category: "ก", total: 15 },
    ]);
  });
});

describe("thaiMonthLabel", () => {
  it("แสดงเดือนไทยและปี พ.ศ.", () => {
    expect(thaiMonthLabel("2026-03")).toBe("มีนาคม 2569");
    expect(thaiMonthLabel("2025-12")).toBe("ธันวาคม 2568");
  });
});
