/**
 * Public market context for a company named in a meeting.
 *
 * The figures ship with the app. They were read from public pages (Yahoo
 * Finance for the live quote, CompaniesMarketCap for rank and year marks).
 * Nothing here calls a paid API. `parseYahooQuote` and `parseMarketCapPage`
 * are the open-source readers for those same public shapes, so a later
 * refresh can reuse them with `fetch`.
 */
import type { MarketMatch, MarketYear } from "@/api/contract";

/** The Yahoo Finance quote record this app last read for CRWD. */
const YAHOO_CRWD = {
  symbol: "CRWD",
  name: "CrowdStrike Holdings, Inc.",
  market_cap: 275_478_446_080,
  price: 267.3,
  change_percent: -0.0159046,
  currency: "USD" as const,
  price_time_ms: 1_796_398_800_000,
  source_url: "https://finance.yahoo.com/quote/CRWD/",
};

/**
 * The part of the public market-cap page that carries rank and year marks.
 * Kept as text so the parser, not a hand-copied table, is what the app trusts.
 */
const MARKET_CAP_PAGE = `
As of December 2026 CrowdStrike has a market cap of $275.58 Billion USD. This makes CrowdStrike the world's **54th** most valuable company by market cap according to our data.

| Year | Marketcap | Change |
| --- | --- | --- |
| 2026 | $275.58 B | 133.2% |
| 2025 | $118.17 B | 40.22% |
| 2024 | $84.27 B | 45.01% |
| 2023 | $58.11 B | 135.49% |
| 2022 | $24.67 B | -47.44% |
| 2021 | $46.95 B | 0.19% |
| 2020 | $46.86 B | 357.23% |
| 2019 | $10.25 B |  |
`;

const HISTORY_URL = "https://companiesmarketcap.com/crowdstrike/marketcap/";

interface YahooQuoteRecord {
  symbol?: string;
  name?: string;
  market_cap?: number;
  price?: number;
  /** Fraction, so -0.0159 is -1.59%. */
  change_percent?: number;
  currency?: string;
  price_time_ms?: number;
  source_url?: string;
}

/** A public quote record into the fields a meeting card can show. */
export function parseYahooQuote(record: YahooQuoteRecord): {
  symbol: string;
  name: string;
  marketCapUsd: number;
  priceUsd: number;
  changeFraction: number;
  currency: "USD";
  quotedAt: string;
  quoteUrl: string;
} | null {
  if (
    record.currency !== "USD" ||
    !record.symbol ||
    !record.name ||
    !record.source_url ||
    !isMoney(record.market_cap) ||
    !isMoney(record.price) ||
    typeof record.change_percent !== "number" ||
    !Number.isFinite(record.change_percent) ||
    typeof record.price_time_ms !== "number"
  ) {
    return null;
  }
  return {
    symbol: record.symbol,
    name: record.name,
    marketCapUsd: record.market_cap,
    priceUsd: record.price,
    changeFraction: record.change_percent,
    currency: "USD",
    quotedAt: new Date(record.price_time_ms).toISOString(),
    quoteUrl: record.source_url,
  };
}

/** Rank and year marks from a CompaniesMarketCap-style markdown page. */
export function parseMarketCapPage(markdown: string): {
  rank: number;
  history: MarketYear[];
} | null {
  const rank = markdown.match(/world's \*\*(\d+)(?:st|nd|rd|th)\*\*/);
  if (!rank) return null;
  const history: MarketYear[] = [];
  for (const row of markdown.matchAll(
    /^\|\s*(\d{4})\s*\|\s*\$([0-9.]+)\s*B\s*\|\s*([^|\n]*?)\s*\|/gm,
  )) {
    const year = Number(row[1]);
    const billions = Number(row[2]);
    if (!Number.isInteger(year) || !Number.isFinite(billions)) return null;
    const change = row[3]?.trim() ?? "";
    const changePercent =
      change === "" ? null : Number(change.replace("%", ""));
    if (changePercent !== null && !Number.isFinite(changePercent)) return null;
    history.push({
      year,
      marketCapUsd: Math.round(billions * 1_000_000_000),
      changePercent,
    });
  }
  if (history.length === 0) return null;
  return { rank: Number(rank[1]), history };
}

function isMoney(value: number | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function crowdStrike(): MarketMatch {
  const quote = parseYahooQuote(YAHOO_CRWD);
  const page = parseMarketCapPage(MARKET_CAP_PAGE);
  if (!quote || !page) {
    throw new Error("CrowdStrike market snapshot failed to parse");
  }
  return {
    ...quote,
    rank: page.rank,
    historyUrl: HISTORY_URL,
    history: page.history,
  };
}

/** The one company this build knows, assembled by the parsers above. */
export const CROWDSTRIKE: MarketMatch = crowdStrike();

/** Companies named in notes, a title, or a transcript. One match per company. */
export function marketContextForText(text: string): MarketMatch[] {
  if (/\bcrowdstrike\b/i.test(text) || /\bcrwd\b/i.test(text)) {
    return [CROWDSTRIKE];
  }
  return [];
}

/** $275.48 billion, from a dollar amount. */
export function formatUsd(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)} trillion`;
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)} billion`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)} million`;
  return `${sign}$${abs.toFixed(2)}`;
}

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

/** +1.20% or -1.59%, from a fraction. */
export function formatChange(fraction: number): string {
  const pct = fraction * 100;
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(2)}%`;
}

/** A fixed Eastern Time label, so server and browser render the same text. */
export function formatQuotedAt(iso: string): string {
  return (
    new Date(iso).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "America/New_York",
    }) + " ET"
  );
}
