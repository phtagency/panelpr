export default function PublicationBar({ content }) {
  return (
    <section className="border-y border-line bg-surface py-9">
      <div className="mx-auto max-w-[1200px] px-6">
        <p className="mb-5 text-center text-[13px] tracking-wide text-muted">
          {content.description}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-11 gap-y-4">
          {content.items.map(({ id, name }) => (
            <span
              key={id}
              className="font-display text-lg font-extrabold tracking-tight text-muted opacity-65 transition-opacity hover:opacity-100"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
