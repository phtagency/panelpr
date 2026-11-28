import Skeleton from "@/components/ui/Skeleton";

export default function BlogPostLoading() {
  return (
    <main className="mx-auto max-w-[1200px] px-6 py-16" aria-busy="true">
      <span className="sr-only">Loading blog post</span>
      <div className="mx-auto max-w-[760px]">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="mt-5 h-12 w-full" />
        <Skeleton className="mt-3 h-12 w-4/5" />
        <Skeleton className="mt-5 h-5 w-2/3" />
        <Skeleton className="mt-8 aspect-[16/9] w-full rounded-3xl" />
        <div className="mt-10 space-y-3">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <Skeleton
              key={item}
              className={`h-4 w-full ${item % 3 === 2 ? "max-w-[75%]" : ""}`}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
