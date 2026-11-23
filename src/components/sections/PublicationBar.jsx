const publications = [
  ["Forbes", ""],
  ["Entrepreneur", "font-serif italic"],
  ["Yahoo Finance", ""],
  ["Business Insider", "font-serif"],
  ["Benzinga", ""],
  ["Bloomberg", ""],
  ["TechCrunch", "font-serif italic"],
];

export default function PublicationBar() {
  return (
    <section className="border-y border-line bg-surface py-9">
      <div className="mx-auto max-w-[1200px] px-6">
        <p className="mb-5 text-center text-[13px] tracking-wide text-muted">
          We place stories in publications such as
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-11 gap-y-4">
          {publications.map(([name, style]) => (
            <span
              key={name}
              className={`font-display text-lg font-extrabold tracking-tight text-muted opacity-65 transition-opacity hover:opacity-100 ${style}`}
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
