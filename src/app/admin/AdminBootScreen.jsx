import Skeleton from "@/components/ui/Skeleton";

function NavSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      {[0, 1, 2].map((group) => (
        <div key={group} className="space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-9 w-full rounded-control" />
          <Skeleton className="h-9 w-full rounded-control" />
        </div>
      ))}
    </div>
  );
}

/**
 * Boot placeholder for the admin gate. Renders the real shell chrome as
 * skeletons so the first paint never shifts when the session resolves — no
 * spinner, no layout jump.
 */
export default function AdminBootScreen() {
  return (
    <div className="flex min-h-screen bg-page text-ink">
      <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col border-r border-line bg-chrome px-4 py-6 lg:flex">
        <div className="mb-7 flex items-center gap-3 px-2">
          <Skeleton className="h-[38px] w-[38px] rounded-xl" />
          <span className="flex-1 space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-2.5 w-28" />
          </span>
        </div>
        <Skeleton className="mb-6 h-9 w-full rounded-control" />
        <NavSkeleton />
        <div className="mt-auto flex items-center gap-3 rounded-control bg-white/[0.035] p-2.5">
          <Skeleton className="h-[34px] w-[34px] rounded-full" />
          <span className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-2.5 w-32" />
          </span>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-chrome/90 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-control lg:hidden" />
            <span className="space-y-2">
              <Skeleton className="hidden h-2.5 w-28 sm:block" />
              <Skeleton className="h-4 w-24" />
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-24 rounded-control" />
            <Skeleton className="h-9 w-9 rounded-full" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          <p className="sr-only" role="status" aria-live="polite">
            Loading your workspace
          </p>
          <div className="space-y-6" aria-busy="true">
            <div className="space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-8 w-64 max-w-full" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((item) => (
                <Skeleton key={item} className="h-32 w-full rounded-card" />
              ))}
            </div>
            <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
              <Skeleton className="h-64 w-full rounded-card" />
              <Skeleton className="h-64 w-full rounded-card" />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
