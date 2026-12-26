"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import Image from "next/image";
import { Suspense, useEffect, useState } from "react";
import { DISCORD_INVITE_LINK, DiscordStatsGrid } from "@/components/discord-stats-cards";
import DiscordStatsSkeleton from "@/components/discord-stats-skeleton";
import type { DiscordStats } from "@/lib/discord-stats";

const NAV_LINKS = [
  { label: "Home", href: "#" },
  { label: "About", href: "#" },
  { label: "Events", href: "#" },
  { label: "Guidelines", href: "#" },
  { label: "Privacy", href: "/privacy-policy" },
  { label: "Terms", href: "/terms" },
  { label: "Discord", href: DISCORD_INVITE_LINK },
];

interface IntroProps {
  /** Live server stats, started server-side in `page.tsx` and streamed in. */
  discordStatsPromise: Promise<DiscordStats>;
}

export default function Intro({ discordStatsPromise }: IntroProps) {
  const [started, setStarted] = useState(false);
  const [logoSettled, setLogoSettled] = useState(false);
  const [reverting, setReverting] = useState(false);
  const reduceMotion = useReducedMotion();

  // Safety net: always reveal the menu even if the layout-complete callback
  // doesn't fire (e.g. interrupted animation).
  useEffect(() => {
    if (!started) return;
    const fallback = setTimeout(() => setLogoSettled(true), 1000);
    return () => clearTimeout(fallback);
  }, [started]);

  // Safety net: finish reverting even if the menu's exit-complete callback
  // doesn't fire (e.g. the menu wasn't mounted when the logo was clicked).
  useEffect(() => {
    if (!reverting) return;
    const fallback = setTimeout(() => {
      setStarted(false);
      setLogoSettled(false);
      setReverting(false);
    }, 1500);
    return () => clearTimeout(fallback);
  }, [reverting]);

  const spring = (delay = 0): Transition => {
    if (reduceMotion) {
      return { type: "tween", duration: 0.15, delay };
    }
    return { type: "spring", stiffness: 90, damping: 18, delay };
  };

  return (
    <div className="pointer-events-none relative z-10 h-screen w-full overflow-hidden">
      {/* Gentle dim over the particle rays once the intro has started. */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-[5] bg-black/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: started ? 1 : 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.8 }}
      />

      {/* Logo + intro content — centered together as a group. On start the logo
          flies to the top-right while the title/button fade out. */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 px-6 text-center">
        <motion.div
          layout
          onLayoutAnimationComplete={started ? () => setLogoSettled(true) : undefined}
          onClick={
            started && logoSettled
              ? () => {
                  if (reverting) return;
                  setReverting(true);
                }
              : undefined
          }
          role={started ? "button" : undefined}
          tabIndex={started ? 0 : undefined}
          aria-label={started ? "Return to the intro screen" : undefined}
          title={started ? "Back to intro" : undefined}
          onKeyDown={(e) => {
            if (started && logoSettled && !reverting && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              setReverting(true);
            }
          }}
          whileHover={started ? { scale: 1.08 } : undefined}
          whileTap={started ? { scale: 0.92 } : undefined}
          className={
            started
              ? "pointer-events-auto absolute top-6 right-6 z-30 size-14 cursor-pointer overflow-hidden rounded-lg shadow-xl ring-1 shadow-black/40 ring-white/10 sm:size-16 lg:top-8 lg:right-10"
              : "size-40 overflow-hidden rounded-2xl shadow-2xl ring-1 shadow-orange-500/20 ring-white/10"
          }
          transition={spring(0)}
        >
          <Image
            src="/img/logo.png"
            alt="OMSSPH Logo"
            preload
            width={160}
            height={160}
            className="h-full w-full object-contain"
          />
        </motion.div>

        {/* Holds the logo's spot while it flies away so the intro text stays put. */}
        {started && <div aria-hidden="true" className="size-40 shrink-0" />}

        <AnimatePresence>
          {!started && (
            <motion.div
              key="intro-text"
              className="flex flex-col items-center gap-2"
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ duration: reduceMotion ? 0 : 0.35 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <h1 className="font-heading text-3xl font-bold sm:text-5xl">Open-Minded Safe Space</h1>
              <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
                A place for open-minded people to connect and grow together.
              </p>

              <motion.button
                type="button"
                onClick={() => {
                  setLogoSettled(false);
                  setStarted(true);
                }}
                animate={{ scale: [1, 1.04, 1] }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="group border-primary/40 bg-primary/10 text-foreground hover:bg-primary/20 hover:ring-primary/40 focus-visible:ring-ring pointer-events-auto mt-4 flex cursor-pointer items-center gap-2 rounded-full border px-7 py-3 text-sm font-medium backdrop-blur-md transition-colors hover:ring-2 focus-visible:ring-2 focus-visible:outline-none"
              >
                <Sparkles className="text-primary size-4" />
                Click here to start
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Discord server cards — slide in from below, staggered. The live stats
          promise is started server-side in `page.tsx`; while it is still
          resolving (cold cache, slow source) the grid shows pulsing skeletons
          instead of numbers, so unfetched data is never displayed. */}
      <AnimatePresence>
        {started && (
          <motion.section
            key="discord-cards"
            className="pointer-events-auto absolute inset-0 z-10 flex items-center justify-center px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Suspense fallback={<DiscordStatsSkeleton />}>
              <DiscordStatsGrid statsPromise={discordStatsPromise} />
            </Suspense>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Menu — an array of word links, with the whole row collapsing INTO the
          logo's center and expanding OUT of it (scale + slide), so the entire
          menu appears to come from the logo. On revert it exits FIRST the
          same way. */}
      <AnimatePresence
        onExitComplete={() => {
          setStarted(false);
          setLogoSettled(false);
          setReverting(false);
        }}
      >
        {started && logoSettled && !reverting && (
          // Clip the menu's right side at the logo's center so nothing ever
          // shows past the right side of the logo during the transition.
          <div className="pointer-events-none absolute top-6 right-[56px] left-0 z-10 hidden h-14 overflow-clip sm:block lg:top-8 lg:right-[72px] lg:h-16">
            <motion.nav
              key="main-menu"
              style={{ transformOrigin: "right center" }}
              className="pointer-events-none flex h-full w-full items-center justify-end gap-x-6 pr-16 lg:gap-x-8"
              initial={{ x: 999 }}
              animate={{ x: 0 }}
              exit={{ x: 999 }}
              transition={spring(0)}
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                  className="text-muted-foreground hover:text-foreground pointer-events-auto text-sm font-medium tracking-wide underline-offset-4 transition-colors hover:underline"
                >
                  {link.label}
                </a>
              ))}
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
