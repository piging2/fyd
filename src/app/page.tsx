import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section, SectionHeading } from "@/components/section";
import { CTASection } from "@/components/cta-section";
import { ScrollReveal } from "@/components/scroll-reveal";
import { Reveal } from "@/components/reveal";
import { ProofRail } from "@/components/proof-rail";
import PigiGif from "@/components/pigi-gif";
import { NewsletterSignup } from "@/components/newsletter-signup";
import { SocialsHub } from "@/components/socials-hub";
import { PingWordmark } from "@/components/ping-wordmark";
import { BlueprintGrid } from "@/components/blueprint-grid";
import { MaturityLabel, type Maturity } from "@/components/maturity-label";
import { buildPortalProjection, HOMEPAGE_CIRCLE_SITE_IDS } from "@/fyd/preview/pipeline";
import { HomeCircles, type HomePortal } from "@/fyd/ui/home-circles";
import {
  KnowledgeLoop,
  BusinessGraph,
  AgentAuthority,
  ReplayEvidence,
  MultiRuntime,
  TenantModel,
  HeroEvidenceCard,
} from "@/components/architecture";
import { getTenant } from "@/lib/tenant-config";
import { socialDestinations } from "@/lib/longping-media";
import { getFeaturedVideo } from "@/lib/latest-video";
import { VideoCard } from "@/components/video-card";

const siteUrl =
  getTenant().domain ??
  (process.env.VERCEL_URL
    ? "https://" + process.env.VERCEL_URL
    : "https://pingfyd.com");

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "PingFyd: More customers found, followed up with, and kept",
  description: "PING is an evolving intelligence system: continuity, agent infrastructure, evidence and provenance, for AI agents and the businesses they serve. With receipts.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: "PingFyd: More customers found, followed up with, and kept",
    description: "PING is an evolving intelligence system: continuity, agent infrastructure, evidence and provenance, for AI agents and the businesses they serve. With receipts.",
    url: siteUrl + "/",
    images: [{ url: "/brand/og-card.webp", width: 1200, height: 630, alt: "PingFyd" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/brand/og-card.webp"],
    title: "PingFyd: More customers found, followed up with, and kept",
    description: "PING is an evolving intelligence system: continuity, agent infrastructure, evidence and provenance, for AI agents and the businesses they serve. With receipts.",
  },
};

/* Eyebrow taxonomy, picked once and used relentlessly:
   /live /truth /observe /remember /connect /act /prove /govern /run /applied /status /follow */

interface LoopBeat {
  eyebrow: string;
  verb: string;
  line: string;
  bullets: string[];
  labels: Maturity[];
}

const LOOP_BEATS: LoopBeat[] = [
  {
    eyebrow: "/observe",
    verb: "OBSERVE",
    line: "It notices what happens.",
    bullets: [
      "Raw input: a call, an email, a form, an API.",
      "Recorded with timestamp, source, and version.",
      "Nothing silently dropped at the door.",
    ],
    labels: ["Built"],
  },
  {
    eyebrow: "/remember",
    verb: "REMEMBER",
    line: "It writes it down, and keeps it.",
    bullets: [
      "Canonical events with envelope validation.",
      "Append-only store, now DB-enforced: the trigger rejects UPDATE and DELETE. TRUNCATE is not covered.",
      "Reads and writes require authentication, enforced live.",
    ],
    labels: ["Live"],
  },
  {
    eyebrow: "/connect",
    verb: "CONNECT",
    line: "It connects the call to the customer to the job.",
    bullets: [
      "A customer called. That created a lead, which became a project.",
      "Generic knowledge graph built and exported.",
      "Business-domain graph is direction. Neo4j adapter is experimental.",
    ],
    labels: ["Built", "Experimental", "Direction"],
  },
  {
    eyebrow: "/act",
    verb: "ACT",
    line: "It does the work, within the limits you set.",
    bullets: [
      "Missions run live on Oracle: LEAD_FOLLOWUP completed end to end through the patched event door, plus real Python and agent work orders (captured 2026-09-16/17).",
      "Worker runtime built. 150 executions in the captured 2026-07-28 run. Retry/dead-letter path verified live: 12/12 assertions.",
      "IntelligenceWorker registered dormant. Off until needed.",
    ],
    labels: ["Live", "Experimental"],
  },
  {
    eyebrow: "/prove",
    verb: "PROVE",
    line: "Every answer shows its work.",
    bullets: [
      "Evidence chain: event, mission, agent, action, result, witness, lineage.",
      "Witness records attest who acted under what authority.",
      "Deterministic replay machinery exists. No replay run captured yet.",
    ],
    labels: ["Built", "Experimental"],
  },
];

const AUTHORITY_LAYERS = [
  {
    n: "1",
    title: "DEFAULT DENY",
    detail: "Nothing is permitted unless granted. The gateway answers 401 without credentials, on reads as well as writes.",
    status: "Live" as Maturity,
  },
  {
    n: "2",
    title: "SCOPED GRANTS",
    detail: "Capabilities are explicit: which agent may do what, under which mission. A fail-closed CapabilityAuthority has enforced this on the live gateway since 2026-09-15, and the delegation issuance decision was implemented and tested 18/18 (captured 2026-09-17). Explicit grants, not vibes.",
    status: "Live" as Maturity,
  },
  {
    n: "3",
    title: "AUDIT AND REPLAY",
    detail: "Every grant and action leaves evidence. Important behavior can be re-executed and compared.",
    status: "Experimental" as Maturity,
  },
];

const STATUS_STRIP: { label: string; detail: string; status: Maturity }[] = [
  { label: "Event plane", detail: "Gateway healthy, authentication enforced on reads and writes. POST /events bypass closed live; scheduler resumes after restart.", status: "Live" },
  { label: "Canonical events", detail: "Envelope validation, append-only store. Trigger rejects UPDATE/DELETE (captured 2026-09-16/17). TRUNCATE not covered.", status: "Live" },
  { label: "Tenant registry", detail: "Postgres-backed registration. Multi-tenant isolation not evidenced live.", status: "Built" },
  { label: "Knowledge graph", detail: "Generic graph built and exported.", status: "Built" },
  { label: "Neo4j adapter", detail: "Thin REST adapter, priority 7. Not connected live.", status: "Experimental" },
  { label: "Agents", detail: "Worker runtime built. IntelligenceWorker registered dormant. First scoped Hermes WorkOrder executed 2026-09-17 (exit 0, independently verified).", status: "Experimental" },
  { label: "Evidence and witness", detail: "Evidence authority and witness modules built.", status: "Built" },
  { label: "Deterministic replay", detail: "Kernel replay machinery exists. No replay run captured yet.", status: "Experimental" },
  { label: "Multi-runtime convergence", detail: "Captured 2026-09-16/17: the JS mission runtime plus a Python executor plus a scoped Hermes WorkOrder, one authority, shared evidence. Not a fleet yet.", status: "Built" },
  { label: "Business graph", detail: "No business-domain graph subsystem yet.", status: "Direction" },
  { label: "Oracle execution", detail: "Live on Oracle (ping-core-01, native arm64). Backup set created on-box 2026-09-17: pg_dump, Qdrant snapshot, clean source tarball. Same host only, no automation yet.", status: "Experimental" },
  { label: "Cloud execution", detail: "No deployment target yet.", status: "Direction" },
  { label: "Playbooks and institutional memory", detail: "Captured 2026-09-16/17: proposal to approval to activation to execution to outcome to a revision gated on Nolan, then replay and witness, all in test namespace. Three wiring gaps documented.", status: "Built" },
];

const CHANGELOG = [
  { date: "2026-09-16", hash: "c5f7808", note: "history rewrite preparation complete" },
  { date: "2026-09-16", hash: "81336402", note: "Git LFS preparation complete" },
  { date: "2026-09-16", hash: "15d0a9b8", note: "publication transport blocked" },
];

export const revalidate = 3600;

export default async function HomePage() {
  const featuredVideo = await getFeaturedVideo();
  const tenant = getTenant();
  const homePortals: HomePortal[] = HOMEPAGE_CIRCLE_SITE_IDS.flatMap((id) => { const pr = buildPortalProjection(id); return pr ? [{ siteId: id, projection: pr }] : []; });
  return (
    <>
      {/* 01 HERO: the living system moment */}
      <Section size="minor" className="relative overflow-hidden bg-deep py-8 sm:py-20">
        <div aria-hidden="true" className="hero-gradient-field" />
        <div aria-hidden="true" className="hero-signal-field" />
        <BlueprintGrid />
        <Container className="relative">
          <p className="mb-4 font-mono text-xs font-bold uppercase tracking-widest text-honey">/live</p>
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="min-w-0">
              <div className="mb-6">
                <PingWordmark className="scale-125 origin-left" />
              </div>
              <p className="text-lg font-medium text-honey">{tenant.tagline}</p>
              <h1 className="mt-4 text-4xl font-bold text-text-on-dark sm:text-5xl lg:text-6xl" style={{ lineHeight: 'var(--leading-display)', letterSpacing: 'var(--tracking-display)' }}>
                More customers found,{" "}
                <span className="text-text-on-dark/55">followed up with, and kept.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg text-text-on-dark/90" style={{ lineHeight: 'var(--leading-body)' }}>
                PingFyd is a front desk and a memory for your business. Your phones get answered, every customer gets followed up with, the busywork gets handled, and your website puts you in front of more of the right people. We film and publish the work as we go, so you can see exactly what you are getting.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-honey px-8 py-2 text-center font-semibold text-honey-foreground transition-colors hover:bg-honey-hover"
                >
                  Let's talk about your business
                </Link>
                <a
                  href={featuredVideo.watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-text-on-dark/30 px-8 py-2 text-center font-semibold text-text-on-dark transition-colors hover:bg-text-on-dark/10"
                >
                  Watch the latest film
                </a>
              </div>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <Link href="#architecture" className="font-medium text-text-on-dark/70 underline-offset-4 hover:text-honey hover:underline">
                  Explore the architecture
                </Link>
                <Link href="#ping-social" className="font-medium text-text-on-dark/70 underline-offset-4 hover:text-honey hover:underline">
                  PingFyd
                </Link>
                <Link href="/blog" className="font-medium text-text-on-dark/70 underline-offset-4 hover:text-honey hover:underline">
                  Browse engineering notes
                </Link>
              </div>
              <p className="mt-4 max-w-xl text-base text-text-on-dark/75" style={{ lineHeight: 'var(--leading-body)' }}>
                Underneath sits PING, the system that remembers how your business runs. What a
                customer told you last spring is still there when you need it, instead of lost
                in someone's inbox.
              </p>
              <p className="mt-6 text-sm text-text-on-dark/60">
                This site runs on the same system, and it is still under construction. The
                maturity labels on this page say what is real today.
              </p>
            </div>
            <div className="entrance-rise entrance-rise-late">
              <div className="hero-parallax">
                <HeroEvidenceCard />
              </div>
            </div>
          </div>
          <section aria-labelledby="business-spotlight" className="mt-8 rounded-2xl border border-text-on-dark/15 bg-deep-2/60 p-6">
            <h2 id="business-spotlight" className="text-2xl font-bold text-text-on-dark sm:text-3xl" style={{ lineHeight: 'var(--leading-display)', letterSpacing: 'var(--tracking-display)' }}>
              Get featured, and get found by more customers.
            </h2>
            <p className="mt-3 text-text-on-dark/85" style={{ lineHeight: 'var(--leading-body)' }}>
              We feature exceptional local businesses in our Top Ranked groups and on this site, free. A feature puts your name, your work, and your reviews in front of people who are ready to hire, and it costs nothing to apply.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/nominate"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-text-on-dark/30 px-8 py-2 text-center font-semibold text-text-on-dark transition-colors hover:bg-text-on-dark/10"
              >
                Nominate a business
              </Link>
              <Link
                href="/apply"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-honey px-8 py-2 text-center font-semibold text-honey-foreground transition-colors hover:bg-honey-hover"
              >
                Apply for a feature
              </Link>
              <Link
                href="/assessment"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-text-on-dark/30 px-8 py-2 text-center font-semibold text-text-on-dark transition-colors hover:bg-text-on-dark/10"
              >
                Explore an assessment
              </Link>
            </div>
            <p className="mt-4 text-sm text-text-on-dark/70">
              Applying covers your own business. Nominating points us to a
              business you admire: message us on Facebook with its name.
              Featuring is free to apply for, and selection is not promised.
            </p>
          </section>
        </Container>
      </Section>

      {/* Trademark disclaimer: placed directly above the portal
          circles, whose faces are the logos of the displayed businesses. */}
      <div
        id="featured-business-disclosure"
        className={homePortals.length ? "relative min-h-[13rem] bg-background sm:min-h-0" : "relative bg-background"}
      >
        <Container className={homePortals.length ? "max-w-5xl py-6 pr-20 sm:pr-6" : "max-w-5xl py-6"}>
          <p className="text-base leading-relaxed text-text">
            The logos on this page belong to their respective owners,
            shown for identification and free promotion only. This site
            is not affiliated with, endorsed by, sponsored by, or
            officially connected to any business displayed.
          </p>
          <Link
            id="featured-business-demos"
            href="/fyd#see"
            className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-honey-text underline-offset-4 hover:underline focus-visible:underline"
          >
            Explore business demos
          </Link>
        </Container>
      </div>

      {/* Portal margin: PING circles inhabit unused peripheral space only. Geometry, not breakpoints, decides whether a slot is honest. */}
      <HomeCircles portals={homePortals} />

      {/* Brand beat: Pigi at work, directly under the hero. A compact
          band, not a full section: the figure sits in the page rhythm
          between the portal circles and What We Make (owner order
          2026-11-10, GIF whitespace). */}
      <div className="pb-10 pt-2">
        <Container className="max-w-5xl">
          <figure className="mx-auto max-w-xl">
            <div className="overflow-hidden rounded-2xl border border-border-soft bg-surface">
              <PigiGif
                gif="/brand/pigi-call-center-variant2.gif"
                webm="/brand/pigi-call-center-variant2.webm"
                poster="/brand/pigi-call-center-variant2-poster.webp"
                width={414}
                height={231}
                eager
                alt="Pigi, a golden mascot in a purple suit, working a busy call center desk with a phone at each ear and a tablet in hand, five star reviews and a service map on the wall behind"
              />
            </div>
            <figcaption className="mt-2 text-center text-sm text-text-muted">
              Pigi on the phones. Every call answered, every job on the board.
            </figcaption>
          </figure>
        </Container>
      </div>

      {/* 01a WHAT WE MAKE: the studio output, in the copy pack's words */}
      <Section size="minor">
        <Container className="max-w-5xl">
          <Reveal>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-honey-text">/make</p>
            <h2 className="mt-4 text-3xl font-bold text-text sm:text-4xl" style={{ lineHeight: 'var(--leading-display)', letterSpacing: 'var(--tracking-display)' }}>
              The proof is published
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <Reveal className="h-full">
              <div className="h-full rounded-lg border border-border-soft bg-surface p-5">
                <h3 className="font-bold text-text">Long-form films</h3>
                <p className="mt-2 text-sm text-text-muted">We build real systems for real businesses and film what actually happens, start to finish. Multi-hour documentaries, with every finished minute verified before it counts.</p>
              </div>
            </Reveal>
            <Reveal delay={90} className="h-full">
              <div className="h-full rounded-lg border border-border-soft bg-surface p-5">
                <h3 className="font-bold text-text">Shorts</h3>
                <p className="mt-2 text-sm text-text-muted">One idea, one proof, one payoff. Clips are cut only from finished, accepted footage.</p>
              </div>
            </Reveal>
            <Reveal delay={180} className="h-full">
              <div className="h-full rounded-lg border border-border-soft bg-surface p-5">
                <h3 className="font-bold text-text">Investigations</h3>
                <p className="mt-2 text-sm text-text-muted">The engineering behind the films, published with logs, timestamps, and receipts, so any claim on this site can be checked.</p>
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* 01a2 HOW WE WORK: the three rules the studio can prove */}
      <Section size="minor" className="bg-deep">
        <Container className="max-w-5xl">
          <ProofRail />
        </Container>
      </Section>

      {/* 01b OFFERS AND PATHS: the offer architecture, compact and honest */}
      <Section size="minor" className="bg-surface-2">
        <Container className="max-w-5xl">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-honey-text">/offers</p>
          <h2 id="offers" className="mt-4 text-3xl font-bold text-text sm:text-4xl" style={{ lineHeight: 'var(--leading-display)', letterSpacing: 'var(--tracking-display)' }}>
            What PingFyd can do for your business
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-lg border border-border-soft bg-surface p-5">
              <h3 className="font-bold text-text">Business Spotlight</h3>
              <p className="mt-2 text-sm text-text-muted">Exceptional Western Colorado businesses, featured in the Top Ranked groups and on PING&apos;s pages. Free to apply.</p>
              <Link href="/apply" className="mt-3 inline-block font-medium text-honey-text hover:underline">Apply for a feature</Link>
            </div>
            <div className="rounded-lg border border-border-soft bg-surface p-5">
              <h3 className="font-bold text-text">Find what is wasting your time and money</h3>
              <p className="mt-2 text-sm text-text-muted">A scoped introductory assessment: what is wasting time or money, the root cause, and what would genuinely improve it.</p>
              <p className="mt-2 text-sm text-text-muted">The first thing it reads is what a customer finds today: your hours, your phone number, and your site, checked against each other. When those disagree, that is usually the first thing worth fixing.</p>
              <Link href="/assessment" className="mt-3 inline-block font-medium text-honey-text hover:underline">Explore the assessment</Link>
            </div>
            <div className="rounded-lg border border-border-soft bg-surface p-5">
              <h3 className="font-bold text-text">Digital Concierge and business websites</h3>
              <p className="mt-2 text-sm text-text-muted">An always-on front desk for your business, and a website built from your business understanding. Delivered today as bespoke PingFyd engagements.</p>
              <Link href="/products" className="mt-3 inline-block font-medium text-honey-text hover:underline">See it in Products</Link>
            </div>
            <div className="rounded-lg border border-border-soft bg-surface p-5">
              <h3 className="font-bold text-text">A memory for your business</h3>
              <p className="mt-2 text-sm text-text-muted">Systems that remember how your business works and take over the repetitive parts, so the same question stops getting answered three times. In development, applied piece by piece through engagements.</p>
              <Link href="/products" className="mt-3 inline-block font-medium text-honey-text hover:underline">See it in Products</Link>
            </div>
            <div className="rounded-lg border border-border-soft bg-surface p-5">
              <h3 className="font-bold text-text">Ongoing Improvement partnership</h3>
              <p className="mt-2 text-sm text-text-muted">A partnership posture, not a packaged product: keep improving what is working, and measure the difference over time.</p>
              <Link href="/contact" className="mt-3 inline-block font-medium text-honey-text hover:underline">Start a conversation</Link>
            </div>
            <div className="rounded-lg border border-border-soft bg-surface p-5">
              <h3 className="font-bold text-text">The system underneath</h3>
              <p className="mt-2 text-sm text-text-muted">PING, the intelligence system behind everything above. Its ambitions are labelled as ambitions: documented, in development, or direction.</p>
              <Link href="/technology" className="mt-3 inline-block font-medium text-honey-text hover:underline">Read the technology</Link>
            </div>
          </div>
          <div className="mt-10">
            <h3 className="text-lg font-bold text-text">Start where you are</h3>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/apply" className="inline-flex min-h-[44px] items-center rounded-full border border-border px-5 font-medium text-text transition-colors hover:bg-surface">
                Local businesses and tradespeople
              </Link>
              <Link href="/apply" className="inline-flex min-h-[44px] items-center rounded-full border border-border px-5 font-medium text-text transition-colors hover:bg-surface">
                Professional firms and teams
              </Link>
              <Link href="/technology" className="inline-flex min-h-[44px] items-center rounded-full border border-border px-5 font-medium text-text transition-colors hover:bg-surface">
                Technology partners and developers
              </Link>
            </div>
          </div>
        </Container>
      </Section>

      {/* 02 THE CONTINUITY PROBLEM, compressed */}
      <div id="problem"><Section size="minor">
        <Container className="max-w-4xl">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-honey-text">/truth</p>
          <h2 className="mt-4 text-3xl font-bold text-text sm:text-4xl" style={{ lineHeight: 'var(--leading-display)', letterSpacing: 'var(--tracking-display)' }}>
            The knowledge in your business should not walk out the door every night.
          </h2>
          <p className="mt-6 max-w-3xl text-lg text-text-muted" style={{ lineHeight: 'var(--leading-body)' }}>
            A technician answers the same customer question three times because nothing was written down.
            Estimates, promises, and preferences live in heads, inboxes, and scattered tools, so every
            day starts from scratch. PingFyd keeps what your business learns in one place that
            remembers, and puts it to work.
          </p>
        </Container>
      </Section></div>

      {/* 03 THE CLOSED COMPOUNDING LOOP */}
      <div id="architecture">
      <Section className="bg-surface-2">
        <Container className="max-w-5xl">
          <SectionHeading
            eyebrow="/how it works"
            title="Nothing your business learns gets lost"
            description="Every call, job, and customer detail goes in once, gets remembered, and gets more useful over time. What your business figures out this month is still working for you next year. The five steps below are the mechanism, with the evidence attached."
            align="center"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {LOOP_BEATS.map((beat, index) => (
              <ScrollReveal key={beat.verb} staggerIndex={index}>
                <div className="flex h-full flex-col rounded-lg border border-border-soft bg-surface p-6">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-honey-text">{beat.eyebrow}</p>
                  <h3 className="mt-2 text-lg font-bold uppercase tracking-wide text-text">{beat.verb}</h3>
                  <p className="mt-1 text-sm font-semibold text-text">{beat.line}</p>
                  <ul className="mt-3 flex-1 space-y-2">
                    {beat.bullets.map((b) => (
                      <li key={b} className="text-sm text-text-muted">· {b}</li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {beat.labels.map((l) => (
                      <MaturityLabel key={l} status={l} />
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            ))}
            <ScrollReveal staggerIndex={LOOP_BEATS.length}>
              <div className="flex h-full flex-col justify-center rounded-lg border border-dashed border-honey/40 bg-honey/5 p-6">
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-honey-text">/prove → /observe</p>
                <h3 className="mt-2 text-lg font-bold uppercase tracking-wide text-text">THE LOOP CLOSES</h3>
                <p className="mt-1 text-sm font-semibold text-text">New evidence feeds the next cycle.</p>
                <p className="mt-3 text-sm text-text-muted">
                  What happens becomes a record, the record becomes knowledge, and the knowledge
                  drives the next job. The full loop ran end to end in testing on 2026-09-17,
                  from a proposal through to a checked result. Three wiring gaps are documented
                  honestly in the matrix.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <MaturityLabel status="Built" />
                </div>
              </div>
            </ScrollReveal>
          </div>
          <div className="mt-12">
            <KnowledgeLoop />
          </div>
          <div className="mt-12 rounded-xl border border-border-soft bg-surface p-6 sm:p-10">
            <div className="mb-6 text-center">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-honey-text">/connect, rendered</p>
              <h3 className="mt-2 text-2xl font-bold text-text">See your business</h3>
              <p className="mx-auto mt-2 max-w-2xl text-text-muted">
                The Connect beat as a canvas. A customer called. That created an event, which created a lead,
                which became a project. Every node knows its neighbors.
              </p>
            </div>
            <BusinessGraph />
          </div>
        </Container>
      </Section>
      </div>

      {/* 04 INTELLIGENCE IS NOT AUTHORITY */}
      <div id="authority">
      <Section>
        <Container className="max-w-5xl">
          <SectionHeading
            eyebrow="/in charge"
            title="Software that works for you, within limits you set"
            description="Anything that acts on your behalf runs with clear permissions, and a person stays in charge of the decisions that matter. Nothing freelances with your business. The layers below are how that is enforced, with their real maturity labels."
            align="center"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {AUTHORITY_LAYERS.map((layer) => (
              <ScrollReveal key={layer.n}>
                <div className="h-full rounded-lg border border-border-soft bg-surface p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-honey-text">{layer.n}</span>
                    <MaturityLabel status={layer.status} />
                  </div>
                  <h3 className="mt-3 text-base font-bold uppercase tracking-wide text-text">{layer.title}</h3>
                  <p className="mt-2 text-sm text-text-muted">{layer.detail}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <div className="mx-auto mt-8 max-w-3xl rounded-lg border border-violet-500/30 bg-violet-500/5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-violet-700">The honest OFF</p>
              <MaturityLabel status="Experimental" />
            </div>
            <p className="mt-3 text-sm text-text">
              <span className="font-bold">IntelligenceWorker: OFF.</span> It is registered in the worker
              registry with an empty event set and is never constructed. It stays off until a real
              mission needs it. Default posture: deny first, grant explicitly.
            </p>
          </div>

          <div className="mt-12">
            <AgentAuthority />
          </div>

          <div className="mt-12 rounded-lg border border-border-soft bg-surface-2 p-6 sm:p-8">
            <p className="text-center font-mono text-[11px] font-bold uppercase tracking-widest text-honey-text">/govern · the tenancy frame</p>
            <h3 className="mt-2 text-center text-xl font-bold text-text">One authority per tenant</h3>
            <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-text-muted">
              The tenant namespace is the authority boundary&apos;s primitive: identity, knowledge, and
              operations separated into pillars, unified by the PING continuity layer. Each tenant is
              configuration plus content. Never a fork.
            </p>
            <div className="mt-8">
              <TenantModel />
            </div>
            <div className="mt-6 text-center">
              <MaturityLabel status="Built" />
              <span className="ml-3">
                <Link href="/technology/tenantos" className="inline-block min-h-[44px] py-2 font-medium text-honey-text hover:underline">
                  Read the TenantOS architecture →
                </Link>
              </span>
            </div>
          </div>
          <div className="mt-8 text-center">
            <Link href="/technology/agents" className="inline-block min-h-[44px] py-2 font-medium text-honey-text hover:underline">
              Read the agent infrastructure →
            </Link>
          </div>
        </Container>
      </Section>
      </div>

      {/* 05 EVERY ANSWER COMES WITH RECEIPTS */}
      <div id="evidence">
      <Section className="bg-surface-2">
        <Container className="max-w-5xl">
          <SectionHeading
            eyebrow="/receipts"
            title="Every answer comes with receipts"
            description="A real run, recorded end to end. Follow any answer back to where it came from: what was seen, what it set in motion, and who did the work."
            align="center"
          />
          <div className="mx-auto mt-12 max-w-3xl rounded-lg border border-border-soft bg-deep p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-text-on-dark/60">
                Annotated event record
              </p>
              <div className="flex items-center gap-2">
                <MaturityLabel status="Built" onDark />
                <span className="rounded border border-text-on-dark/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-text-on-dark/60">
                  Captured 2026-07-28
                </span>
              </div>
            </div>
            <dl className="mt-6 space-y-4">
              {[
                ["event_type", "LEAD_CREATED", "What happened, in the canonical vocabulary."],
                ["event_id", "Proof on file", "The record carries a permanent identifier, so it can always be found again."],
                ["recorded", "2026-07-28T02:10:54Z", "When it landed. Timestamps are part of the evidence."],
                ["source", "PING commissioning run, 14 scenarios, 770 events", "Where it came from. Provenance is not optional."],
                ["caused", "LEAD_FOLLOWUP mission · priority 3", "What it triggered. Every event links to its consequences."],
                ["executed", "150 worker executions completed in the run", "What the system did with it. Results attach to the same lineage."],
              ].map(([k, v, note]) => (
                <div key={k} className="rounded-lg border border-text-on-dark/10 bg-deep-2/60 p-4">
                  <dt className="font-mono text-[11px] font-bold uppercase tracking-widest text-honey">{k}</dt>
                  <dd className="mt-1 break-all font-mono text-sm text-text-on-dark">{v}</dd>
                  <dd className="mt-1 text-sm text-text-on-dark/60">{note}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-text-on-dark/50">
              A captured record from PING&apos;s own commissioning run. Not live activity.
            </p>
          </div>
          {/* Convergence sprint receipts, captured 2026-09-16/17 */}
          <div className="mx-auto mt-6 max-w-3xl rounded-lg border border-border-soft bg-deep p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-text-on-dark/60">
                Execution receipts · one authority, two runtimes plus an exterior agent
              </p>
              <span className="rounded border border-text-on-dark/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-text-on-dark/60">
                Captured 2026-09-16/17
              </span>
            </div>
            <dl className="mt-6 space-y-4">
              <div className="rounded-lg border border-text-on-dark/10 bg-deep-2/60 p-4">
                <dt className="font-mono text-[11px] font-bold uppercase tracking-widest text-honey">python capability</dt>
                <dd className="mt-1 font-mono text-sm text-text-on-dark"><span className="mr-2 inline-block rounded-full border border-honey/50 px-2.5 py-0.5 align-middle font-mono text-[10px] font-bold uppercase tracking-wide text-honey">Verified receipt</span>PYTHON_CAPABILITY_RUN</dd>
                <dd className="mt-1 text-sm text-text-on-dark/60">A real Python capability executed a PING task against live Oracle Postgres: 44/44 assertions, zero Python-emitted events. Not a fleet yet.</dd>
              </div>
              <div className="rounded-lg border border-text-on-dark/10 bg-deep-2/60 p-4">
                <dt className="font-mono text-[11px] font-bold uppercase tracking-widest text-honey">exterior agent</dt>
                <dd className="mt-1 font-mono text-sm text-text-on-dark"><span className="mr-2 inline-block rounded-full border border-honey/50 px-2.5 py-0.5 align-middle font-mono text-[10px] font-bold uppercase tracking-wide text-honey">Verified receipt</span>Hermes · text.transform · exit 0, independently verified</dd>
                <dd className="mt-1 text-sm text-text-on-dark/60">One scoped execution, not a fleet. Codex was quota-blocked; OpenCode has no headless CLI. Adapter code is uncommitted worktree code, not a live worker runtime.</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-text-on-dark/50">
              Captured receipts from the convergence sprint. Not live activity.
            </p>
          </div>
          <div className="mt-12">
            <ReplayEvidence />
          </div>
          <div className="mt-8 text-center">
            <Link href="/technology/replay" className="inline-block min-h-[44px] py-2 font-medium text-honey-text hover:underline">
              Read about replay →
            </Link>
          </div>
        </Container>
      </Section>
      </div>

      {/* 06 ONE AUTHORITY, MANY RUNTIMES */}
      <div id="runtimes">
      <Section>
        <Container className="max-w-5xl">
          <SectionHeading
            eyebrow="/under the hood"
            title="The work can happen anywhere. The record stays in one place."
            description="Jobs run wherever there is capacity. What happened, what was decided, and the proof of it land in one record you can check, so the story never splits into competing versions."
            align="center"
          />
          <div className="mt-12">
            <MultiRuntime />
          </div>
        </Container>
      </Section>
      </div>

      {/* 07 BUILT ON PING: the applied layer, moved up from section 10 */}
      <div id="ping-social">
      <Section className="bg-deep">
        <Container className="max-w-5xl">
          <SectionHeading
            eyebrow={<span className="text-honey">/applied · {tenant.operator.business}</span>}
            title={<span className="text-text-on-dark">Built on PING</span>}
            description={<span className="text-text-on-dark/80">The system at work in a real business. PingFyd builds it, and Nolan Geske sets it up directly with home service businesses, on real operational problems rather than demos.</span>}
            align="center"
            descriptionColor="text-text-on-dark/80"
          />
          <div className="mt-10 rounded-lg border border-text-on-dark/10 bg-deep-2/60 p-6 sm:p-8">
            <p className="text-center font-mono text-sm uppercase tracking-widest text-text-on-dark/60">The stack</p>
            <div className="mt-4 flex flex-col items-center gap-2 text-center">
              <span className="font-mono text-sm font-bold uppercase tracking-wide text-honey">PING Infrastructure</span>
              <span className="text-text-on-dark/40" aria-hidden="true">↓</span>
              <span className="font-mono text-sm font-bold uppercase tracking-wide text-text-on-dark/85">TenantOS</span>
              <span className="text-text-on-dark/40" aria-hidden="true">↓</span>
              <span className="font-mono text-sm font-bold uppercase tracking-wide text-text-on-dark/85">PingFyd</span>
              <span className="text-text-on-dark/40" aria-hidden="true">↓</span>
              <span className="font-mono text-sm font-bold uppercase tracking-wide text-text-on-dark/85">Real Business</span>
            </div>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-lg border border-text-on-dark/10 bg-deep-2/60 p-6">
              <h3 className="font-bold text-text-on-dark">Fewer missed opportunities</h3>
              <p className="mt-2 text-sm text-text-on-dark/70">Missed calls, slow follow-up, scheduling friction. Automation plugs the revenue leaks.</p>
            </div>
            <div className="rounded-lg border border-text-on-dark/10 bg-deep-2/60 p-6">
              <h3 className="font-bold text-text-on-dark">Less busywork</h3>
              <p className="mt-2 text-sm text-text-on-dark/70">Repetitive communication and follow-up handled reliably. People focus on customers and jobs.</p>
            </div>
            <div className="rounded-lg border border-text-on-dark/10 bg-deep-2/60 p-6">
              <h3 className="font-bold text-text-on-dark">Humans in control</h3>
              <p className="mt-2 text-sm text-text-on-dark/70">Automation supports owners and skilled workers. It does not replace their judgment.</p>
            </div>
          </div>
          <div className="mt-8 text-center">
            <Link
              href="/contact"
              className="inline-flex h-12 items-center justify-center rounded-full bg-honey px-8 font-semibold text-honey-foreground transition-colors hover:bg-honey-hover"
            >
              Start a conversation
            </Link>
            <p className="mt-3 text-sm text-text-on-dark/60">
              Currently onboarding Western Colorado home-service businesses.
            </p>
          </div>

          {/* Build journal: the living proof feed, adjacent to the applied layer */}
          <div className="mt-16">
            <p className="text-center font-mono text-xs font-bold uppercase tracking-widest text-honey">/follow · building in public</p>
            <h3 className="mt-3 text-center text-2xl font-bold text-text-on-dark sm:text-3xl">From the build</h3>
            <p className="mx-auto mt-3 max-w-2xl text-center text-text-on-dark/70">
              The latest real entries from the PING repo, plus the longer-form build notes.
              A stale journal is worse than none, so this feed shows real recent entries.
            </p>
            <div className="mx-auto mt-8 max-w-3xl rounded-lg border border-text-on-dark/10 bg-deep-2/60 p-6">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-text-on-dark/50">Changelog · real commits</p>
              <ul className="mt-3 space-y-2">
                {CHANGELOG.map((c) => (
                  <li key={c.hash} className="flex flex-wrap items-baseline gap-x-3 font-mono text-sm">
                    <span className="text-text-on-dark/50">{c.date}</span>
                    <span className="text-honey">{c.hash}</span>
                    <span className="text-text-on-dark/80">{c.note}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <Link href="/blog/hpp-to-ping-first-tenant" className="group">
                <article className="h-full rounded-lg border border-text-on-dark/10 bg-deep-2/60 p-6 transition-shadow group-hover:shadow-md">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-honey">TenantOS</p>
                  <h3 className="mt-2 text-lg font-bold text-text-on-dark group-hover:text-honey">From HPP to PING</h3>
                  <p className="mt-2 text-sm text-text-on-dark/70">This site was rebuilt from a trades-company website into the first TenantOS tenant. The transformation is the proof of concept.</p>
                </article>
              </Link>
              <Link href="/blog/building-agent-execution-boundaries" className="group">
                <article className="h-full rounded-lg border border-text-on-dark/10 bg-deep-2/60 p-6 transition-shadow group-hover:shadow-md">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-honey">Agents</p>
                  <h3 className="mt-2 text-lg font-bold text-text-on-dark group-hover:text-honey">Execution boundaries for agents</h3>
                  <p className="mt-2 text-sm text-text-on-dark/70">How agents run commands across machine boundaries without corrupting them, and why capability separation beats clever prompting.</p>
                </article>
              </Link>
              <Link href="/blog/evidence-and-provenance-for-autonomous-systems" className="group">
                <article className="h-full rounded-lg border border-text-on-dark/10 bg-deep-2/60 p-6 transition-shadow group-hover:shadow-md">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-honey">Evidence</p>
                  <h3 className="mt-2 text-lg font-bold text-text-on-dark group-hover:text-honey">Evidence before eloquence</h3>
                  <p className="mt-2 text-sm text-text-on-dark/70">Autonomous systems should prefer a correct, well-supported answer over an impressive one. What that costs in practice.</p>
                </article>
              </Link>
            </div>
            <div className="mt-8 text-center">
              <Link href="/blog" className="inline-block min-h-[44px] py-2 font-medium text-honey hover:underline">
                Read the build log →
              </Link>
            </div>
          </div>
        </Container>
      </Section>
      </div>

      {/* 08 WHAT IS REAL: the honesty strip, roadmap folded in */}
      <div id="status">
      <Section id="roadmap" className="bg-surface-2" size="minor">
        <Container className="max-w-5xl">
          <SectionHeading
            eyebrow="/status"
            title="What is real"
            description="Every capability on this page is labeled with how real it is today. Ambition never outruns evidence here: stages, not dates, and every number carries the date it was true."
            align="center"
          />
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
            {STATUS_STRIP.map((row) => (
              <ScrollReveal key={row.label} className="min-w-0">
                <div className="grid h-full min-w-0 content-start items-start gap-x-4 gap-y-1 rounded-lg border border-border-soft bg-surface p-5 lg:grid-cols-[minmax(0,1fr)_auto]">
                  <h3 className="min-w-0 text-sm font-bold uppercase tracking-wide text-text">{row.label}</h3>
                  <MaturityLabel status={row.status} className="justify-self-start whitespace-normal lg:justify-self-end" />
                  <p className="min-w-0 text-sm text-text-muted lg:col-start-1">{row.detail}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </Container>
      </Section>
      </div>

      {/* 08b THE LONG PING: episode discovery from the homepage */}
      <Section size="minor">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="/watch · Latest from the studio"
              title="The Long Ping: watch the work happen"
              description="Long-form films about the systems everything else depends on: how they fail, why they fail that way, and what remembering changes. Watch the newest film, or take an episode as audio or as a written series."
            />
          </Reveal>
          <Reveal className="mt-10">
            <VideoCard video={featuredVideo} large />
          </Reveal>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-medium">
            <Link href="/blog" className="text-accent hover:underline">
              All episodes, Shorts, and transcripts →
            </Link>
            <Link href="/episodes" className="text-accent hover:underline">
              Episode pages →
            </Link>
            {socialDestinations
              .filter((d) => d.platform === "Spotify" || d.platform === "Substack")
              .map((d) => (
                <a
                  key={d.platform}
                  href={d.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  {d.platform === "Spotify" ? "Listen on Spotify →" : "Read on Substack →"}
                </a>
              ))}
          </div>
        </Container>
      </Section>

      {/* 08c FOLLOW PING EVERYWHERE: the social row, from the canonical destinations list */}
      <Section size="minor" className="bg-surface-2">
        <Container>
          <SocialsHub />
        </Container>
      </Section>

      {/* 09 FOLLOW THE BUILD */}
      <Section className="bg-deep" size="minor">
        <Container className="max-w-2xl text-center">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-honey">/follow · newsletter</p>
          <h2 className="mt-3 text-2xl font-bold text-text-on-dark sm:text-3xl">Follow the build</h2>
          <p className="mt-3 text-text-on-dark/80">
            Notes on continuity, agents, business systems, and building PING in public. One email when there is something worth saying. No spam, no fluff.
          </p>
          <div className="mt-6 text-left">
            <NewsletterSignup />
          </div>
          <Link href="/newsletter" className="mt-6 inline-block font-medium text-honey hover:underline">
            Browse the archive →
          </Link>
        </Container>
      </Section>

      {/* 10 CONTACT, with scope note */}
      <CTASection
        title="Talk to us about your business."
        subtitle="PingFyd helps real businesses put AI to practical use: fewer missed opportunities, less busywork, systems that remember. Currently onboarding Western Colorado home-service businesses."
        showApplyLink
      />

      {/* 11 THE RECEIPTS LINE: the studio footer line for this page */}
      <div className="bg-deep">
        <Container className="py-8 text-center">
          <p className="text-base font-semibold text-text-on-dark">PING. We build it, we break it, we show the receipts.</p>
        </Container>
      </div>
    </>
  );
}
