import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Checkout cancelled | PingFyd",
  robots: { index: false, follow: false },
};

export default function CheckoutCancelPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-24">
      <h1 className="text-3xl font-bold text-text">Checkout cancelled</h1>
      <p className="mt-4 text-lg text-text-muted">
        Nothing was charged. Your card was not billed, and no subscription was started. If something
        about the pricing or the terms was unclear, the tiers page lays it all out, and the contact
        page reaches a human.
      </p>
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
