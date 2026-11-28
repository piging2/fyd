import { NextResponse } from "next/server";
import { isCheckoutOfferKey } from "@/lib/checkout-offers";
import { createCheckoutSession, paymentsConfigured } from "@/lib/payments";

export const dynamic = "force-dynamic";

/**
 * POST { offer: "<catalog key>" } -> { url } for the Stripe-hosted
 * Checkout page. The amount is never taken from the request: the key
 * resolves server-side to the locked price book amount. Answers 503
 * while payments are unconfigured, so no surface can offer a checkout
 * that does not exist.
 */
export async function POST(req: Request) {
  if (!paymentsConfigured()) {
    return NextResponse.json({ ok: false, error: "payments_not_configured" }, { status: 503 });
  }
  let body: unknown = null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_input" }, { status: 400 });
  }
  const offer = (body as { offer?: unknown } | null)?.offer;
  if (!isCheckoutOfferKey(offer)) {
    return NextResponse.json({ ok: false, error: "unknown_offer" }, { status: 400 });
  }
  const origin = req.headers.get("origin") ?? "https://pingfyd.com";
  try {
    const session = await createCheckoutSession(offer, origin);
    return NextResponse.json({ ok: true, url: session.url });
  } catch {
    return NextResponse.json({ ok: false, error: "checkout_create_failed" }, { status: 502 });
  }
}
