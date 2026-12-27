import { DETAILS_ARE_SAMPLES } from "../info/details";
import { completeText } from "../info/rich-text";

// Store facts the scent assistant and product pages may quote to customers.
// Anything empty is treated as unknown: the assistant points customers to the
// FURSD team instead of guessing. Facts built with fact() stay empty until
// src/lib/info/details.ts holds real details rather than samples.
const fact = (text: string) => (DETAILS_ARE_SAMPLES ? "" : completeText(text));

export const BRAND_NAME = "FURSD";

export const STORE_FACTS = {
  shipping: fact(
    "We ship to {shippingRegions}. Orders leave us within {dispatchTime}, and delivery then takes {deliveryTime}. Shipping costs {shippingCost}.",
  ),
  returns: fact("Unused bags can be returned within {returnWindow} of delivery."),
  /** How long a bag keeps its scent, e.g. "Around 8 to 12 weeks, depending on the space." */
  longevity: fact("Around {bagLifespan}, depending on the space."),
  /** How to refresh or care for a bag, e.g. whether a gentle squeeze wakes the scent. */
  care: "",
  /** Safety notes: contact with fabric, heat in cars, children and pets. */
  safety: "",
  contact: fact("Email {email} or use the form on the contact page. We reply within {replyTime}."),
};
