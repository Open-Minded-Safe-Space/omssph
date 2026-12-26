# 2026-12-27 — CI-gated Vercel deploys (staging preview → main production, PR previews)

## Request

> "I want the vercel deployment happen only when my GHA suceeds. There are 2
> braches: staging, and main. When a commit was pushed to the staging branch,
> the preview build deploys, then production when a commit was pushed to the
> main branch."

Follow-up: "Yes, let's add per-PR review as well" — per-PR preview deployments
too, using the Vercel CLI (the `vercel-cli-with-tokens` skill).

## What changed

- `.github/workflows/ci.yml` — added a `deploy` job (`needs: [verify, build]`)
  so a deployment is only ever created after CI (lint, typecheck, format,
  production build) is green. Pushes to `main` deploy to **production**
  (`vercel deploy --prebuilt --prod`); pushes to `staging` and all PRs deploy
  **previews**. The job runs `vercel pull` → `vercel build` → `vercel deploy
--prebuilt` with `VERCEL_TOKEN` / `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID`
  secrets (env-var auth — never a `--token` flag), posts the preview URL as a
  GitHub comment on PRs via `gh pr comment`, and skips fork PRs (no secrets).
  Header comment rewritten for the new model.
- `vercel.json` (new) — `"git": { "deploymentEnabled": false }`: the current,
  documented way to turn off Vercel's Git auto-deployments (the old dashboard
  "Automatic Deployments" toggle was removed from the Git settings page), so
  the workflow above is the only deployer.
- `.agents/skills/vercel-cli-with-tokens/SKILL.md` (new) + `skills-lock.json` —
  installed via `npx skills add https://github.com/vercel-labs/agent-skills
--skill vercel-cli-with-tokens --project --yes`; the Vercel CLI token-auth
  skill the deploy job's command sequence follows.
- `README.md` — rewrote the "Staging → production (release workflow)" section:
  deploys are now CI-gated and CLI-driven; documented the one-time Vercel /
  GitHub admin setup.
- `docs/README.md` — added this entry to the index.

## Motivation / decisions

- **Deploy gated in the same workflow** — GHA can't `needs:` across workflow
  files, so keeping `deploy` in `ci.yml` with `needs: [verify, build]` makes
  "deploy only when GHA succeeds" structural rather than advisory.
- **External pipeline over the native Git integration** — Vercel's native
  auto-deploy builds on every push regardless of GHA, so it is disabled with
  `git.deploymentEnabled: false` in `vercel.json` (the current documented
  mechanism; vercel.com/docs/git/external-pipelines). The CLI-driven flow is
  Vercel's current documented pattern, and `vercel.json` keeps the toggle
  version-controlled instead of buried in dashboard settings.
- **`--prebuilt` deployments** — the build runs once on the GHA runner
  (`vercel build`) and only the artifacts are uploaded; Vercel doesn't rebuild.
- **Vercel CLI over `vercel/actions`** — the user asked for the CLI approach;
  the marketplace action's docs are no longer the recommended path.
- **Preview URL via `gh pr comment`** — with native auto-deploys off, Vercel's
  bot no longer comments on PRs, so the deploy job posts the URL itself
  (best-effort; a comment failure can't fail a green run).
- **Branch mapping** — `DEPLOY_ENV=production` iff push to `main`; `preview`
  for `staging` pushes and PRs. PRs pass `github.head_ref` as the Vercel git
  branch so preview URLs/aliases use the PR's source branch.

## Verification

- `python3` PyYAML parse of `.github/workflows/ci.yml` — valid.
- `yarn prettier --write` + `yarn format:check` on the changed files — pass.
- `yarn lint`, `yarn typecheck` — pass (no TS/JS touched).
- Live deploys need the Vercel secrets; after this merges: push to `staging`
  → preview after CI is green; `staging` → `main` merge → production after CI
  is green; PRs → preview + PR comment.

## Open questions / follow-ups

- Add these GitHub repo secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`,
  `VERCEL_PROJECT_ID`.
- **Vercel admin**: keep Production Branch = `main`. Native auto-deployments
  are already disabled by the committed `vercel.json` (`git.deploymentEnabled:
false` — the current docs' mechanism; the "Automatic Deployments" toggle was
  removed from Git settings). GitHub App can stay installed.
- Optional: pin the Vercel CLI version (`npm install -g vercel@<version>`)
  instead of `vercel@latest`; current example follows the official docs.
- The skill installer additionally created a `.claude/skills` symlink (Claude
  Code convenience); it is intentionally not committed.
