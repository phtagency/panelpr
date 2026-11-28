import Image from "next/image";
import SectionHeading from "@/components/SectionHeading";
import { CheckIcon } from "@/components/Icons";

export default function KnowledgeShowcase({ content }) {
  return (
    <section className="bg-surface-alt py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-2 items-center gap-16 max-[860px]:grid-cols-1 max-[860px]:gap-10">
          <figure className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_40px_80px_-30px_rgb(0_0_0_/_0.15)]">
            <div className="flex items-center gap-[7px] border-b border-line bg-surface-alt px-4 py-3">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="h-2.5 w-2.5 rounded-full bg-line"
                />
              ))}
              <span className="ml-3.5 max-w-[300px] flex-1 truncate rounded-full border border-line bg-surface px-3.5 py-1 text-xs text-muted">
                google.com/search?q=your+name
              </span>
            </div>
            <div className="relative min-h-[280px] bg-gradient-to-br from-brand/10 to-brand-light/10">
              <Image
                src={content.imageUrl}
                alt={content.imageAlt}
                fill
                sizes="(max-width: 860px) 100vw, 50vw"
                className="object-cover object-top"
                unoptimized
              />
            </div>
          </figure>

          <div>
            <SectionHeading
              label={content.label}
              title={content.title}
              description={content.description}
              descriptionClassName="mb-6"
              className="mb-0"
            />
            <ul>
              {content.points.map(({ id, title, description }) => (
                <li
                  key={id}
                  className="flex items-start gap-3.5 border-b border-line py-3.5 last:border-0"
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-mint-bg text-mint">
                    <CheckIcon />
                  </span>
                  <div>
                    <h3 className="mb-0.5 text-base font-semibold">
                      {title}
                    </h3>
                    <p className="text-sm leading-snug text-muted">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
