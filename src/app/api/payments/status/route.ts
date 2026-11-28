import { NextResponse } from "next/server";
import { paymentsConfigured } from "@/lib/payments";

export const dynamic = "force-dynamic";

/** Whether checkout is genuinely enabled, for CTA rendering. */
export async function GET() {
  return NextResponse.json({ configured: paymentsConfigured() });
}
