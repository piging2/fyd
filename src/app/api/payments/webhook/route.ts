import { NextResponse } from "next/server";
import { recordPayment, recordRefund, verifyWebhookSignature } from "@/lib/payments";

export const dynamic = "force-dynamic";

/**
 * Stripe webhook receiver. The raw body is signature-verified against
 * STRIPE_WEBHOOK_SECRET before any parsing is trusted. A completed
 * checkout session appends one payment record to the private payment
 * ledger. Every other verified event is acknowledged and ignored.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ ok: false, error: "payments_not_configured" }, { status: 503 });
  }
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ ok: false, error: "invalid_signature" }, { status: 400 });
  }
  let event: { type?: string; data?: { object?: Record<string, unknown> } } | null = null;
  try {
    event = JSON.parse(raw) as { type?: string; data?: { object?: Record<string, unknown> } };
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
  }
  if (event?.type === "checkout.session.completed") {
    const s = event.data?.object ?? {};
    const details = (s.customer_details ?? {}) as { email?: string };
    const metadata = (s.metadata ?? {}) as { offer?: string };
    if (s.payment_status === "paid" || s.status === "complete") {
      await recordPayment({
        sessionId: String(s.id ?? ""),
        offerKey: typeof metadata.offer === "string" ? metadata.offer : null,
        amountTotalCents: typeof s.amount_total === "number" ? s.amount_total : null,
        currency: typeof s.currency === "string" ? s.currency : null,
        customerEmail: typeof details.email === "string" ? details.email : null,
        livemode: s.livemode === true,
        recordedAt: new Date().toISOString(),
      });
    }
  }
  if (event?.type === "charge.refunded") {
    const c = event.data?.object ?? {};
    await recordRefund({
      kind: "refund",
      chargeId: String(c.id ?? ""),
      paymentIntent: typeof c.payment_intent === "string" ? c.payment_intent : null,
      amountRefundedCents: typeof c.amount_refunded === "number" ? c.amount_refunded : null,
      currency: typeof c.currency === "string" ? c.currency : null,
      livemode: c.livemode === true,
      recordedAt: new Date().toISOString(),
    });
  }
  return NextResponse.json({ received: true });
}
