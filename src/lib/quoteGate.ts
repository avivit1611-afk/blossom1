export const QUOTE_STORAGE_KEY = "blossom_quote_submitted_v1";
export const QUOTE_UNLOCKED_EVENT = "blossom-quote-unlocked";
const QUOTE_VALIDITY_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export interface SubmittedQuoteRecord {
  submittedAt: string;
  clientName: string;
  clientPhone: string;
  totalNis: number;
  treatments: string[];
  summaryText: string;
}

export function getSubmittedQuote(): SubmittedQuoteRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(QUOTE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SubmittedQuoteRecord>;
    if (!parsed || typeof parsed.submittedAt !== "string") return null;
    const ts = Date.parse(parsed.submittedAt);
    if (Number.isNaN(ts) || Date.now() - ts > QUOTE_VALIDITY_MS) {
      window.localStorage.removeItem(QUOTE_STORAGE_KEY);
      return null;
    }
    return {
      submittedAt: parsed.submittedAt,
      clientName: typeof parsed.clientName === "string" ? parsed.clientName : "",
      clientPhone: typeof parsed.clientPhone === "string" ? parsed.clientPhone : "",
      totalNis: typeof parsed.totalNis === "number" ? parsed.totalNis : 0,
      treatments: Array.isArray(parsed.treatments) ? parsed.treatments : [],
      summaryText: typeof parsed.summaryText === "string" ? parsed.summaryText : "",
    };
  } catch {
    return null;
  }
}

export function isQuoteSubmitted(): boolean {
  return getSubmittedQuote() !== null;
}

export function hasDirectHealthAccess(search?: string): boolean {
  if (typeof window === "undefined" && !search) return false;
  const query = search ?? window.location.search;
  const params = new URLSearchParams(query);
  return params.get("direct") === "1";
}

export function canAccessHealthDeclarations(search?: string): boolean {
  return isQuoteSubmitted() || hasDirectHealthAccess(search);
}

export function markQuoteSubmitted(record: Omit<SubmittedQuoteRecord, "submittedAt">): SubmittedQuoteRecord {
  const full: SubmittedQuoteRecord = {
    ...record,
    submittedAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(full));
    } catch {
      // ignore storage quota / private mode failures
    }
    window.dispatchEvent(new CustomEvent(QUOTE_UNLOCKED_EVENT, { detail: full }));
  }
  return full;
}

export function clearSubmittedQuote(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(QUOTE_STORAGE_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(QUOTE_UNLOCKED_EVENT));
}
