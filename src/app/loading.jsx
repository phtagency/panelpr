import Skeleton from "@/components/ui/Skeleton";

export default function PageLoading() {
  return (
    <>
      <header className="border-b border-line px-6 py-4" aria-busy="true">
        <Skeleton className="h-9 w-36 rounded-xl" />
      </header>
      <main className="mx-auto max-w-[1200px] px-6 py-16" aria-busy="true">
        <span className="sr-only">Loading page content</span>
        <Skeleton className="h-3 w-36" />
        <Skeleton className="mt-4 h-10 w-2/3 max-sm:w-full" />
        <Skeleton className="mt-3 h-5 w-1/2 max-sm:w-4/5" />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-56 w-full rounded-3xl" />
          ))}
        </div>
      </main>
      <footer className="border-t border-line px-6 py-8" aria-busy="true">
        <Skeleton className="mx-auto h-4 w-48" />
      </footer>
    </>
  );
}
