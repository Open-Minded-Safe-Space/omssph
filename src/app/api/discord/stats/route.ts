import { getDiscordStats } from "@/lib/discord-stats";

// Live Discord server stats for the landing page. All the heavy lifting lives
// in `getDiscordStats` (`use cache` + `cacheLife`), so this handler stays slim
// and the source is only polled on the server a couple of times per hour.
export async function GET() {
  const stats = await getDiscordStats();
  return Response.json(stats);
}
