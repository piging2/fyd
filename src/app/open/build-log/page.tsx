import { buildBreadcrumbJsonLd } from "@/lib/structured-data";
import type { Metadata } from "next";
import { getTenant } from "@/lib/tenant-config";
import Link from "next/link";
import { Container, Section } from "@/components/section";
import { buildLog } from "@/lib/build-log";

export const dynamic = "force-static";
export const revalidate = 3600;

const siteUrl =
  getTenant().domain ??
  (process.env.VERCEL_URL
    ? "https://" + process.env.VERCEL_URL
    : "https://pingfyd.com");

const TITLE = "Build Log: Every Production Deploy, On the Record";
const DESCRIPTION =
  "The production build log for pingfyd.com, generated from the deployment record itself: every gated deploy that shipped, dated, newest first, nothing kept by hand.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/open/build-log" },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: siteUrl + "/open/build-log",
    images: [{ url: "/brand/og-card.webp", width: 1200, height: 630, alt: "PingFyd" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/brand/og-card.webp"],
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function BuildLogPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([{ name: "Home", url: "https://pingfyd.com" }, { name: "Open", url: "https://pingfyd.com/open" }, { name: "Build log", url: "https://pingfyd.com/open/build-log" }]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <Section className="bg-deep">
        <Container className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.12em]"><span className="text-honey">Open · Build log</span></p>
          <h1 className="mt-4 font-display text-4xl font-bold text-text-on-dark sm:text-5xl">
            Every production deploy, on the record.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-text-on-dark/90">
            This log is generated from the deployment record of this site, not kept by hand, so it
            cannot drift from what actually shipped. Every entry passed the full gate set before it
            deployed: type check, production build, and the test suite. The log refreshes with each
            new deploy, so the newest deployment appears here alongside the next one.
          </p>
        </Container>
      </Section>

      <Section>
        <Container className="max-w-4xl">
          {buildLog.map((entry, i) => (
            <article key={entry.sha} className={i === 0 ? "pb-8" : "border-t border-border py-8"}>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-xl font-bold text-text">{entry.title}</h2>
                <p className="text-sm text-text-muted">{entry.date}</p>
              </div>
              <p className="mt-2 text-xs uppercase tracking-wide text-text-muted">
                Version {entry.sha}
              </p>
            </article>
          ))}

          <div className="border-t border-border pt-10">
            <p className="text-text-muted">
              The build log is one of the open surfaces: the same record a prospect can check
              against the site in front of them.{" "}
              <Link href="/open" className="font-medium text-honey-text underline-offset-4 hover:underline">
                Back to Building in the Open
              </Link>
            </p>
          </div>
        </Container>
      </Section>
    </>
  );
}
