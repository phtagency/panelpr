import LinkButton from "@/components/LinkButton";
import { DEFAULT_HOME_CONTENT } from "@/lib/admin/home-content-shared";

export default function FinalCtaSection({
  content = DEFAULT_HOME_CONTENT.finalCta,
}) {
  return (
    <section className="pb-0 pt-0">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-brand-dark via-brand to-brand-light px-8 py-20 text-center text-white before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_30%_50%,rgb(255_255_255_/_0.1)_0%,transparent_60%)] before:content-[''] max-sm:py-14">
          <h2 className="relative mx-auto mb-4 max-w-[14em] text-balance font-display text-[clamp(2.125rem,5vw,3.5rem)] leading-[1.15] font-extrabold">
            {content.title}
          </h2>
          <p className="relative mb-8 text-lg text-white/85">
            {content.description}
          </p>
          <div className="relative flex flex-wrap justify-center gap-3">
            {content.buttons.map((button) => {
              const external = button.href.startsWith("https://");
              return (
                <LinkButton
                  key={button.id}
                  href={button.href}
                  variant={button.style === "primary" ? "gold" : "secondary"}
                  className={
                    button.style === "primary"
                      ? "px-9 py-4 text-base"
                      : "border-white/30 px-9 py-4 text-base text-white hover:border-white hover:bg-white/10 hover:text-white"
                  }
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                >
                  {button.label}
                </LinkButton>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
