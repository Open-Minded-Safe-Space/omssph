# Docs

Every change to this project is documented here — per request, per commit. The
rule is enforced in `../AGENTS.md`; this folder is the running record.

## Convention (TL;DR)

- Each substantive change/request gets one file: `docs/<YYYY-MM-DD>-<slug>.md`
  built from `TEMPLATE.md`.
- The doc ships in the **same commit** as the change it describes.
- Small or incremental changes update an existing entry instead of spawning a
  new file.
- Anything that materially changed (code, env, docs, deploys) is worth an
  entry. Nothing ships undocumented.

## Entries

| Date       | Slug / link                                                                                | Summary                                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-27 | [CI-gated Vercel deploys](./2026-12-27-ci-gated-vercel-deploys.md)                         | Deploys only after GHA is green: staging pushes → preview, main pushes → production, PRs → preview; Vercel CLI drives it, native auto-deploys off. |
| 2026-12-26 | [Privacy, terms, + release workflow](./2026-12-26-privacy-terms-and-release-workflow.md)   | Privacy Policy + Terms & Conditions pages; CI quality gate; staging → main (Vercel Production Branch) release flow.                                |
| 2026-12-26 | [PR template](./2026-12-26-pr-template.md)                                                 | GitHub PR template standardizing pull-request descriptions; mirrors the `/docs` entry structure.                                                   |
| 2026-12-26 | [Server metadata + skeleton loading](./2026-12-26-server-metadata-and-skeleton-loading.md) | Full SEO/social metadata; stats fetched server-side before cards render; shadcn Skeleton placeholders while in flight.                             |
| 2026-12-25 | [Discord server stats](./2026-12-25-discord-server-stats.md)                               | Live hero stats via the xp-level-bridge bot endpoint; layered fallbacks; docs process introduced.                                                  |
