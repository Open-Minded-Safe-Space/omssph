import Intro from "@/components/Intro";
import ParticleRays from "@/components/ParticleRays";

export default function Home() {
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
      <Intro />
    </main>
  );
}
