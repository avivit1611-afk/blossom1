import { describe, it, expect, beforeEach } from "vitest";
import {
  canAccessHealthDeclarations,
  clearSubmittedQuote,
  getSubmittedQuote,
  hasDirectHealthAccess,
  isQuoteSubmitted,
  markQuoteSubmitted,
} from "@/lib/quoteGate";

describe("quoteGate", () => {
  beforeEach(() => {
    clearSubmittedQuote();
  });

  it("blocks access by default before a quote is submitted", () => {
    expect(isQuoteSubmitted()).toBe(false);
    expect(getSubmittedQuote()).toBeNull();
    expect(canAccessHealthDeclarations("")).toBe(false);
  });

  it("unlocks access and persists client info after quote submission", () => {
    markQuoteSubmitted({
      clientName: "דנה כהן",
      clientPhone: "050-1234567",
      totalNis: 500,
      treatments: ["עיסוי לימפתי בשיטת BLOSSOM"],
      summaryText: "הצעת מחיר לדוגמה",
    });

    expect(isQuoteSubmitted()).toBe(true);
    expect(canAccessHealthDeclarations("")).toBe(true);
    const saved = getSubmittedQuote();
    expect(saved?.clientName).toBe("דנה כהן");
    expect(saved?.clientPhone).toBe("050-1234567");
    expect(saved?.totalNis).toBe(500);
  });

  it("allows direct clinic-shared links with ?direct=1", () => {
    expect(hasDirectHealthAccess("?direct=1")).toBe(true);
    expect(canAccessHealthDeclarations("?direct=1")).toBe(true);
    expect(hasDirectHealthAccess("?direct=0")).toBe(false);
  });
});
