import { DETAILS_ARE_SAMPLES } from "./details";
import { hasMissingDetails } from "./rich-text";

/** A paragraph, or a list of points. See rich-text.ts for {details} and links. */
export type Block = string | string[];
export type Section = { heading: string; body: Block[] };

export type InfoPage = {
  title: string;
  /** For search engines. */
  description: string;
  intro: string;
  sections: Section[];
  /** Set to true once FURSD (and, for legal pages, a lawyer) has agreed the wording. */
  approved: boolean;
};

/** Drafts carry a notice and stay out of search engines. */
export function isDraft(page: InfoPage, samples = DETAILS_ARE_SAMPLES): boolean {
  return samples || !page.approved || hasMissingDetails([page.intro, ...page.sections.flatMap((s) => s.body.flat())]);
}

export const SHIPPING_RETURNS: InfoPage = {
  title: "Shipping & returns",
  description: "How FURSD packs and delivers fragrance bags, and what to do if one isn't right for you.",
  intro: "How your bags reach you, and what to do if one isn’t right.",
  approved: false,
  sections: [
    {
      heading: "Where we ship",
      body: ["We ship to {shippingRegions}. Enter your address at checkout to confirm we can reach you."],
    },
    {
      heading: "Delivery times",
      body: [
        "We pack orders within {dispatchTime}. Delivery then takes {deliveryTime}.",
        "Holidays and bad weather can slow a carrier down. If your parcel seems stuck, [write to us](/contact) and we’ll look into it.",
      ],
    },
    {
      heading: "Shipping costs",
      body: ["Shipping: {shippingCost}. You’ll see the exact amount at checkout before you pay."],
    },
    {
      heading: "Following your order",
      body: [
        "Your order confirmation email links to your order’s page. Once the parcel is on its way, its tracking appears there too.",
      ],
    },
    {
      heading: "Changing or cancelling",
      body: [
        "[Contact us](/contact) as soon as you can, with your order number. We can change or cancel an order until it’s packed. After that, you can return it instead.",
      ],
    },
    {
      heading: "Returns",
      body: [
        "You can return a bag within {returnWindow} of delivery if it is unused and in its original packaging. Scent fades once a bag is opened, so we can’t take back opened bags unless something is wrong with them.",
        [
          "[Write to us](/contact) with your order number and the bags you’d like to return.",
          "Wait for our reply, which will have the return address and instructions.",
          "Pack the bags so they’re protected, and keep your proof of postage.",
        ],
        "Return postage is paid by {returnPostage}.",
      ],
    },
    {
      heading: "Refunds",
      body: [
        "We refund your original payment method within {refundTime} of receiving the return. Your bank may take a few more days to show it.",
      ],
    },
    {
      heading: "Damaged or wrong items",
      body: [
        "If something arrives damaged, faulty or isn’t what you ordered, [tell us](/contact) within {damageWindow} and include a photo if you can. We’ll replace it or refund you, and you won’t pay to send it back.",
      ],
    },
  ],
};

export const PRIVACY: InfoPage = {
  title: "Privacy policy",
  description: "What information FURSD collects, why, who helps us handle it, and the choices you have.",
  intro: "What we collect, why we need it, and the choices you have. Effective {effectiveDate}.",
  approved: false,
  sections: [
    {
      heading: "Who we are",
      body: ["FURSD is run by {legalName}, {address}. For anything about your privacy, write to {email}."],
    },
    {
      heading: "What we collect",
      body: [
        [
          "When you order: your name, email, delivery and billing address, phone number if you give one, and what you bought.",
          "When you write to us: your name, email, order number if you add it, and your message.",
          "When you join our newsletter: your email address.",
          "When you use the scent assistant: the messages you type.",
          "When you visit: technical information every website receives, such as your IP address and browser type.",
        ],
        "Payments are handled by Shopify. We never see or store your full card number.",
      ],
    },
    {
      heading: "How we use it",
      body: [
        [
          "To take payment, deliver your order and handle returns.",
          "To answer your questions.",
          "To send the newsletter, if you asked for it. Every email has an unsubscribe link.",
          "To keep the site secure and prevent fraud and abuse.",
          "To meet our tax, accounting and legal duties.",
        ],
        "We don’t sell your personal information, and we don’t share it for targeted advertising.",
      ],
    },
    {
      heading: "The scent assistant",
      body: [
        "The assistant is an AI service powered by Google’s Gemini. When you send a message, that message and the recent part of the conversation go to Google so it can write a reply. We don’t save your conversations, and they disappear from the page when you leave or reload it.",
        "We briefly count messages by IP address to prevent abuse. Please don’t share personal, payment or health information in the chat.",
      ],
    },
    {
      heading: "Cookies and browser storage",
      body: [
        "We use only what the shop needs to work:",
        [
          "A bag cookie, which remembers what is in your bag for up to 14 days.",
          "A note in your browser that you closed or completed the newsletter pop-up, so it doesn’t keep appearing.",
        ],
        "We don’t use advertising or analytics cookies on this site. Shopify’s checkout and account pages set their own cookies, described in Shopify’s privacy policy.",
      ],
    },
    {
      heading: "Who helps us",
      body: [
        "We share information only with companies that help us run the shop, and only what each one needs:",
        [
          "Shopify, for the store, checkout and payments.",
          "Delivery carriers, to bring you your order.",
          "Google, for the scent assistant.",
          "Our website host and email providers.",
        ],
        "We may also share information if the law requires it, or to protect our customers and our business.",
      ],
    },
    {
      heading: "How long we keep it",
      body: [
        "We keep order records for {recordsPeriod}, as tax and accounting rules require. We keep messages for as long as we need them to help you, and your newsletter details until you unsubscribe.",
      ],
    },
    {
      heading: "Your choices and rights",
      body: [
        "You can ask us for a copy of your information, or ask us to correct or delete it. Depending on where you live, the law may give you more rights, and we won’t treat you differently for using them.",
        "Write to {email}. We may need to confirm who you are before we act on a request.",
      ],
    },
    {
      heading: "Children",
      body: ["Our shop isn’t meant for children under 13, and we don’t knowingly collect their information."],
    },
    {
      heading: "Changes to this policy",
      body: ["If we change this policy, we’ll update this page and its date. If a change is significant, we’ll make it clear on the site."],
    },
  ],
};

export const TERMS: InfoPage = {
  title: "Terms of service",
  description: "The terms that apply when you use the FURSD website or buy from us.",
  intro: "The terms that apply when you use this site or buy from us. Effective {effectiveDate}.",
  approved: false,
  sections: [
    {
      heading: "About these terms",
      body: [
        "This site is run by {legalName}, trading as FURSD. By using it or placing an order, you agree to these terms. If you don’t agree with them, please don’t use the site.",
        "You must be at least 18, or have a parent or guardian’s permission, to place an order.",
      ],
    },
    {
      heading: "Products and prices",
      body: [
        "Prices are in US dollars. Taxes and shipping are added at checkout.",
        "We take care to describe our bags accurately, but colors vary between screens and natural materials vary from piece to piece. Scent is personal too: how strong it seems, and how long it lasts, depends on the space.",
        "If we list something at the wrong price by mistake, we’ll contact you before sending it. You can then buy at the correct price or cancel for a full refund.",
      ],
    },
    {
      heading: "Orders",
      body: [
        "Your confirmation email tells you we’ve received your order. We accept it when we send it out. If we can’t fulfil an order, for example because a bag has sold out, we’ll tell you and refund what you paid.",
        "Shopify processes payments, and its own terms apply at checkout.",
      ],
    },
    {
      heading: "Shipping, returns and refunds",
      body: ["Our [Shipping & returns](/shipping-returns) page explains these and forms part of these terms."],
    },
    {
      heading: "Using fragrance bags safely",
      body: [
        [
          "Keep bags out of reach of children and pets. The contents must not be eaten.",
          "Keep them away from flames, heaters and other sources of heat.",
          "Avoid resting them on delicate fabrics or finished surfaces that could mark.",
          "In a car, never hang a bag where it blocks your view.",
          "Stop using a bag if it causes irritation. If you have allergies, asthma or sensitive skin, ask your doctor first.",
        ],
      ],
    },
    {
      heading: "The scent assistant",
      body: [
        "The assistant uses AI and can make mistakes. Its suggestions are for inspiration only. The product page and checkout show the correct details and price.",
      ],
    },
    {
      heading: "Our content",
      body: [
        "The FURSD name, designs, words and pictures on this site belong to us or to people who let us use them. You’re welcome to share links to our pages. Please ask before using our content for business.",
      ],
    },
    {
      heading: "Using the site fairly",
      body: ["Please don’t misuse the site, for example by trying to break its security, copying it with automated tools or placing false orders."],
    },
    {
      heading: "Our responsibility to you",
      body: [
        "We provide the site as it is, and can’t promise it will always be available or free of errors. As far as the law allows, we aren’t liable for indirect losses, and our total liability for an order is limited to what you paid for it.",
        "Nothing in these terms takes away rights that the law says can’t be limited.",
      ],
    },
    {
      heading: "Governing law",
      body: ["The laws of {governingState} apply to these terms, along with any consumer protections where you live."],
    },
    {
      heading: "Changes and contact",
      body: [
        "We may update these terms. The version on this page when you order is the one that applies to that order. Questions? Write to {email}.",
      ],
    },
  ],
};
