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
