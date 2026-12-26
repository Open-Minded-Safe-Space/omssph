import { ArrowLeft, ScrollText } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export interface LegalSection {
  /** Section heading — e.g. "1. Information we collect". */
  title: string;
  /** Body content — paragraphs, lists, or a mix (see the consuming pages). */
  children: ReactNode;
}

export interface LegalPageProps {
  /** Document title — e.g. "Privacy Policy". */
  title: string;
  /** Human-readable date shown under the title — e.g. "December 26, 2026". */
  lastUpdated: string;
  /** One-paragraph intro rendered directly under the header. */
  intro: ReactNode;
  /** Ordered sections rendered as the document body. */
  sections: LegalSection[];
  /** Optional muted callout rendered above the footer links. */
  footerNote?: ReactNode;
}

/**
 * Shared static layout for the site's legal documents (privacy policy and
 * terms & conditions). Pure server component: no state, no client hooks.
 * Visually mirrors the landing page's dark, warm-accent theme.
 */
export default function LegalPage({ title, lastUpdated, intro, sections, footerNote }: LegalPageProps) {
  return (
    <main className="bg-background text-foreground relative w-full overflow-hidden">
      {/* Soft warm glow + hairline rule, echoing the hero's accent color. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 size-[40rem] -translate-x-1/2 rounded-full bg-[#ff4d3d]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="via-primary/40 absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent"
      />

      <div className="relative mx-auto w-full max-w-3xl px-6 pt-10 pb-14 sm:pt-14 sm:pb-20">
        <Link
          href="/"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium tracking-wide transition-colors"
        >
          <ArrowLeft data-icon="inline-start" className="size-3.5" />
          Back to home
        </Link>

        <article>
          <header className="mt-8 flex flex-col items-start gap-3">
            <span className="text-primary inline-flex items-center gap-1.5 text-[0.625rem] font-semibold tracking-[0.2em] uppercase">
              <ScrollText data-icon="inline-start" className="size-3.5" />
              Legal
            </span>
            <h1 className="font-heading text-3xl font-bold sm:text-4xl">{title}</h1>
            <p className="text-muted-foreground text-xs">Last updated: {lastUpdated}</p>
          </header>

          <div className="bg-card/40 text-foreground/85 border-foreground/10 mt-8 rounded-xl border px-6 py-7 backdrop-blur-sm sm:px-9">
            <div className="text-sm leading-relaxed sm:text-[0.9375rem]">{intro}</div>

            <div className="border-foreground/10 mt-8 space-y-8 border-t pt-8">
              {sections.map((section) => (
                <section key={section.title} className="space-y-2">
                  <h2 className="font-heading text-base font-bold sm:text-lg">{section.title}</h2>
                  <div className="space-y-2 text-sm leading-relaxed sm:text-[0.9375rem]">{section.children}</div>
                </section>
              ))}
            </div>

            {footerNote && (
              <p className="text-muted-foreground border-foreground/10 mt-8 border-t pt-6 text-xs leading-relaxed">
                {footerNote}
              </p>
            )}
          </div>
        </article>

        <footer className="text-muted-foreground mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <Link href="/privacy-policy" className="hover:text-foreground transition-colors">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-foreground transition-colors">
            Terms &amp; Conditions
          </Link>
          <span className="text-foreground/40">OMSS PH Community</span>
        </footer>
      </div>
    </main>
  );
}
