import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/legal-page/legal-page";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "The terms governing your use of the Open-Minded Safe Space (OMSS PH) site and its adults-only Discord community.",
  alternates: { canonical: "/terms" },
  robots: { index: true, follow: true },
};

// TODO(launch): replace with the community's real public contact address before going live.
const CONTACT_EMAIL = "privacy@omssph.example";

const sections: LegalSection[] = [
  {
    title: "1. Eligibility — adults only",
    children: (
      <p>
        You must be at least 18 years old to access or use the services. This is an adults-only community. By using the
        services you represent that you are 18 or older. We may ask for proof of age, and we may suspend access where we
        reasonably believe eligibility is not met.
      </p>
    ),
  },
  {
    title: "2. Using the site",
    children: (
      <ul className="list-disc space-y-1.5 pl-5">
        <li>Use the services lawfully, respectfully, and only as intended.</li>
        <li>Do not attempt to access restricted systems, scrape, or interfere with the site or its infrastructure.</li>
        <li>Do not misrepresent your identity or your affiliation with the community.</li>
      </ul>
    ),
  },
  {
    title: "3. Community conduct (Discord)",
    children: (
      <>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Follow the server rules and the instructions of the moderators.</li>
          <li>
            Respect other members&apos; boundaries, consent, and privacy. Harassment, doxxing, hateful content, threats,
            and any content that sexualizes or involves minors are strictly prohibited with zero tolerance.
          </li>
          <li>
            You are responsible for everything you post. We and the moderators may remove content and ban users who
            break the rules.
          </li>
        </ul>
        <p>
          The site itself hosts no user-generated content; community content lives on the Discord server and remains
          subject to Discord&apos;s own terms as well.
        </p>
      </>
    ),
  },
  {
    title: "4. Third-party services",
    children: (
      <p>
        The Discord community is provided by Discord Inc. under its own terms, and the site is hosted on Vercel. We are
        not responsible for the availability, content, or behavior of third-party platforms.
      </p>
    ),
  },
  {
    title: "5. Intellectual property",
    children: (
      <p>
        All content on the site — text, graphics, logo, and design — belongs to OMSS PH or its licensors. You may use it
        for personal, non-commercial purposes, but you may not copy, modify, or redistribute it without permission.
      </p>
    ),
  },
  {
    title: "6. Disclaimers",
    children: (
      <p>
        The services are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;, without warranties of any kind.
        Live community stats are approximate, real-time snapshots and may be delayed or temporarily unavailable.
      </p>
    ),
  },
  {
    title: "7. Limitation of liability",
    children: (
      <p>
        To the maximum extent permitted by law, OMSS PH is not liable for indirect, incidental, consequential, or
        punitive damages, or for lost data or profits, arising from your use of the services.
      </p>
    ),
  },
  {
    title: "8. Indemnification",
    children: (
      <p>
        You agree to defend, indemnify, and hold harmless OMSS PH and its moderators and contributors from any claims
        arising out of your misuse of the services or your breach of these terms.
      </p>
    ),
  },
  {
    title: "9. Termination",
    children: (
      <p>
        We may suspend or terminate access to the services — including Discord membership — at any time, in particular
        for breaking the community rules. Provisions of these terms that by nature survive termination remain in effect.
      </p>
    ),
  },
  {
    title: "10. Governing law",
    children: (
      <p>
        These terms are governed by the laws of the Republic of the Philippines, without regard to its conflict-of-law
        principles. Where applicable, you also have consumer-protection rights that cannot be waived.
      </p>
    ),
  },
  {
    title: "11. Changes to these terms",
    children: (
      <p>
        We may revise these terms from time to time; the &ldquo;Last updated&rdquo; date at the top of this page
        reflects the latest changes. Your continued use of the services after changes are posted means you accept the
        updated terms.
      </p>
    ),
  },
  {
    title: "12. Contact",
    children: (
      <p>
        Questions about these terms can be sent to <strong>{CONTACT_EMAIL}</strong>.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      lastUpdated="December 26, 2026"
      intro={
        <p>
          These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of the Open-Minded Safe Space (OMSS
          PH) website (the &ldquo;Site&rdquo;) and the community&apos;s Discord server (together, the
          &ldquo;Services&rdquo;), operated by OMSS PH (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;). By
          accessing or using the services, you agree to these terms. If you do not agree, please do not use the
          services.
        </p>
      }
      sections={sections}
      footerNote={
        <>
          These terms are a plain-language overview and are not legal advice. Questions or concerns can be sent to{" "}
          <strong>{CONTACT_EMAIL}</strong>.
        </>
      }
    />
  );
}
