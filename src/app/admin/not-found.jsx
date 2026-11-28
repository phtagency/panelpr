import ButtonLink from "@/components/ui/ButtonLink";
import Card from "@/components/ui/Card";

export const metadata = { title: "Not found" };

export default function AdminNotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <Card className="w-full max-w-lg text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Error 404
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold">That page doesn&apos;t exist</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          The panel or article you were looking for may have been deleted or the
          link is out of date.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <ButtonLink href="/admin">Back to overview</ButtonLink>
          <ButtonLink href="/admin/blog" variant="secondary">
            View posts
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
