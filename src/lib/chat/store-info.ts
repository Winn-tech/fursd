// Store facts the scent assistant may quote to customers. Anything left empty
// is treated as unknown: the assistant points customers to the FURSD team
// instead of guessing. Fill these in before launch.

export const BRAND_NAME = "FURSD";

export const STORE_FACTS = {
  shipping: "",
  returns: "",
  /** How long a bag keeps its scent, e.g. "Around 8 to 12 weeks, depending on the space." */
  longevity: "",
  /** How to refresh or care for a bag, e.g. whether a gentle squeeze wakes the scent. */
  care: "",
  /** Safety notes: contact with fabric, heat in cars, children and pets. */
  safety: "",
  contact: "",
};
