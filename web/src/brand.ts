/** Names shown in the product. The gateway app id stays `scribe`. */
export const productName = "Alfred Scribe";
export const hubName = "Alfred Automations Hub";

/** Browser tab title. A bare page name becomes `Page · Alfred Scribe`. */
export function pageTitle(page?: string): string {
  return page ? `${page} · ${productName}` : productName;
}
