import { describe, expect, it } from "vitest";
import {
  CROWDSTRIKE,
  formatChange,
  formatPrice,
  formatQuotedAt,
  formatUsd,
  marketContextForText,
  parseMarketCapPage,
  parseYahooQuote,
} from "./context";

describe("market context", () => {
  it("reads the CrowdStrike quote the public record carried", () => {
    expect(CROWDSTRIKE.symbol).toBe("CRWD");
    expect(CROWDSTRIKE.name).toBe("CrowdStrike Holdings, Inc.");
    expect(CROWDSTRIKE.marketCapUsd).toBe(275_478_446_080);
    expect(CROWDSTRIKE.priceUsd).toBe(267.3);
    expect(CROWDSTRIKE.changeFraction).toBeCloseTo(-0.0159046);
    expect(CROWDSTRIKE.quoteUrl).toBe("https://finance.yahoo.com/quote/CRWD/");
    expect(CROWDSTRIKE.quotedAt).toBe("2026-12-04T15:40:00.000Z");
    expect(CROWDSTRIKE.rank).toBe(54);
    expect(CROWDSTRIKE.history.map((year) => year.year)).toEqual([
      2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019,
    ]);
    expect(CROWDSTRIKE.history[0]).toMatchObject({
      marketCapUsd: 275_580_000_000,
      changePercent: 133.2,
    });
    expect(CROWDSTRIKE.history.at(-1)?.changePercent).toBeNull();
  });

  it("rejects a quote that is not a dollar amount", () => {
    expect(parseYahooQuote({ symbol: "CRWD", market_cap: 0 })).toBeNull();
    expect(parseMarketCapPage("no table here")).toBeNull();
  });

  it("matches CrowdStrike by name or ticker, once", () => {
    expect(marketContextForText("Lunch with Acme")).toEqual([]);
    expect(marketContextForText("the crowd was large")).toEqual([]);
    const byName = marketContextForText("CrowdStrike renewal");
    const byTicker = marketContextForText(
      "CRWD is on the call, and CrowdStrike too",
    );
    expect(byName).toHaveLength(1);
    expect(byTicker).toEqual(byName);
    expect(formatUsd(byName[0]!.marketCapUsd)).toBe("$275.48 billion");
    expect(formatPrice(byName[0]!.priceUsd)).toBe("$267.30");
    expect(formatChange(byName[0]!.changeFraction)).toBe("-1.59%");
    expect(formatQuotedAt(byName[0]!.quotedAt)).toBe(
      "Dec 4, 2026, 10:40 AM ET",
    );
  });
});
