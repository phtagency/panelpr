import Skeleton from "@/components/ui/Skeleton";

export default function BlogLoading() {
  return (
    <main className="mx-auto max-w-[1200px] px-6 py-16" aria-busy="true">
      <span className="sr-only">Loading blog posts</span>
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-4 h-10 w-2/3 max-sm:w-full" />
      <Skeleton className="mt-3 h-5 w-1/2 max-sm:w-4/5" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <article key={item} className="overflow-hidden rounded-3xl border border-line p-4">
            <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
            <Skeleton className="mt-4 h-3 w-24" />
            <Skeleton className="mt-3 h-6 w-4/5" />
            <Skeleton className="mt-2 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-3/4" />
          </article>
        ))}
      </div>
    </main>
  );
}
