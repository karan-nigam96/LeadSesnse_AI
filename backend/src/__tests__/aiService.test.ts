import { extractLeadsFromRows } from "../services/aiService";
import { extractAllEmails, extractAllPhones, splitPhone, shouldSkip } from "../utils/leadNormalizer";

describe("leadNormalizer", () => {
  it("extracts multiple emails from a cell", () => {
    expect(extractAllEmails("john@example.com, backup@example.com")).toEqual([
      "john@example.com",
      "backup@example.com",
    ]);
  });

  it("extracts multiple phone numbers from a cell", () => {
    expect(extractAllPhones("Primary: 9876543210 Alt: 9123456780")).toEqual(["9876543210", "9123456780"]);
  });

  it("splits an international phone number into country code + local number", () => {
    expect(splitPhone("+91 98765 43210")).toEqual({ countryCode: "+91", number: "9876543210" });
  });

  it("assumes +91 for a bare 10-digit number", () => {
    expect(splitPhone("9876543210")).toEqual({ countryCode: "+91", number: "9876543210" });
  });

  it("flags a lead with neither email nor phone as skippable", () => {
    expect(shouldSkip({ email: "", mobile_without_country_code: "" })).toBe(true);
    expect(shouldSkip({ email: "a@b.com", mobile_without_country_code: "" })).toBe(false);
  });
});

describe("aiService (mock mode)", () => {
  it("maps arbitrary column names into the standard CRM schema", async () => {
    const rows = [
      { "Full Name": "John Doe", Phone: "+91 9876543210", Mail: "john@example.com" },
    ];
    const result = await extractLeadsFromRows(rows);
    expect(result.mapped).toHaveLength(1);
    expect(result.mapped[0]).toMatchObject({
      name: "John Doe",
      email: "john@example.com",
      country_code: "+91",
      mobile_without_country_code: "9876543210",
    });
  });

  it("skips rows with no email and no phone", async () => {
    const rows = [{ Customer: "Ghost Lead", Email: "", Phone: "" }];
    const result = await extractLeadsFromRows(rows);
    expect(result.mapped).toHaveLength(0);
    expect(result.skipped).toHaveLength(1);
    expect(result.skipped[0].reason).toMatch(/no phone/i);
  });

  it("routes additional emails and phones into crm_note instead of dropping them", async () => {
    const rows = [
      {
        Name: "Multi Contact",
        Email: "first@example.com, second@example.com",
        Phone: "9876543210",
      },
    ];
    const result = await extractLeadsFromRows(rows);
    expect(result.mapped[0].email).toBe("first@example.com");
    expect(result.mapped[0].crm_note).toContain("second@example.com");
  });
});
