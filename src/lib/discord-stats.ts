// ---------------------------------------------------------------------------
// Discord server stats, fetched server-side only — never imported by client
// components. The `/api/discord/stats` route exposes a trimmed snapshot.
//
// Data sources, in priority order:
//   1. `DISCORD_STATS_URL` (+ `DISCORD_STATS_TOKEN`) — the xp-level-bridge bot
//      endpoint. The bot already runs in the server and serves exact snapshots
//      straight from its gateway cache. Recommended; needs a public HTTPS URL
//      and the shared token. https://github.com/Open-Minded-Safe-Space/
//   2. `DISCORD_BOT_TOKEN` + `DISCORD_GUILD_ID` — Discord's bot REST API
//      (same bot identity, no extra process). Approximate member/presence
//      counts plus scheduled events.
//   3. `DISCORD_INVITE_CODE` — the public invite endpoint. Approximate
//      member/presence counts only; scheduled events are never available.
//   4. Nothing configured — every field is null and the UI falls back to the
//      hardcoded defaults in `src/components/intro.tsx`.
// ---------------------------------------------------------------------------

import { cacheLife } from "next/cache";

const DISCORD_API_BASE = "https://discord.com/api/v10";
const STATS_FETCH_TIMEOUT_MS = 5_000;

// Guild scheduled event statuses.
// https://discord.com/developers/docs/resources/guild-scheduled-event
const EVENT_STATUS_SCHEDULED = 1;
const EVENT_STATUS_ACTIVE = 2;

export type DiscordStatsSource = "statsServer" | "discord" | "invite" | "defaults";

export interface DiscordStats {
  /** Total members, or null when no source returned a count. */
  members: number | null;
  /** Online (non-offline) members, or null. */
  online: number | null;
  /** Scheduled events that are upcoming or in progress, or null. */
  activeEvents: number | null;
  /** Server name as returned by Discord, or null. */
  serverName: string | null;
  /** Which source produced these numbers. */
  source: DiscordStatsSource;
  /** ISO timestamp of the last successful Discord fetch, or null. */
  fetchedAt: string | null;
}

interface GuildSnapshot {
  members: number | null;
  online: number | null;
  serverName: string | null;
}

/** Coerce an unknown JSON value into a non-negative integer count. */
function toCount(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : null;
}

async function fetchJson(url: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(url, {
    ...init,
    signal: AbortSignal.timeout(STATS_FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Discord API responded with ${response.status} for ${url}`);
  }

  return response.json() as Promise<unknown>;
}

// ---------------------------------------------------------------------------
// Source 1 — xp-level-bridge bot /stats endpoint
// ---------------------------------------------------------------------------

interface StatsServerPayload {
  members?: unknown;
  online?: unknown;
  activeEvents?: unknown;
  serverName?: unknown;
  fetchedAt?: unknown;
}

async function fetchStatsServer(baseUrl: string, token: string | undefined) {
  const url = `${baseUrl.replace(/\/+$/, "")}/stats`;
  const data = (await fetchJson(url, {
    headers: token === undefined ? {} : { "X-Stats-Token": token },
  })) as StatsServerPayload;

  return {
    members: toCount(data.members),
    online: toCount(data.online),
    activeEvents: toCount(data.activeEvents),
    serverName: typeof data.serverName === "string" ? data.serverName : null,
    fetchedAt: typeof data.fetchedAt === "string" ? data.fetchedAt : null,
  };
}

// ---------------------------------------------------------------------------
// Source 2 — Discord's bot REST API
// ---------------------------------------------------------------------------

interface GuildPayload {
  name?: unknown;
  approximate_member_count?: unknown;
  approximate_presence_count?: unknown;
}

interface ScheduledEventPayload {
  status?: unknown;
}

async function fetchBotGuild(guildId: string, token: string): Promise<GuildSnapshot> {
  const guild = (await fetchJson(`${DISCORD_API_BASE}/guilds/${guildId}`, {
    headers: { Authorization: `Bot ${token}` },
  })) as GuildPayload;

  return {
    members: toCount(guild.approximate_member_count),
    online: toCount(guild.approximate_presence_count),
    serverName: typeof guild.name === "string" ? guild.name : null,
  };
}

async function fetchBotActiveEvents(guildId: string, token: string): Promise<number> {
  const events = (await fetchJson(`${DISCORD_API_BASE}/guilds/${guildId}/scheduled-events?with_user_count=true`, {
    headers: { Authorization: `Bot ${token}` },
  })) as ScheduledEventPayload[];

  return events.filter((event) => event.status === EVENT_STATUS_SCHEDULED || event.status === EVENT_STATUS_ACTIVE)
    .length;
}

// ---------------------------------------------------------------------------
// Source 3 — public invite endpoint (approximate counts, no events)
// ---------------------------------------------------------------------------

interface InvitePayload {
  guild?: { name?: unknown };
  approximate_member_count?: unknown;
  approximate_presence_count?: unknown;
}

async function fetchInviteGuild(inviteCode: string): Promise<GuildSnapshot> {
  const invite = (await fetchJson(
    `${DISCORD_API_BASE}/invites/${encodeURIComponent(inviteCode)}?with_counts=true`,
  )) as InvitePayload;

  return {
    members: toCount(invite.approximate_member_count),
    online: toCount(invite.approximate_presence_count),
    serverName: typeof invite.guild?.name === "string" ? invite.guild.name : null,
  };
}

// ---------------------------------------------------------------------------
// Orchestrator
// ---------------------------------------------------------------------------

/**
 * Latest Discord server snapshot for the landing page.
 *
 * Cached for a short time (see `cacheLife` below) so the route stays dynamic
 * — nothing is baked in at build time — while the source is only polled a
 * couple of times per hour.
 */
export async function getDiscordStats(): Promise<DiscordStats> {
  "use cache";
  cacheLife({
    stale: 30, // clients may reuse the snapshot for 30s
    revalidate: 120, // refresh in the background every 2 minutes
    expire: 240, // short-lived → never prerendered at build time
  });

  const statsBaseUrl = process.env.DISCORD_STATS_URL;
  const statsToken = process.env.DISCORD_STATS_TOKEN;
  const botToken = process.env.DISCORD_BOT_TOKEN;
  const guildId = process.env.DISCORD_GUILD_ID;
  const inviteCode = process.env.DISCORD_INVITE_CODE;

  let source: DiscordStatsSource = "defaults";
  let members: number | null = null;
  let online: number | null = null;
  let serverName: string | null = null;
  let activeEvents: number | null = null;
  let fetchedAt: string | null = null;

  if (statsBaseUrl !== undefined) {
    try {
      const stats = await fetchStatsServer(statsBaseUrl, statsToken);
      members = stats.members;
      online = stats.online;
      activeEvents = stats.activeEvents;
      serverName = stats.serverName;
      fetchedAt = stats.fetchedAt;
      source = "statsServer";
    } catch (error) {
      console.error("[discord-stats] Stats server source failed, falling back to the Discord REST API.", error);
    }
  }

  if (source === "defaults" && botToken !== undefined && guildId !== undefined) {
    try {
      const [guild, events] = await Promise.all([
        fetchBotGuild(guildId, botToken),
        fetchBotActiveEvents(guildId, botToken),
      ]);

      members = guild.members;
      online = guild.online;
      serverName = guild.serverName;
      activeEvents = events;
      fetchedAt = new Date().toISOString();
      source = "discord";
    } catch (error) {
      console.error("[discord-stats] Bot REST source failed, falling back to the invite endpoint.", error);
    }
  }

  if (source === "defaults" && inviteCode !== undefined) {
    try {
      const guild = await fetchInviteGuild(inviteCode);

      members = guild.members;
      online = guild.online;
      serverName = guild.serverName;
      fetchedAt = new Date().toISOString();
      source = "invite";
    } catch (error) {
      console.error("[discord-stats] Invite source failed, using hardcoded defaults.", error);
    }
  }

  return { members, online, activeEvents, serverName, source, fetchedAt };
}
