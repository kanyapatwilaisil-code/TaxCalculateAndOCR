// ประเภทใบเสร็จที่ใช้ลดหย่อนภาษีได้ และช่องในเครื่องคิดภาษี (TaxInput) ที่แต่ละประเภทไปเติมให้
export const DEDUCTION_BY_CATEGORY = {
  เบี้ยประกันชีวิต: "lifeInsurance",
  เบี้ยประกันสุขภาพ: "healthInsurance",
  ดอกเบี้ยบ้าน: "homeInterest",
  เงินบริจาค: "donation",
} as const;

export const DEDUCTIBLE_CATEGORIES = Object.keys(DEDUCTION_BY_CATEGORY) as (keyof typeof DEDUCTION_BY_CATEGORY)[];

/** ใบเสร็จที่บันทึกไว้ก่อนตัดหมวดรายจ่ายออก อาจอยู่ในหมวดอื่น เช่น "อาหารและเครื่องดื่ม" */
export const isDeductible = (category: string) => Object.hasOwn(DEDUCTION_BY_CATEGORY, category);
