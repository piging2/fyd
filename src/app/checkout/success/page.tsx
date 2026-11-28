import type { Metadata } from "next";
import Link from "next/link";
import { checkoutOffer } from "@/lib/checkout-offers";
import { paymentsConfigured, retrieveCheckoutSession } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Payment status | PingFyd",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function formatCents(cents: number | null): string {
  if (cents === null) return "";
  return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;
  let paid = false;
  let offerName = "";
  let amount = "";
  if (sessionId && paymentsConfigured()) {
    const session = await retrieveCheckoutSession(sessionId).catch(() => null);
    if (session && session.paymentStatus === "paid") {
      paid = true;
      amount = formatCents(session.amountTotalCents);
      if (session.offerKey) {
        try {
          offerName = checkoutOffer(session.offerKey).name;
        } catch {
          offerName = "";
        }
      }
    }
  }
  return (
    <main className="mx-auto max-w-3xl px-6 py-24">
      {paid ? (
        <>
          <h1 className="text-3xl font-bold text-text">Payment confirmed</h1>
          <p className="mt-4 text-lg text-text-muted">
            {offerName ? <>Your payment for {offerName}</> : <>Your payment</>}
            {amount ? <> of {amount}</> : null} went through. Stripe emailed your receipt
            {offerName.startsWith("Concierge") ? <>. Your deposit is credited in full toward your Build or Retainer, and we will contact you about your place in the queue</> : <>. We will contact you at the email you used at checkout to start onboarding</>}.
          </p>
        </>
      ) : (
        <>
          <h1 className="text-3xl font-bold text-text">We could not confirm this payment yet</h1>
          <p className="mt-4 text-lg text-text-muted">
            If you completed checkout, the confirmation can take a moment to reach us. If the charge
            appears on your statement, it went through. Anything unclear, reach us through the contact
            page and we will sort it out.
          </p>
        </>
      )}
      <p className="mt-8">
        <Link href="/tiers" className="font-semibold text-primary hover:underline">
          Back to the tiers
        </Link>
        {" · "}
        <Link href="/contact" className="font-semibold text-primary hover:underline">
          Contact
        </Link>
      </p>
    </main>
  );
}
