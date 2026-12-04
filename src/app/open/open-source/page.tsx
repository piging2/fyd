import { buildBreadcrumbJsonLd } from "@/lib/structured-data";
import type { Metadata } from "next";
import { getTenant } from "@/lib/tenant-config";
import Link from "next/link";
import { Container, Section } from "@/components/section";

export const dynamic = "force-static";
export const revalidate = 3600;

const siteUrl =
  getTenant().domain ??
  (process.env.VERCEL_URL
    ? "https://" + process.env.VERCEL_URL
    : "https://pingfyd.com");

const TITLE = "Open Source: PingFyd Runtime, the PING Replay Kernel";
const DESCRIPTION =
  "PingFyd's open source: pingfyd-runtime, the deterministic replay kernel behind our evidence systems, its constitution, object model, and proofs, public on GitHub.";

const REPO = "https://github.com/ngesk2/pingfyd-runtime";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/open/open-source" },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: siteUrl + "/open/open-source",
    images: [{ url: "/brand/og-card.webp", width: 1200, height: 630, alt: "PingFyd" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/brand/og-card.webp"],
    title: TITLE,
    description: DESCRIPTION,
  },
};

const DOCUMENTS = [
  "CRX_CONSTITUTION.md",
  "CRX_OBJECT_MODEL.md",
  "CRX_ARCHITECTURE_AND_DEPLOYMENT.md",
  "CRX_OPERATOR_RUNTIME.md",
  "CRX_PROOFS_AND_AUDIT.md",
];

const PRINCIPLES = [
  "One constitutional owner per capability.",
  "Evidence before claims: a commit is evidence; a claim is not.",
  "Deterministic replay.",
];

export default function OpenSourcePage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([{ name: "Home", url: "https://pingfyd.com" }, { name: "Open", url: "https://pingfyd.com/open" }, { name: "Open source", url: "https://pingfyd.com/open/open-source" }]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <Section className="bg-deep">
        <Container className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.12em]"><span className="text-honey">Open · Open source</span></p>
          <h1 className="mt-4 font-display text-4xl font-bold text-text-on-dark sm:text-5xl">
            The kernel is public. Read the constitution.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-text-on-dark/90">
            pingfyd-runtime is the deterministic replay kernel for PingFyd's evidence and knowledge
            systems: a constitutional object model, canonical hashing, a DAG-validated commit
            service, and revocation and witness evidence, built so small-business automation can
            be replayed and audited instead of trusted on assertion. It is early-stage,
            single-author work, and it is public on GitHub.
          </p>
          <p className="mt-6">
            <a
              href={REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-honey px-8 py-2 text-center font-semibold text-honey-foreground transition-colors hover:bg-honey-hover"
            >
              ngesk2/pingfyd-runtime on GitHub
            </a>
          </p>
        </Container>
      </Section>

      <Section>
        <Container className="max-w-4xl">
          <h2 className="text-2xl font-bold text-text">What it is</h2>
          <p className="mt-3 max-w-2xl text-text-muted">
            A constitutional replay kernel: every commit is evidence, and the system is built to
            be replayed and audited rather than trusted on assertion. The frozen object model
            defines seven concepts: Identity, Object, Placement, Host, Owner, Revocation, and
            Witness. The commit service in kernel/commit-service carries canonical hashing and
            DAG validation, and the certification directory holds the evidence for the kernel
            hardening work.
          </p>

          <h2 className="mt-10 text-2xl font-bold text-text">The governing documents</h2>
          <p className="mt-3 max-w-2xl text-text-muted">
            The repository carries its own constitution and governing documents. Start with the
            constitution, then the object model:
          </p>
          <ul className="mt-4 space-y-2">
            {DOCUMENTS.map((doc) => (
              <li key={doc} className="font-mono text-sm text-text">{doc}</li>
            ))}
          </ul>

          <h2 className="mt-10 text-2xl font-bold text-text">Principles</h2>
          <ul className="mt-4 space-y-2">
            {PRINCIPLES.map((line) => (
              <li key={line} className="text-text">{line}</li>
            ))}
          </ul>

          <h2 className="mt-10 text-2xl font-bold text-text">Clone it</h2>
          <p className="mt-3 max-w-2xl text-text-muted">
            The repository is public. Clone it and start with CRX_CONSTITUTION.md and the docs
            directory:
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg bg-deep p-4 font-mono text-sm text-text-on-dark">
            git clone https://github.com/ngesk2/pingfyd-runtime.git
          </pre>

          <h2 className="mt-10 text-2xl font-bold text-text">Status, stated plainly</h2>
          <p className="mt-3 max-w-2xl text-text-muted">
            Early-stage, single-author work. No releases published yet. Issues and reading are
            welcome on the repository; what the kernel proves today is in its certification
            evidence, and this page claims nothing beyond what the repository itself carries.
          </p>

          <div className="border-t border-border pt-10 mt-10">
            <p className="text-text-muted">
              The open source page is one of the open surfaces, next to the{" "}
              <Link href="/open/build-log" className="font-medium text-honey-text underline-offset-4 hover:underline">
                build log
              </Link>
              , which records every production deploy of this site.{" "}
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
