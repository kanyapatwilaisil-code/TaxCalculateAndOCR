import { describe, expect, it } from "vitest";
import { buildBackup, parseBackup } from "./backup";

const r = { id: "a1", date: "2026-03-05", total: 2500, taxId: "", category: "เบี้ยประกันชีวิต", note: "" };

describe("backup", () => {
  it("สำรองแล้วนำเข้าได้ข้อมูลเท่าเดิม", () => {
    expect(parseBackup(buildBackup([r]))).toEqual({ receipts: [r], skipped: 0 });
  });
  it("ข้ามรายการที่ข้อมูลไม่ครบ", () => {
    const bad = JSON.stringify({ app: "tax-receipts-backup", version: 1, receipts: [r, { id: "x", total: -1 }] });
    expect(parseBackup(bad)).toEqual({ receipts: [r], skipped: 1 });
  });
  it("ปฏิเสธไฟล์ที่ไม่ใช่ไฟล์สำรอง", () => {
    expect(() => parseBackup("hello")).toThrow();
    expect(() => parseBackup(JSON.stringify({ receipts: [r] }))).toThrow();
  });
});
