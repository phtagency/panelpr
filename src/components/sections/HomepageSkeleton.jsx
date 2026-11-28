import Skeleton from "@/components/ui/Skeleton";

function SkeletonSection({ className = "" }) {
  return (
    <section className={`mx-auto w-full max-w-[1200px] px-6 py-16 ${className}`}>
      <Skeleton className="mb-3 h-3 w-36" />
      <Skeleton className="h-8 w-2/3 max-sm:w-full" />
      <Skeleton className="mt-3 h-4 w-1/2 max-sm:w-4/5" />
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-44 w-full rounded-3xl" />
        ))}
      </div>
    </section>
  );
}

export default function HomepageSkeleton() {
  return (
    <main aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading homepage content</span>
      <section className="mx-auto grid max-w-[1200px] grid-cols-2 items-center gap-12 px-6 py-16 max-md:grid-cols-1">
        <div>
          <Skeleton className="h-14 w-4/5 max-md:h-10" />
          <Skeleton className="mt-3 h-14 w-3/5 max-md:h-10" />
          <Skeleton className="mt-6 h-5 w-full" />
          <Skeleton className="mt-2 h-5 w-4/5" />
          <Skeleton className="mt-8 h-12 w-48 rounded-full" />
        </div>
        <Skeleton className="h-80 w-full rounded-3xl" />
      </section>
      <SkeletonSection />
      <SkeletonSection className="max-w-[1200px]" />
      <SkeletonSection />
    </main>
  );
}
