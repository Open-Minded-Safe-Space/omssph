"use client";

import type { DiscordStats } from "@/lib/discord-stats";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, ExternalLink, MessagesSquare, Sparkles, Users } from "lucide-react";
import { motion, useReducedMotion, type Transition } from "motion/react";
import { use } from "react";

// ---------------------------------------------------------------------------
// Discord server cards — the live stats are NOT fetched here. The server
// starts `getDiscordStats()` in `page.tsx` and streams the pending promise to
// the client; `DiscordStatsGrid` reads it with React's `use()`. While the
// promise is in flight (cold cache, slow source), `DiscordStatsSkeleton`
// (in `discord-stats-skeleton/`) mirrors this grid with pulsing placeholders
// so the cards never render misleading default numbers.
// ---------------------------------------------------------------------------

export const DISCORD_INVITE_LINK = "https://discord.gg/omssph"; // TODO: replace with the real invite link

// Fallbacks for genuinely-empty fields — i.e. no stats source configured or
// every source failed. With a healthy source these never appear.
const DEFAULT_DISCORD_MEMBERS = 358;
const DEFAULT_DISCORD_ACTIVE_EVENTS = 0;
const DEFAULT_DISCORD_SERVER_NAME = "Open-Minded Safe Space";

export function DiscordStatsGrid({ statsPromise }: { statsPromise: Promise<DiscordStats> }) {
  const stats = use(statsPromise);
  const reduceMotion = useReducedMotion();

  const spring = (delay = 0): Transition =>
    reduceMotion ? { type: "tween", duration: 0.15, delay } : { type: "spring", stiffness: 90, damping: 18, delay };

  const members = stats.members ?? DEFAULT_DISCORD_MEMBERS;
  const activeEvents = stats.activeEvents ?? DEFAULT_DISCORD_ACTIVE_EVENTS;
  const online = stats.online;
  const serverName = stats.serverName ?? DEFAULT_DISCORD_SERVER_NAME;

  return (
    <div className="grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2">
      <motion.div
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 90, opacity: 0, transition: spring(0) }}
        transition={spring(0.22)}
        className="sm:col-span-2"
      >
        <Card className="bg-card/70 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="text-primary size-4" />
              {serverName}
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[0.625rem] font-medium text-emerald-400 ring-1 ring-emerald-500/30">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
                {online != null ? `${online.toLocaleString()} online` : "Online"}
              </span>
            </CardTitle>
            <CardDescription className="max-w-md text-xs">
              A welcoming community for open-minded people to connect, share, and grow together. No judgement — just
              good vibes.
            </CardDescription>
          </CardHeader>
        </Card>
      </motion.div>

      <motion.div
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 90, opacity: 0, transition: spring(0.05) }}
        transition={spring(0.34)}
      >
        <Card className="bg-card/70 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="text-primary size-4" />
              Total Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tracking-tight">{members.toLocaleString()}</p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 90, opacity: 0, transition: spring(0.1) }}
        transition={spring(0.46)}
      >
        <Card className="bg-card/70 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="text-primary size-4" />
              Active Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tracking-tight">{activeEvents.toLocaleString()}</p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 90, opacity: 0, transition: spring(0.15) }}
        transition={spring(0.58)}
        className="sm:col-span-2"
      >
        <Card className="bg-card/70 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MessagesSquare className="text-primary size-4" />
              Come say hi
            </CardTitle>
            <CardDescription className="max-w-md text-xs">
              Jump into the conversation and meet the community.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <code className="rounded-md bg-black/40 px-2 py-1 text-[0.7rem] text-emerald-300 ring-1 ring-white/10">
              {DISCORD_INVITE_LINK}
            </code>
          </CardContent>
          <CardFooter>
            <Button nativeButton={false} render={<a href={DISCORD_INVITE_LINK} target="_blank" rel="noreferrer" />}>
              <ExternalLink data-icon="inline-start" />
              Join the Server
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
