import Intro from "@/components/intro";
import ParticleRays from "@/components/particle-rays";
import { getDiscordStats } from "@/lib/discord-stats";

export default function Home() {
  // Start the stats fetch during the server render (without awaiting it).
  // `Intro` consumes the pending promise with React's `use()` inside a Suspense
  // boundary, so the live numbers are fetched before the cards can render and
  // stream in without a browser round-trip — while the hero renders instantly.
  const discordStatsPromise = getDiscordStats();

  return (
    <main className="relative h-screen w-full overflow-hidden bg-black">
      <div className="absolute inset-0 z-0">
        <ParticleRays
          color="#ff4d3d"
          particleColor="#ff9270"
          angle={0}
          intensity={0.7}
          spread={1}
          particleCount={16500}
          sparkle={1}
          rippleStrength={1}
          intro
        />
      </div>
      <Intro discordStatsPromise={discordStatsPromise} />
    </main>
  );
}
