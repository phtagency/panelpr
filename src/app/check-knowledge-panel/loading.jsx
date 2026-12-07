import Skeleton from "@/components/ui/Skeleton";

export default function CheckKnowledgePanelLoading() {
  return (
    <div className="mx-auto max-w-[1200px] px-6 pt-14 pb-10 sm:pt-20" aria-busy="true">
      <span className="sr-only" role="status" aria-live="polite">
        Loading the Knowledge Panel check
      </span>
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-4 h-12 w-3/4 max-sm:w-full" />
      <Skeleton className="mt-4 h-5 w-2/3 max-sm:w-full" />
      <Skeleton className="mt-9 h-64 w-full rounded-3xl" />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-40 w-full rounded-3xl" />
        ))}
      </div>
    </div>
  );
}
