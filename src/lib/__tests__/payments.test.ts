import { createHmac } from "node:crypto";
import {
  CHECKOUT_OFFERS,
  checkoutOffer,
  isCheckoutOfferKey,
} from "../checkout-offers";
import { priceBookOffer, priceBookTerm } from "../price-book";
import {
  buildCheckoutSessionForm,
  buildRefundForm,
  createRefund,
  createCheckoutSession,
  paymentsConfigured,
  verifyWebhookSignature,
} from "../payments";

describe("checkout catalog", () => {
  it("derives every amount from the locked price book", () => {
    expect(checkoutOffer("hosted-launch-monthly").unitAmountCents).toBe(priceBookOffer("hosted-launch").price * 100);
    expect(checkoutOffer("hosted-launch-annual").unitAmountCents).toBe(priceBookTerm("hostedLaunchAnnual") * 100);
    expect(checkoutOffer("hosted-growth-monthly").unitAmountCents).toBe(priceBookOffer("hosted-growth").price * 100);
    expect(checkoutOffer("hosted-growth-annual").unitAmountCents).toBe(priceBookTerm("hostedGrowthAnnual") * 100);
    expect(checkoutOffer("concierge-deposit").unitAmountCents).toBe(priceBookTerm("waitlistDeposit") * 100);
  });

  it("carries the right modes and intervals", () => {
    expect(checkoutOffer("hosted-launch-monthly")).toMatchObject({ mode: "subscription", interval: "month" });
    expect(checkoutOffer("hosted-growth-annual")).toMatchObject({ mode: "subscription", interval: "year" });
    expect(checkoutOffer("concierge-deposit").mode).toBe("payment");
    expect(checkoutOffer("concierge-deposit").interval).toBeUndefined();
    expect(CHECKOUT_OFFERS).toHaveLength(5);
  });

  it("rejects unknown keys", () => {
    expect(() => checkoutOffer("concierge-build")).toThrow();
    expect(isCheckoutOfferKey("hosted-launch-monthly")).toBe(true);
    expect(isCheckoutOfferKey("ai-workspace")).toBe(false);
    expect(isCheckoutOfferKey(42)).toBe(false);
  });
});

describe("checkout session form", () => {
  it("builds a subscription session with the book amount", () => {
    const form = buildCheckoutSessionForm(checkoutOffer("hosted-launch-annual"), "https://pingfyd.com");
    expect(form.get("mode")).toBe("subscription");
    expect(form.get("line_items[0][price_data][unit_amount]")).toBe("29000");
    expect(form.get("line_items[0][price_data][recurring][interval]")).toBe("year");
    expect(form.get("success_url")).toContain("{CHECKOUT_SESSION_ID}");
    expect(form.get("metadata[offer]")).toBe("hosted-launch-annual");
  });

  it("builds a one-time session with no recurring block", () => {
    const form = buildCheckoutSessionForm(checkoutOffer("concierge-deposit"), "https://pingfyd.com");
    expect(form.get("mode")).toBe("payment");
    expect(form.get("line_items[0][price_data][unit_amount]")).toBe("50000");
    expect(form.get("line_items[0][price_data][recurring][interval]")).toBeNull();
  });
});

describe("webhook signature verification", () => {
  const secret = "whsec_test_dummy";
  const body = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
  const now = 1_800_000_000;

  function headerFor(payload: string, ts: number, key: string): string {
    const sig = createHmac("sha256", key).update(`${ts}.${payload}`).digest("hex");
    return `t=${ts},v1=${sig}`;
  }

  it("accepts a correctly signed payload", () => {
    expect(verifyWebhookSignature(body, headerFor(body, now, secret), secret, now)).toBe(true);
  });

  it("rejects a tampered body, a wrong secret, a stale timestamp, and a missing header", () => {
    expect(verifyWebhookSignature(body + " ", headerFor(body, now, secret), secret, now)).toBe(false);
    expect(verifyWebhookSignature(body, headerFor(body, now, "whsec_other"), secret, now)).toBe(false);
    expect(verifyWebhookSignature(body, headerFor(body, now - 3600, secret), secret, now)).toBe(false);
    expect(verifyWebhookSignature(body, null, secret, now)).toBe(false);
    expect(verifyWebhookSignature(body, "garbage", secret, now)).toBe(false);
  });
});

describe("session creation", () => {
  const OLD = process.env.STRIPE_SECRET_KEY;
  afterEach(() => {
    if (OLD === undefined) delete process.env.STRIPE_SECRET_KEY;
    else process.env.STRIPE_SECRET_KEY = OLD;
    jest.restoreAllMocks();
  });

  it("builds the refund form, full by default and partial by amount", () => {
    const full = buildRefundForm("pi_123");
    expect(full.get("payment_intent")).toBe("pi_123");
    expect(full.get("amount")).toBeNull();
    const partial = buildRefundForm("pi_123", 1200);
    expect(partial.get("amount")).toBe("1200");
  });

  it("creates a refund against the Stripe API", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_example";
    const fetchMock = jest.fn(async (url: string, init: { body: URLSearchParams }) => {
      expect(url).toBe("https://api.stripe.com/v1/refunds");
      expect(init.body.get("payment_intent")).toBe("pi_123");
      return { ok: true, status: 200, json: async () => ({ id: "re_123", status: "succeeded" }) };
    });
    global.fetch = fetchMock as unknown as typeof fetch;
    const refund = await createRefund("pi_123");
    expect(refund).toEqual({ id: "re_123", status: "succeeded" });
    delete process.env.STRIPE_SECRET_KEY;
  });

  it("reports unconfigured without a secret key", () => {
    delete process.env.STRIPE_SECRET_KEY;
    expect(paymentsConfigured()).toBe(false);
  });

  it("creates a session against the Stripe API with the catalog amount", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_dummy";
    const fetchMock = jest.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ id: "cs_test_123", url: "https://checkout.stripe.com/c/cs_test_123" }),
    }));
    global.fetch = fetchMock as unknown as typeof fetch;
    const result = await createCheckoutSession("hosted-growth-monthly", "https://pingfyd.com");
    expect(result).toEqual({ id: "cs_test_123", url: "https://checkout.stripe.com/c/cs_test_123" });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.stripe.com/v1/checkout/sessions");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer sk_test_dummy");
    expect(String(init.body)).toContain("unit_amount%5D=5900");
  });

  it("throws when Stripe refuses", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_dummy";
    global.fetch = jest.fn(async () => ({
      ok: false,
      status: 402,
      json: async () => ({ error: { message: "card error" } }),
    })) as unknown as typeof fetch;
    await expect(createCheckoutSession("hosted-launch-monthly", "https://pingfyd.com")).rejects.toThrow(
      "stripe_session_create_failed",
    );
  });
});
