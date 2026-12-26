# 2026-12-26 — Legal pages + staging → main release workflow

## Request

"I need a page for privacy policy and terms and conditions. Also, I've setup a
staging environment (preview deployment) from Vercel and set the repo's default
branch to staging. Provide me a way to correctly deploy to the main branch after
everything checks out on the staging branch. Make sure to use best practices."

## What changed

### Legal pages

- `src/components/legal-page/legal-page.tsx` (new) — shared **server component**
  layout for legal documents: back-to-home link, Legal eyebrow + `<h1>`,
  "Last updated" date, intro, ordered `<section>`s, optional footer callout,
  and a footer with cross-links. Pure RSC (no state/hooks); styled to match the
  hero (dark `bg-background`, warm `#ff4d3d` glow, hairline rule, `bg-card/40`
  panel, `font-heading`).
- `src/app/privacy-policy/page.tsx` (new) — `Metadata` (title, description,
  `alternates.canonical: /privacy-policy`, index/follow) + 12 sections:
  collection, use, legal basis, cookies, third parties (Discord/Vercel/Google),
  sharing (never sold), retention, 18+ children's policy, rights, security,
  international transfers, changes.
- `src/app/terms/page.tsx` (new) — `Metadata` (canonical `/terms`) + 12
  sections: 18+ eligibility, site use, Discord conduct (consent, zero-tolerance
  for CSAM, moderation/banning), third parties, IP, disclaimers, liability,
  indemnification, termination, governing law, changes, contact.
- `src/components/intro.tsx` — added `Privacy` → `/privacy-policy` and
  `Terms` → `/terms` to `NAV_LINKS` so both pages are reachable from the hero
  menu (internal hrefs — no `target`/`rel`, consistent with existing logic).
- Contact-email placeholder (`privacy@omssph.example`) marked with a
  `// TODO(launch)` in both pages; governing law defaults to the Philippines.

### Release workflow (staging → main)

- `.github/workflows/ci.yml` (new) — CI quality gate. Triggers on PRs to
  `staging`/`main` and pushes to both. Job `verify` (Node 22 via `setup-node`,
  `corepack enable`, `yarn install --immutable`): `yarn lint`, `yarn typecheck`,
  `yarn format:check`. Job `build` (`needs: verify`, `timeout-minutes`)
  runs `yarn build`. Concurrency group cancels stale runs per ref.
- `.prettierignore` — added `.kilo` (vendored tooling). `yarn format:check`
  previously exited 1 on `.kilo/agent-manager.json` and `.kilo/kilo.jsonc`,
  which would have failed CI on every run.

### CI typecheck fix (`LayoutProps` on fresh checkouts)

- `package.json` — `"typecheck"` is now `next typegen && tsc --noEmit`.
  `LayoutProps` (like `PageProps`/`RouteContext`) is a route-aware global that
  Next.js only generates during `next dev`, `next build`, or `next typegen`
  (written to `.next/types` / `.next/dev/types`). GHA's `verify` job ran bare
  `tsc --noEmit` on a clean checkout — where `.next/` and `next-env.d.ts` are
  gitignored — so it failed with `Cannot find name 'LayoutProps'`. Running
  `next typegen` first is the documented CI recipe; it works locally and in
  GHA alike with no workflow change.
- `src/app/layout.tsx` — `RootLayout` now takes an explicit
  `Readonly<{ children: ReactNode }>` (with `ReactNode` type-imported from
  `react`, per repo convention) instead of the generated `LayoutProps<"/">`.
  The root layout only receives `children` (no `params`/slots), so the helper
  added nothing but a dependency on generated types.

## Motivation / decisions

- **Server components for legal pages** — static content, zero JS shipped,
  indexable, cheap; mirrors the repo's RSC-first conventions.
- **One shared layout** — both documents render via `LegalPage` so wording,
  typography, and cross-links stay consistent and updates happen in one place.
- **Vercel native Git integration over a custom deploy workflow** — with the
  Production Branch set to `main`, Vercel auto-deploys: feature PRs → Preview,
  pushes to `staging` → Preview (staging environment), merges to `main` →
  Production. No bespoke CD action needed; the CI workflow provides the review
  gate the native integration lacks.
- **Separate `verify`/`build` jobs** map 1:1 onto the repo's `check` and
  `build` scripts and provide stable names ("CI / Lint, typecheck, format",
  "CI / Production build") to pin as branch-protection status checks.
- **`.kilo` in `.prettierignore`** — it is tool-managed vendored content; the
  repo's formatter should not churn it. Pre-existing tracked `.kilo` files were
  the only thing failing `format:check`.
- Legal copy is written for this specific site: adults-only (18+), no
  accounts/forms, Discord + Vercel + Google Fonts processing, aggregate-stats-
  only Discord usage, no advertising/tracking cookies.

## Verification

- `yarn lint`, `yarn typecheck` — pass.
- `yarn format:check` — now **passes fully** (previously exited 1 on `.kilo`).
- `yarn build` — success; route table shows `/privacy-policy` and `/terms` as
  **○ (Static)** prerendered alongside `/` (Partial Prerender).
- `yarn typecheck` — pass, both with and without `next dev` having run (it
  generates `.next/types` via `next typegen` first). Also passes on a
  simulated GHA clean checkout, with the gitignored `.next/` and
  `next-env.d.ts` removed from the tree.
- `next start` + curl smoke test:
  - `/privacy-policy` → 200, `<title>Privacy Policy | OMSSPH</title>`, canonical
    `/privacy-policy`, all 12 `<h2>` sections, cross-links present.
  - `/terms` → 200, `<title>Terms & Conditions | OMSSPH</title>`, canonical
    `/terms`, 12 sections.
  - `/` → still 200 (homepage untouched apart from two nav links).

## Open questions / follow-ups

- Replace `privacy@omssph.example` with the real contact address and confirm
  the legal entity name / governing-law jurisdiction before the pages are
  linked publicly.
- **Vercel (admin)**: Project → Settings → Git → Production Branch → `main`.
  Without this, Vercel treats the default branch (`staging`) as production.
- **GitHub (admin)**: enable branch protection on `main` (require PR + one
  approval + the two CI checks + dismiss stale reviews); optionally the same on
  `staging`. Push `origin/main` via a PR from `staging` once CI is green.
