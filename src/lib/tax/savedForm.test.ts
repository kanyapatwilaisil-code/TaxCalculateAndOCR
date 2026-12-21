import { describe, expect, it } from "vitest";
import { toInput } from "./savedForm";

describe("toInput", () => {
  it("แปลงข้อความเป็นตัวเลข ช่องว่างและค่าที่อ่านไม่ได้เป็น 0", () => {
    const input = toInput({ text: { annualSalary: "360000", bonus: "", withheld: "abc", lifeInsurance: "2500.5" }, spouseNoIncome: true });
    expect(input).toMatchObject({ annualSalary: 360000, bonus: 0, withheld: 0, lifeInsurance: 2500.5, spouseNoIncome: true, children: 0 });
  });
});
