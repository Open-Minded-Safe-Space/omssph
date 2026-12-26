"use client";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// ---------------------------------------------------------------------------
// Discord server stats — loading fallback. The live stats promise is started
// server-side in `page.tsx` and streamed into the client; while it is still
// in flight (cold cache, slow source), this skeleton mirrors `DiscordStatsGrid`'s
// card layout with pulsing placeholders so the cards never render misleading
// default numbers.
// ---------------------------------------------------------------------------

/** Pulsing placeholder mirroring `DiscordStatsGrid`'s card layout while the
 *  server-side stats promise is still resolving. */
export default function DiscordStatsSkeleton() {
  return (
    <div
      className="grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2"
      role="status"
      aria-busy="true"
      aria-label="Loading Discord server stats"
    >
      <div className="sm:col-span-2">
        <Card className="bg-card/70 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Skeleton className="size-4 rounded-full" />
              <Skeleton className="h-4 w-44" />
              <span className="ml-auto">
                <Skeleton className="h-5 w-20 rounded-full" />
              </span>
            </CardTitle>
            <CardDescription className="flex flex-col gap-1.5">
              <Skeleton className="h-3 w-full max-w-md" />
              <Skeleton className="h-3 w-2/3" />
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <div>
        <Card className="bg-card/70 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Skeleton className="size-4 rounded-full" />
              <Skeleton className="h-4 w-28" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-9 w-16" />
          </CardContent>
        </Card>
      </div>

      <div>
        <Card className="bg-card/70 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Skeleton className="size-4 rounded-full" />
              <Skeleton className="h-4 w-28" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-9 w-12" />
          </CardContent>
        </Card>
      </div>

      <div className="sm:col-span-2">
        <Card className="bg-card/70 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Skeleton className="size-4 rounded-full" />
              <Skeleton className="h-4 w-32" />
            </CardTitle>
            <CardDescription>
              <Skeleton className="h-3 w-64" />
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-6 w-56 rounded-md" />
          </CardContent>
          <CardFooter>
            <Skeleton className="h-7 w-32 rounded-md" />
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
