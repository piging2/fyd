import { SectionHeading } from "@/components/section";

/**
 * The "Let's talk about your business" heading: the contact page's
 * own heading composition, extracted so every surface that invites
 * the conversation uses the same element rather than a lookalike.
 * It is written for dark sections (the contact hero treatment).
 */
export function LetsTalkHeading({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  return (
    <SectionHeading
      headingLevel={headingLevel}
      eyebrow={<span className="text-honey">Contact</span>}
      title={<span className="text-text-on-dark">Let&apos;s talk about your business</span>}
      description={
        <span className="text-text-on-dark/90">
          PingFyd is a consultancy, not a software signup. Tell us how your business runs and we
          will tell you honestly whether AI can help, and where.
        </span>
      }
      descriptionColor="text-text-on-dark/90"
    />
  );
}
