# OMSSPH

An interactive particle ray hero experiment built with [Next.js](https://nextjs.org), React, and WebGL. Inspired by the Raycast Agents hero.

## Getting Started

Run the development server:

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Scripts

| Script              | Description                                         |
| ------------------- | --------------------------------------------------- |
| `yarn dev`          | Start the development server (Turbopack).           |
| `yarn build`        | Build the application for production.               |
| `yarn start`        | Start the production server.                        |
| `yarn lint`         | Run ESLint on the codebase.                         |
| `yarn typecheck`    | Run the TypeScript compiler without emitting files. |
| `yarn format`       | Format all files with Prettier.                     |
| `yarn format:check` | Verify all files are Prettier-formatted.            |
| `yarn check`        | Run lint, typecheck, and format check together.     |

## Tooling

- **ESLint** — `eslint-config-next` (core-web-vitals + TypeScript) with `eslint-config-prettier` to keep formatting in Prettier's hands.
- **Prettier** — `printWidth: 120`, double quotes, and `prettier-plugin-tailwindcss` for Tailwind class sorting.
- **Husky + lint-staged** — a `pre-commit` hook runs ESLint and Prettier on staged files.
- **Editor consistency** — `.editorconfig`, plus recommended VS Code extensions and format-on-save settings.

## Discord server stats

The hero shows live server numbers (members, online, active events) on the
Discord cards. They come from `/api/discord/stats`, which fetches server-side
and is never exposed to the browser:

1. **Primary** — the `xp-level-bridge` bot endpoint (`DISCORD_STATS_URL` +
   `DISCORD_STATS_TOKEN`). The bot already runs in the server and serves exact
   snapshots from its live gateway cache. See
   [`docs/2026-12-25-discord-server-stats.md`](./docs/2026-12-25-discord-server-stats.md)
   for the full design and setup.
2. **Fallback 1** — Discord's bot REST API (`DISCORD_BOT_TOKEN` +
   `DISCORD_GUILD_ID`) for approximate counts + scheduled events.
3. **Fallback 2** — the public invite endpoint (`DISCORD_INVITE_CODE`) for
   approximate member/online counts only.
4. **Nothing configured** — the cards render the built-in defaults.

All variables are optional and documented in `.env.example`. The route is
cached for ~2 minutes (`use cache` + `cacheLife`) and never baked at build
time.

## Staging → production (release workflow)

Branches: `staging` (pre-production, the repo default) and `main` (production).
`.github/workflows/ci.yml` is the whole pipeline — `verify` (lint, typecheck,
format) → `build` → `deploy`. **Vercel deploys only after that chain is green**:
the workflow drives Vercel with the CLI (`vercel pull` → `vercel build` →
`vercel deploy --prebuilt`) and Vercel's Git auto-deployments are switched off.

1. Branch from `staging`, open a **pull request into `staging`** — CI runs and,
   when it passes, a Vercel **preview** URL is posted on the PR.
2. Merge → the push to `staging` deploys a **preview** build after CI passes.
   Smoke-test that URL.
3. Once it checks out, open a **pull request from `staging` → `main`**. Review,
   then merge → the push to `main` deploys **production** after CI passes.

### One-time setup (admin)

- **`vercel.json`** (committed): `"git": { "deploymentEnabled": false }` — the
  current, documented way to stop Vercel's Git auto-deployments (the old
  dashboard "Automatic Deployments" toggle no longer exists). The workflow is
  the only deployer. Keep **Production Branch: `main`** in the project.
- **GitHub secrets** read by the `deploy` job: `VERCEL_TOKEN`,
  `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
- GitHub **branch protection** on `main` (recommended also on `staging`):
  require pull requests, at least one approval, and the CI checks
  (`CI / Lint, typecheck, format`, `CI / Production build`) — the `deploy` job
  only runs after those pass.
