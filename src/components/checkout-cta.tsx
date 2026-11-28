"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { checkoutOffer, type CheckoutOfferKey } from "@/lib/checkout-offers";
import { formatPrice } from "@/lib/price-book";

/**
 * Checkout entry points. Nothing here renders a working checkout
 * control until /api/payments/status reports the server configured:
 * an unconfigured surface shows the honest fallback (the contact
 * link, or nothing), never a button that cannot complete.
 */

type CheckoutStatus = "unknown" | "on" | "off";

function useCheckoutStatus(): CheckoutStatus {
  const [status, setStatus] = useState<CheckoutStatus>("unknown");
  useEffect(() => {
    let live = true;
    fetch("/api/payments/status")
      .then((r) => r.json())
      .then((b: { configured?: boolean }) => {
        if (live) setStatus(b.configured ? "on" : "off");
      })
      .catch(() => {
        if (live) setStatus("off");
      });
    return () => {
      live = false;
    };
  }, []);
  return status;
}

async function startCheckout(offerKey: CheckoutOfferKey): Promise<string | null> {
  try {
    const res = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ offer: offerKey }),
    });
    const body = (await res.json().catch(() => null)) as { url?: string } | null;
    return body?.url ?? null;
  } catch {
    return null;
  }
}

const PRIMARY = cn(
  buttonVariants({ variant: "primary" }),
  "bg-honey text-honey-foreground shadow-warm hover:bg-honey-hover",
);
const UNAVAILABLE = "Checkout is unavailable right now. Use the contact form and we will set it up with you.";

export function CheckoutButton({
  offerKey,
  label,
  note,
  fallback = "none",
}: {
  offerKey: CheckoutOfferKey;
  label: string;
  note?: string;
  fallback?: "none" | "contact";
}) {
  const status = useCheckoutStatus();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (status !== "on") {
    if (fallback === "contact") {
      return (
        <Link href="/contact" className="font-medium text-honey-text underline-offset-4 hover:underline">
          {label}
        </Link>
      );
    }
    return null;
  }
  return (
    <span className="inline-block">
      <button
        type="button"
        disabled={busy}
        className={cn(PRIMARY, "disabled:opacity-60")}
        onClick={async () => {
          setBusy(true);
          setError(null);
          const url = await startCheckout(offerKey);
          if (url) {
            window.location.href = url;
          } else {
            setBusy(false);
            setError(UNAVAILABLE);
          }
        }}
      >
        {busy ? "Opening checkout..." : label}
      </button>
      {error ? <span className="mt-2 block text-sm text-text-muted">{error}</span> : null}
      {note ? <span className="mt-2 block text-sm text-text-muted">{note}</span> : null}
    </span>
  );
}

type Plan = "launch" | "growth";
type Billing = "monthly" | "annual";

function offerKeyFor(plan: Plan, billing: Billing): CheckoutOfferKey {
  return `hosted-${plan}-${billing}` as CheckoutOfferKey;
}

export function HostedPlanCheckout() {
  const status = useCheckoutStatus();
  const [plan, setPlan] = useState<Plan>("launch");
  const [billing, setBilling] = useState<Billing>("monthly");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status !== "on") {
    return (
      <p className="mt-8">
        <Link href="/contact" className={PRIMARY}>
          Start Hosted DIY
        </Link>
      </p>
    );
  }

  const key = offerKeyFor(plan, billing);
  const offer = checkoutOffer(key);
  const amount = formatPrice(offer.unitAmountCents / 100);
  const per = billing === "monthly" ? "/mo" : "/yr";
  const toggle = (active: boolean) =>
    cn(
      "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
      active
        ? "border-transparent bg-honey text-honey-foreground"
        : "border-border text-text-muted hover:text-text",
    );

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Plan">
        <button type="button" aria-pressed={plan === "launch"} className={toggle(plan === "launch")} onClick={() => setPlan("launch")}>
          Launch {formatPrice(checkoutOffer("hosted-launch-monthly").unitAmountCents / 100)}/mo
        </button>
        <button type="button" aria-pressed={plan === "growth"} className={toggle(plan === "growth")} onClick={() => setPlan("growth")}>
          Growth {formatPrice(checkoutOffer("hosted-growth-monthly").unitAmountCents / 100)}/mo
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label="Billing period">
        <button type="button" aria-pressed={billing === "monthly"} className={toggle(billing === "monthly")} onClick={() => setBilling("monthly")}>
          Monthly
        </button>
        <button type="button" aria-pressed={billing === "annual"} className={toggle(billing === "annual")} onClick={() => setBilling("annual")}>
          Annual, two months free
        </button>
      </div>
      <p className="mt-4 text-[15px] text-text-muted">
        {offer.name}: <span className="font-semibold text-text">{amount}{per}</span>
        {billing === "annual" ? ", billed once a year" : ", billed monthly"}.
      </p>
      <p className="mt-4">
        <button
          type="button"
          disabled={busy}
          className={cn(PRIMARY, "disabled:opacity-60")}
          onClick={async () => {
            setBusy(true);
            setError(null);
            const url = await startCheckout(key);
            if (url) {
              window.location.href = url;
            } else {
              setBusy(false);
              setError(UNAVAILABLE);
            }
          }}
        >
          {busy ? "Opening checkout..." : "Start Hosted DIY"}
        </button>
      </p>
      {error ? <p className="mt-2 text-sm text-text-muted">{error}</p> : null}
      <p className="mt-2 text-sm text-text-muted">
        30-day money-back guarantee. One email gets a full refund.{" "}
        <Link href="#guarantee" className="font-medium text-honey-text underline-offset-4 hover:underline">
          Full terms
        </Link>
      </p>
    </div>
  );
}
