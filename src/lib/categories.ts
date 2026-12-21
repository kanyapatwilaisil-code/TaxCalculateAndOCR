// หมวดหมู่ใบเสร็จ แยกเป็น 2 กลุ่ม: รายจ่ายทั่วไป กับรายการที่เป็นสิทธิลดหย่อนภาษี
// (ใช้ชื่อหมวดเป็นตัวเชื่อมกับเครื่องคิดภาษี ถ้าเปลี่ยนชื่อ ต้องแก้ DEDUCTION_BY_CATEGORY ด้วย)

export const SPENDING_CATEGORIES = ["อาหารและเครื่องดื่ม", "ซื้อสินค้า", "เดินทางและที่พัก", "การศึกษา", "อื่นๆ"] as const;
export const DEDUCTIBLE_CATEGORIES = ["เบี้ยประกันชีวิต", "เบี้ยประกันสุขภาพ", "ดอกเบี้ยบ้าน", "เงินบริจาค"] as const;

export const CATEGORIES = [...SPENDING_CATEGORIES, ...DEDUCTIBLE_CATEGORIES] as const;

/** ช่องในเครื่องคิดภาษี (TaxInput) ที่หมวดนี้ไปเติมให้ */
export const DEDUCTION_BY_CATEGORY = {
  เบี้ยประกันชีวิต: "lifeInsurance",
  เบี้ยประกันสุขภาพ: "healthInsurance",
  ดอกเบี้ยบ้าน: "homeInterest",
  เงินบริจาค: "donation",
} as const;
