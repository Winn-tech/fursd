/**
 * FURSD's business details, used by the help and legal pages, product pages
 * and the scent assistant. One change here updates every sentence that uses
 * it. While a value is empty, pages show its `ask` highlighted.
 */

/**
 * THE VALUES BELOW ARE INVENTED SAMPLES. Replace them all, then set this to
 * false. Until then the help and legal pages stay marked as drafts and out of
 * search engines, and product pages, the scent assistant and the contact form
 * don't quote the values as fact.
 */
export const DETAILS_ARE_SAMPLES: boolean = true;

type Detail = { value: string; ask: string };

export const DETAILS = {
  legalName: { value: "Sample Company LLC", ask: "registered business name" },
  address: { value: "123 Sample Street, Austin, TX 78701", ask: "business address" },
  email: { value: "hello@fursd.test", ask: "customer service email" },
  replyTime: { value: "two business days", ask: "reply time, e.g. two business days" },

  shippingRegions: { value: "all 50 US states", ask: "where you ship, e.g. all 50 US states" },
  dispatchTime: { value: "two business days", ask: "packing time, e.g. two business days" },
  deliveryTime: { value: "three to five business days", ask: "delivery time, e.g. three to five business days" },
  shippingCost: { value: "$5.95, or free on orders over $40", ask: "shipping price, and any free shipping amount" },

  returnWindow: { value: "30 days", ask: "return period, e.g. 30 days" },
  returnPostage: { value: "the customer", ask: "who pays return postage: FURSD or the customer" },
  refundTime: { value: "five business days", ask: "refund time, e.g. five business days" },
  damageWindow: { value: "seven days", ask: "time to report damage, e.g. seven days" },

  bagLifespan: { value: "8 to 12 weeks", ask: "how long the scent lasts, e.g. 8 to 12 weeks" },

  recordsPeriod: { value: "seven years", ask: "how long order records are kept" },
  governingState: { value: "Texas", ask: "US state whose law applies" },
  effectiveDate: { value: "January 1, 2027", ask: "date these terms take effect" },
} satisfies Record<string, Detail>;

export type DetailKey = keyof typeof DETAILS;
