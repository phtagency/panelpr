import LinkButton from "@/components/LinkButton";
import { bookingUrl } from "@/lib/site-content";

export default function FinalCtaSection() {
  return (
    <section className="pb-0 pt-0">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-brand-dark via-brand to-brand-light px-8 py-20 text-center text-white before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_30%_50%,rgb(255_255_255_/_0.1)_0%,transparent_60%)] before:content-[''] max-sm:py-14">
          <h2 className="relative mx-auto mb-4 max-w-[14em] font-display text-[clamp(2.125rem,5vw,3.5rem)] leading-tight font-extrabold">
            Search your name. See your panel.
          </h2>
          <p className="relative mb-8 text-lg text-white/85">
            Book a free strategy call with Shovon Ahmed and find out if you
            qualify for a Google Knowledge Panel.
          </p>
          <div className="relative flex flex-wrap justify-center gap-3">
            <LinkButton
              href={bookingUrl}
              variant="gold"
              className="px-9 py-4 text-base"
              target="_blank"
              rel="noopener noreferrer"
            >
              Book Your Free Call →
            </LinkButton>
            <LinkButton
              href="https://wa.me/message/EM4EVKXATSS3M1"
              variant="secondary"
              className="border-white/30 text-white hover:border-white hover:bg-white/10 hover:text-white"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp Us
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
