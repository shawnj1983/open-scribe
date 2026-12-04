import type { MarketMatch } from "@/api/contract";
import {
  formatChange,
  formatPrice,
  formatQuotedAt,
  formatUsd,
  marketContextForText,
} from "@/market/context";

/** The companies named in a meeting's title and notes. */
export function marketContextForMeeting(
  parts: Array<string | null | undefined>,
) {
  return marketContextForText(parts.filter(Boolean).join("\n"));
}

/**
 * Public market cap for a company the meeting mentions. The links are the
 * pages the figures were read from.
 */
export function MarketContext({ company }: { company: MarketMatch }) {
  const first = company.history.at(-1);
  const latest = company.history[0];
  return (
    <aside className="rounded-md border border-border px-3 py-2 text-sm">
      <p className="font-medium">
        {company.name}{" "}
        <span className="font-normal text-muted-foreground">
          ({company.symbol})
        </span>
      </p>
      <p>
        Market cap {formatUsd(company.marketCapUsd)} ·{" "}
        {formatPrice(company.priceUsd)} ({formatChange(company.changeFraction)})
      </p>
      <p className="text-muted-foreground">
        {formatQuotedAt(company.quotedAt)} ·{" "}
        <a
          className="underline"
          href={company.quoteUrl}
          rel="noreferrer"
          target="_blank"
        >
          Yahoo Finance
        </a>
        {company.rank != null && (
          <>
            {" "}
            · {company.rank}
            {ordinal(company.rank)} by market cap on{" "}
            <a
              className="underline"
              href={company.historyUrl}
              rel="noreferrer"
              target="_blank"
            >
              CompaniesMarketCap
            </a>
          </>
        )}
      </p>
      {first && latest && (
        <p className="text-muted-foreground">
          {first.year} {formatUsd(first.marketCapUsd)} to {latest.year}{" "}
          {formatUsd(latest.marketCapUsd)}, from the same page.
        </p>
      )}
    </aside>
  );
}

function ordinal(n: number): string {
  const mod = n % 100;
  if (mod >= 11 && mod <= 13) return "th";
  switch (n % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}
