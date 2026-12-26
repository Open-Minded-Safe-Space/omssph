# 2026-12-25 — Discord server stats (live hero numbers)

## Request

The user asked how to source Discord server data for the landing page (Discord
API vs. an owned Discord bot), then specified: use the existing **
xp-level-bridge** bot (already active in the server, hosted on a homelab box,
website on **Vercel**), and — starting with this change — **document every
change in a `/docs` folder** (mandated in `AGENTS.md`).

## What changed

### `xp-level-bridge` (bot — `projects/omss/xp-level-bridge`)

- `src/stats/snapshot.ts` (new) — builds an exact snapshot from the live guild
  cache: `memberCount`, `approximatePresenceCount`, scheduled events filtered
  to `SCHEDULED`/`ACTIVE`, `name`, `fetchedAt`. Returns `null` (→ HTTP 503)
  while the guild is not cached.
- `src/stats/server.ts` (new) — dependency-free Node `http` server serving `GET /stats` (JSON snapshot) and `GET /health`; 404 otherwise. Optional
  `X-Stats-Token` auth (constant-time compare) so it is safe behind a public
  TLS reverse proxy.
- `src/client/index.ts` — boots the server inside `init()` when
  `STATS_HOST`/`STATS_PORT` are set (follows the existing optional-feature,
  degrade-gracefully pattern); shuts it down first in `destroy()`.
- `.env.example` — `STATS_HOST`, `STATS_PORT`, `STATS_TOKEN`.
- `docker-compose.yml` — optional `ports` mapping (`${STATS_PORT:-8787}`).
- `README.md` — "Server statistics endpoint" section (routes, env, Vercel /
  reverse-proxy wiring).

### `omssph` (website — this repo)

- `src/lib/discord-stats.ts` (new) — layered server-side fetcher wrapped in
  `use cache` + `cacheLife({ stale: 30, revalidate: 120, expire: 240 })`
  (short-lived so the route is never baked at build time).
  1. `DISCORD_STATS_URL` (+ `DISCORD_STATS_TOKEN`) → bot `/stats` (exact)
  2. `DISCORD_BOT_TOKEN` + `DISCORD_GUILD_ID` → Discord REST (approximate +
     events)
  3. `DISCORD_INVITE_CODE` → public invite endpoint (approximate, no events)
  4. unset → nulls, UI falls back to defaults
- `src/app/api/discord/stats/route.ts` (new) — thin `GET` handler.
- `src/components/intro.tsx` — fetches `/api/discord/stats` once on start
  (silent on failure); renders `members`, `activeEvents`, live server name,
  and an `"N online"` badge; hardcoded values kept as `DEFAULT_*` fallbacks.
- `.env.example` — documents all env vars; `.gitignore` allows
  `!.env.example`.
- `docs/` (new) + `AGENTS.md` — documentation mandate (this process).

## Motivation / decisions

- **Bot endpoint over Discord REST**: the existing bot already holds exact,
  real-time data in its gateway cache; no new bot/token management, no new
  intents (scheduled events arrive on the existing `Guilds` intent).
- **Node `http` server, zero new deps** — matches the project's minimal,
  dependency-light style.
- **Vercel ↔ homelab**: the endpoint is exposed over a public HTTPS reverse
  proxy with a shared token; the website never holds Discord credentials at
  all when source 1 is active.
- **Layered fallbacks** keep the hero cards rendering even if the homelab box
  or Discord is briefly unreachable (cached ~2 min, never stale-baked).
- **`use cache` with a short `expire`** avoids build-time network calls and
  keeps the route dynamic per the Next 16 Cache Components model
  (`cacheComponents: true`).

## Verification

- `xp-level-bridge`: `yarn typecheck` and `yarn eslint` pass; standalone smoke
  test of `StatsServer` (stub guild) confirmed: 200 with exact JSON on token
  auth, 401 without/wrong token, 404 unknown path, 503 when the guild is not
  cached.
- `omssph`: `yarn lint` + `yarn typecheck` pass; `yarn build` succeeds with
  `/api/discord/stats` emitted as **dynamic** (`ƒ`) — nothing baked at build.
  Live route tests against `next start`:
  - primary source: local mock bot endpoint → `source: "statsServer"` with the
    exact snapshot plus token auth.
  - dead `DISCORD_STATS_URL` → `source: "defaults"` (all nulls) — graceful.
  - `DISCORD_INVITE_CODE` pointing at a live public invite
    (`discord-developers`) → `source: "invite"` with real
    `{ members: 315310, online: 53610 }` from Discord's API.
  - homepage `/` renders 200.

Note: the bot-REST fallback (steps to `source: "discord"`) was not exercised
live — it needs a real `DISCORD_BOT_TOKEN` — but it shares the same typed,
unit-checked fetch path as the verified sources.

## Open questions / follow-ups

### Transport decision: Tailscale Funnel

The homelab proxy runs on **Tailscale**, but Vercel's servers cannot join the
tailnet, so the private `tailscale serve` URL is unreachable from the cloud.
The chosen transport is **Tailscale Funnel** (public HTTPS via
`https://<machine>.<tailnet>.ts.net`), which requires no inbound ports or a
domain:

```bash
# On the homelab box (the stats endpoint already listens on 8787):
sudo tailscale serve reset                 # free the port from tailnet-only serve
sudo tailscale funnel --bg 8787            # public: https://<machine>.<tailnet>.ts.net
sudo tailscale funnel status               # verify
```

Then on Vercel:

- `DISCORD_STATS_URL=https://<machine>.<tailnet>.ts.net`
- `DISCORD_STATS_TOKEN=<the bot's STATS_TOKEN>`

Funnel traffic is public by design (anyone can hit the URL), so a random
`STATS_TOKEN` is required in the bot's `.env` — the `X-Stats-Token` header is
already enforced by `StatsServer`.

- The `.env.example` `DISCORD_INVITE_CODE=omssph` placeholder currently 404s
  against Discord (the invite link is still `TODO` in `intro.tsx`) — replace it
  with the server's real invite code if the fallback should work.
- Bot online count is `approximatePresenceCount` (no presence intent); add
  `GuildPresences` later if exact online numbers are ever required.
- Verify the end-to-end path with the real bot once the proxy + env vars are
  in place.

## Packaging

- Site: branched to `feat/discord-server-stats` and committed as-is in one
  one-liner commit (the repo had no committed app state yet).
- Bot: branched to `feat/server-stats-endpoint` and committed in one one-liner
  commit (stats endpoint only; wheel work already merged on `main`).
