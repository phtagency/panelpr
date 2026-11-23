import SectionHeading from "@/components/SectionHeading";
import {
  DocumentIcon,
  InfoIcon,
  LayersIcon,
} from "@/components/Icons";

const entities = [
  [
    "Knowledge Panel",
    "The visible result — your verified identity card in Google Search that people see when they search your name.",
    InfoIcon,
  ],
  [
    "Digital PR",
    "The authority builder — editorial coverage in credible publications that proves notability and creates independent references.",
    DocumentIcon,
  ],
  [
    "Entity Development",
    "The foundation — structured data, Wikidata, wiki profiles and consistent signals that tell Google you are one distinct entity.",
    LayersIcon,
  ],
];

export default function EntityAuthoritySection() {
  return (
    <section className="py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          centered
          label="Entity & Search Authority"
          title="Knowledge Panels, Digital PR and entity development work together."
          description="Google does not just look at one signal. It cross-references many. When all signals agree, you become a recognized entity in the Knowledge Graph."
        />
        <div className="grid grid-cols-3 gap-6 max-[768px]:mx-auto max-[768px]:max-w-[400px] max-[768px]:grid-cols-1">
          {entities.map(([title, description, Icon]) => (
            <article
              key={title}
              className="rounded-3xl border border-line bg-surface px-[30px] py-9 text-center"
            >
              <div className="mx-auto mb-5 grid h-[60px] w-[60px] place-items-center rounded-2xl bg-brand-bg">
                <Icon className="h-7 w-7 text-brand" />
              </div>
              <h3 className="mb-2 font-display text-xl font-bold">{title}</h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
