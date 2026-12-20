import { describe, it, expect } from "vitest";
import {
  buildGoogleCalendarEventUrl,
  formatIsoDateIL,
  normalizeIsraeliPhoneForWhatsApp,
  isBirthdayThisMonth,
} from "@/lib/clinicUtils";

describe("clinicUtils", () => {
  it("normalizes Israeli phone numbers for WhatsApp", () => {
    expect(normalizeIsraeliPhoneForWhatsApp("052-729-5559")).toBe("972527295559");
    expect(normalizeIsraeliPhoneForWhatsApp("+972 50-1234567")).toBe("972501234567");
  });

  it("formats ISO dates to Israeli DD.MM.YYYY", () => {
    expect(formatIsoDateIL("2026-12-20")).toBe("20.12.2026");
    expect(formatIsoDateIL("")).toBe("");
  });

  it("builds a valid Google Calendar event template URL in Asia/Jerusalem timezone", () => {
    const url = buildGoogleCalendarEventUrl({
      clientName: "דנה כהן",
      clientPhone: "050-1234567",
      clientEmail: "dana@example.com",
      treatment: "ספא ראש יפני",
      date: "2026-12-25",
      time: "14:30",
      durationMinutes: 90,
      message: "אשמח לטיפול זוגי",
    });

    const parsed = new URL(url);
    expect(parsed.origin).toBe("https://calendar.google.com");
    expect(parsed.searchParams.get("action")).toBe("TEMPLATE");
    expect(parsed.searchParams.get("ctz")).toBe("Asia/Jerusalem");
    expect(parsed.searchParams.get("dates")).toBe("20261225T143000/20261225T160000");
    expect(parsed.searchParams.get("add")).toBe("dana@example.com");
    expect(parsed.searchParams.get("text")).toContain("ספא ראש יפני");
    expect(parsed.searchParams.get("text")).toContain("דנה כהן");
  });

  it("detects birthdays in the current month", () => {
    const currentMonth = String(new Date().getMonth() + 1).padStart(2, "0");
    const otherMonth = currentMonth === "01" ? "02" : "01";
    expect(isBirthdayThisMonth(`1990-${currentMonth}-15`)).toBe(true);
    expect(isBirthdayThisMonth(`1990-${otherMonth}-15`)).toBe(false);
    expect(isBirthdayThisMonth("")).toBe(false);
  });
});
