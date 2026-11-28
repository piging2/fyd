import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { checkoutOffer, type CheckoutOffer } from "./checkout-offers";

/**
 * Server-side Stripe access for the PingFyd checkout, over the plain
 * Stripe REST API (no SDK dependency). Prices are never accepted from
 * the client: a checkout is created for a catalog key, and the amount
 * comes from the locked price book through src/lib/checkout-offers.ts.
 *
 * Configuration is by environment only: STRIPE_SECRET_KEY enables
 * checkout creation, STRIPE_WEBHOOK_SECRET enables the webhook, and
 * payment records append under FYD_PAYMENTS_PRIVATE_DIR (default
 * data/fyd-payments-private). When the secret key is absent the whole
 * surface reports unconfigured and every route fails closed.
 */

const STRIPE_API = "https://api.stripe.com/v1";

export function paymentsConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

function secretKey(): string {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("payments_not_configured");
  return key;
}

export function buildCheckoutSessionForm(offer: CheckoutOffer, origin: string): URLSearchParams {
  const form = new URLSearchParams();
  form.set("mode", offer.mode);
  form.set("line_items[0][quantity]", "1");
  form.set("line_items[0][price_data][currency]", offer.currency);
  form.set("line_items[0][price_data][unit_amount]", String(offer.unitAmountCents));
  form.set("line_items[0][price_data][product_data][name]", offer.name);
  form.set("line_items[0][price_data][product_data][description]", offer.description);
  if (offer.mode === "subscription" && offer.interval) {
    form.set("line_items[0][price_data][recurring][interval]", offer.interval);
  }
  form.set("success_url", `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`);
  form.set("cancel_url", `${origin}/checkout/cancel`);
  form.set("metadata[offer]", offer.key);
  return form;
}

export interface CheckoutSessionResult {
  id: string;
  url: string;
}

export async function createCheckoutSession(offerKey: string, origin: string): Promise<CheckoutSessionResult> {
  const offer = checkoutOffer(offerKey);
  const res = await fetch(`${STRIPE_API}/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Idempotency-Key": randomUUID(),
    },
    body: buildCheckoutSessionForm(offer, origin),
  });
  const body = (await res.json().catch(() => null)) as { id?: string; url?: string; error?: { message?: string } } | null;
  if (!res.ok || !body?.id || !body?.url) {
    throw new Error(`stripe_session_create_failed: ${body?.error?.message ?? res.status}`);
  }
  return { id: body.id, url: body.url };
}

export interface RetrievedSession {
  id: string;
  paymentStatus: string;
  status: string;
  amountTotalCents: number | null;
  currency: string | null;
  customerEmail: string | null;
  offerKey: string | null;
  livemode: boolean;
}

export async function retrieveCheckoutSession(id: string): Promise<RetrievedSession | null> {
  const res = await fetch(`${STRIPE_API}/checkout/sessions/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${secretKey()}` },
  });
  if (!res.ok) return null;
  const body = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return null;
  const details = (body.customer_details ?? {}) as { email?: string };
  const metadata = (body.metadata ?? {}) as { offer?: string };
  return {
    id: String(body.id ?? id),
    paymentStatus: String(body.payment_status ?? ""),
    status: String(body.status ?? ""),
    amountTotalCents: typeof body.amount_total === "number" ? body.amount_total : null,
    currency: typeof body.currency === "string" ? body.currency : null,
    customerEmail: typeof details.email === "string" ? details.email : null,
    offerKey: typeof metadata.offer === "string" ? metadata.offer : null,
    livemode: body.livemode === true,
  };
}

/**
 * Stripe webhook signature verification: HMAC-SHA256 over
 * "<timestamp>.<raw body>" with the endpoint signing secret, compared
 * in constant time against every v1 signature in the header, with a
 * five minute timestamp tolerance. Returns false on any malformation.
 */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
  toleranceSeconds: number = 300,
): boolean {
  if (!signatureHeader || !secret) return false;
  let timestamp: string | null = null;
  const signatures: string[] = [];
  for (const part of signatureHeader.split(",")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k === "t") timestamp = v;
    if (k === "v1") signatures.push(v);
  }
  if (!timestamp || signatures.length === 0) return false;
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(nowSeconds - ts) > toleranceSeconds) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  return signatures.some((sig) => {
    const sigBuf = Buffer.from(sig, "utf8");
    return sigBuf.length === expectedBuf.length && timingSafeEqual(sigBuf, expectedBuf);
  });
}

export interface PaymentRecord {
  sessionId: string;
  offerKey: string | null;
  amountTotalCents: number | null;
  currency: string | null;
  customerEmail: string | null;
  livemode: boolean;
  recordedAt: string;
}

export function paymentsPrivateDir(): string {
  return process.env.FYD_PAYMENTS_PRIVATE_DIR ?? path.join(process.cwd(), "data", "fyd-payments-private");
}

export function buildRefundForm(paymentIntentId: string, amountCents?: number): URLSearchParams {
  const form = new URLSearchParams();
  form.set("payment_intent", paymentIntentId);
  if (typeof amountCents === "number") form.set("amount", String(amountCents));
  return form;
}

/**
 * Issue a refund against a payment intent (the money-back guarantee's
 * execution path). Omit amountCents for a full refund.
 */
export async function createRefund(
  paymentIntentId: string,
  amountCents?: number,
): Promise<{ id: string; status: string | null }> {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) throw new Error("payments_not_configured");
  const res = await fetch(`${STRIPE_API}/refunds`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Idempotency-Key": randomUUID(),
    },
    body: buildRefundForm(paymentIntentId, amountCents),
  });
  const data = (await res.json().catch(() => null)) as { id?: string; status?: string } | null;
  if (!res.ok || !data?.id) {
    throw new Error(`stripe_refund_failed:${res.status}`);
  }
  return { id: String(data.id), status: typeof data.status === "string" ? data.status : null };
}

export interface RefundRecord {
  kind: "refund";
  chargeId: string;
  paymentIntent: string | null;
  amountRefundedCents: number | null;
  currency: string | null;
  livemode: boolean;
  recordedAt: string;
}

export async function recordRefund(record: RefundRecord): Promise<void> {
  const dir = paymentsPrivateDir();
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, "payments.jsonl"), JSON.stringify(record) + "\n", "utf8");
}

export async function recordPayment(record: PaymentRecord): Promise<void> {
  const dir = paymentsPrivateDir();
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, "payments.jsonl"), JSON.stringify(record) + "\n", "utf8");
}
