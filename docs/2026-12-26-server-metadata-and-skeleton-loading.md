# 2026-12-26 — Server metadata + fetch-before-show with skeleton loading

## Request

User asked (paraphrased): improve the site's server metadata; improve data
fetching so data is fetched **before** it's shown; and add a skeleton animation
while data is being fetched, using a component installed from shadcn.

## What changed

- `src/components/ui/skeleton.tsx` (new) — shadcn `skeleton` component added via
  `npx shadcn@latest add skeleton` (base-mira style: `animate-pulse rounded-md
bg-muted`).
- `src/components/discord-stats-cards.tsx` (new) — the Discord cards grid moved
  out of `intro.tsx` into `DiscordStatsGrid` (client): reads the server-started
  stats promise with React `use()`; renders the 4 cards with live data
  (`DEFAULT_*` kept only for genuinely-empty fields); also exports
  `DISCORD_INVITE_LINK` (used by `Intro`'s nav).
- `src/components/discord-stats-skeleton/` (new; moved into its own folder in
  the same-day follow-up below) — `DiscordStatsSkeleton` mirrors the grid's card
  layout with `Skeleton` placeholders (`role="status"`, `aria-busy`).
- `src/app/page.tsx` — starts `getDiscordStats()` during the server render
  _without awaiting_ and passes the pending promise to `<Intro>` (the official
  Next 16 "stream server-fetched data into a Client Component" pattern from
  `guides/streaming.md`). The hero renders instantly; the stats are fetched
  server-side before the cards can ever render.
- `src/components/intro.tsx` — accepts `discordStatsPromise: Promise<DiscordStats>`
  prop; removed the client-side `useEffect` fetch of `/api/discord/stats` and the
  `discordStats` state; wraps `<DiscordStatsGrid>` in
  `<Suspense fallback={<DiscordStatsSkeleton />}>` (boundary lives client-side,
  since the cards only mount after the "start" click).
- `src/app/layout.tsx` — full metadata overhaul: `metadataBase` (from new
  `NEXT_PUBLIC_SITE_URL`, localhost fallback), fuller default title +
  `%s | OMSSPH` template, `keywords`, `authors`/`creator`/`publisher`,
  `category`, explicit `robots` + `googleBot`, `alternates.canonical`,
  `openGraph` (website, locale, siteName, logo.png 1254×1254), `twitter.card:
"summary"`, explicit `icons` (favicon + apple logo). `viewport` gains
  `colorScheme: "dark"`.
- `.env.example` — documents the new `NEXT_PUBLIC_SITE_URL` (canonical/social
  base URL for metadata).

## Motivation / decisions

- **Server-first stats**: the previous flow rendered hardcoded defaults
  (358 / 0) and _then_ swapped in live numbers after a client fetch — i.e. data
  shown before it was fetched. Starting the same `getDiscordStats()` (still
  `use cache` + `cacheLife`) server-side and streaming the promise means the
  numbers are resolved before the cards render, with no browser round-trip.
- **Client-side Suspense boundary** (inside `Intro`, which only mounts the
  section after the user clicks start) rather than a root `loading.tsx`, so the
  hero/intro is never blocked by the stats fetch — the skeleton covers only the
  cards region while the promise is genuinely pending.
- **Skeleton instead of defaults**: while data is in flight or the source is
  down, the user sees pulsing placeholders (clearly "loading") instead of
  potentially-misleading default numbers.
- **Metadata**: base URL and all social tags are now defined in one place and
  resolved relative to `metadataBase`; OG/Twitter cards work off the existing
  `public/img/logo.png` (no new asset).
- The `/api/discord/stats` route is unchanged and still works — it now shares
  the same cached `getDiscordStats()`. Kept as a public endpoint for
  ops/debugging, though the UI no longer calls it.

## Verification

- `yarn typecheck` — pass. `yarn lint` — pass. `yarn format:check` — touched
  files clean (only pre-existing unrelated `.kilo/*` warns remain).
- `yarn build` — success. Route table now shows `/` as **◐ (Partial Prerender)**:
  static hero shell + stats streamed at request time (stats cache entry stays
  short-lived via `cacheLife({ stale: 30, revalidate: 120, expire: 240 })`),
  `/api/discord/stats` stays **ƒ (Dynamic)**.
- `next start` (port 3456) + curl:
  - `/` → 200; `<head>` contains the new title, description, robots (index,
    follow), canonical, `color-scheme: dark`, full `og:*` + `twitter:*`, and
    `og:image` resolved to `http://localhost:3000/img/logo.png`
    (metadataBase fallback, since `NEXT_PUBLIC_SITE_URL` unset locally).
  - RSC flight payload in the HTML includes the full stats object
    (`{members, online, activeEvents, serverName, source, fetchedAt}`) — i.e.
    the server-fetched data reaches `DiscordStatsGrid`.
  - `/api/discord/stats` → 200 JSON (source fell back to Discord REST with
    real `serverName`/`activeEvents`; the homelab stats endpoint 401s from this
    network, so fallbacks did their job — pre-existing behavior).
  - No runtime errors from the promise-streaming in the server log.

## Open questions / follow-ups

- Set `NEXT_PUBLIC_SITE_URL` on Vercel to the real production origin so
  canonical/OG URLs point at the deployed domain (locally it falls back to
  `http://localhost:3000`).
- The `use(promise)` fallback path (skeleton visible for a fast "start" click on
  a cold cache) is hard to exercise without a headless browser; it follows the
  documented Next 16 streaming pattern and compiles/streams correctly in the
  built app.
- `DISCORD_INVITE_LINK` still has its `TODO` (real invite link) — unchanged.

## Follow-up — same day: component isolation + kebab-case naming

Per request — "isolate `DiscordStatsSkeleton` into its own folder; component
names are lowercase, spaces separated with hyphens" — `src/components/` was
restructured (no behavior change):

- `src/components/discord-stats-skeleton/` (new) —
  `discord-stats-skeleton.tsx` (default export) + `index.ts` barrel, mirroring
  the existing `particle-rays/` folder pattern. The skeleton was removed from
  `discord-stats-cards.tsx` (along with its now-unused `Skeleton` import).
- PascalCase files/folders renamed to lowercase-with-hyphens:
  `DiscordStatsCards.tsx` → `discord-stats-cards.tsx`,
  `Intro.tsx` → `intro.tsx`, `ParticleRays/…/ParticleRays.tsx` →
  `particle-rays/…/particle-rays.tsx`.
- Imports updated in `src/app/page.tsx`, `src/components/intro.tsx`, and the
  `particle-rays/index.ts` barrel. Component function identifiers stay
  PascalCase (JSX requires capitalized references); the lowercase-with-hyphens
  rule applies to file/folder names.

Verification for this follow-up: `yarn typecheck`, `yarn lint`,
`yarn format:check` — all pass.
