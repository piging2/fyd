import { priceBookOffer, priceBookTerm } from "./price-book";

/**
 * The purchasable checkout catalog. Every amount derives from the
 * locked price book (src/lib/price-book.ts); nothing here re-types a
 * price. An item is in this catalog only when the locked terms make
 * it self-serve: the Hosted DIY plans (monthly or annual), and the
 * Concierge waitlist deposit, which is the designed online entry to
 * the capacity-capped Concierge tier. The Build, the Retainer, and
 * the AI Workspace are not sold by a button: the Build and Retainer
 * are capacity-gated behind the deposit, and the Workspace is priced
 * in writing. Tier 1 is free and needs no checkout.
 */

export type CheckoutOfferKey =
  | "hosted-launch-monthly"
  | "hosted-launch-annual"
  | "hosted-growth-monthly"
  | "hosted-growth-annual"
  | "concierge-deposit";

export interface CheckoutOffer {
  key: CheckoutOfferKey;
  name: string;
  description: string;
  /** Amount in the smallest currency unit (cents). */
  unitAmountCents: number;
  currency: "usd";
  mode: "subscription" | "payment";
  /** Present when mode is "subscription". */
  interval?: "month" | "year";
}

function cents(dollars: number): number {
  return Math.round(dollars * 100);
}

export const CHECKOUT_OFFERS: readonly CheckoutOffer[] = [
  {
    key: "hosted-launch-monthly",
    name: priceBookOffer("hosted-launch").name,
    description: "Hosted DIY Launch, billed monthly. Managed hosting, your site generated from your verified profile, async ticket support (3 tickets per month).",
    unitAmountCents: cents(priceBookOffer("hosted-launch").price),
    currency: "usd",
    mode: "subscription",
    interval: "month",
  },
  {
    key: "hosted-launch-annual",
    name: priceBookOffer("hosted-launch").name,
    description: "Hosted DIY Launch, billed annually (two months free against the monthly price). Managed hosting, your site generated from your verified profile, async ticket support (3 tickets per month).",
    unitAmountCents: cents(priceBookTerm("hostedLaunchAnnual")),
    currency: "usd",
    mode: "subscription",
    interval: "year",
  },
  {
    key: "hosted-growth-monthly",
    name: priceBookOffer("hosted-growth").name,
    description: "Hosted DIY Growth, billed monthly. Everything in Launch, plus advanced attribution and a priority support queue (6 tickets per month).",
    unitAmountCents: cents(priceBookOffer("hosted-growth").price),
    currency: "usd",
    mode: "subscription",
    interval: "month",
  },
  {
    key: "hosted-growth-annual",
    name: priceBookOffer("hosted-growth").name,
    description: "Hosted DIY Growth, billed annually (two months free against the monthly price). Everything in Launch, plus advanced attribution and a priority support queue (6 tickets per month).",
    unitAmountCents: cents(priceBookTerm("hostedGrowthAnnual")),
    currency: "usd",
    mode: "subscription",
    interval: "year",
  },
  {
    key: "concierge-deposit",
    name: "Concierge waitlist deposit",
    description: "Holds a place in the Concierge queue (capped at 4 retainer clients and 1 active Build). Credited in full toward your Build or Retainer when your slot opens.",
    unitAmountCents: cents(priceBookTerm("waitlistDeposit")),
    currency: "usd",
    mode: "payment",
  },
];

export function checkoutOffer(key: string): CheckoutOffer {
  const offer = CHECKOUT_OFFERS.find((o) => o.key === key);
  if (!offer) throw new Error(`checkout catalog has no offer with key ${key}`);
  return offer;
}

export function isCheckoutOfferKey(key: unknown): key is CheckoutOfferKey {
  return typeof key === "string" && CHECKOUT_OFFERS.some((o) => o.key === key);
}
