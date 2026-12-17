import HeroScene from "@/components/HeroScene";
import MobileNav from "@/components/MobileNav";
import NewsletterForm from "@/components/NewsletterForm";
import ReservationForm from "@/components/ReservationForm";
import { openingHours, openingHoursSpecification } from "@/lib/booking";
import { contact, currency, dietary, experiences, menu, nav, restaurant, siteUrl } from "@/lib/content";

const mailto = (subject: string) => `mailto:${contact.email}?subject=${encodeURIComponent(subject)}`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: restaurant.name,
  description: restaurant.description,
  url: siteUrl,
  telephone: contact.phone,
  email: contact.email,
  address: { "@type": "PostalAddress", streetAddress: contact.address.join(", ") },
  servesCuisine: "Seasonal",
  acceptsReservations: true,
  openingHoursSpecification: openingHoursSpecification(),
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-xs uppercase tracking-[0.4em] text-gold">{children}</p>;
}

export default function Home() {
  const hours = openingHours();

  return (
    <>
      <script
        type="application/ld+json"
        // Escape "<" so the JSON can never close the script tag early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-20 border-b border-cream/10 bg-ink/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
          <a href="#top" className="relative z-30 font-display text-2xl tracking-wide text-cream">
            {restaurant.name}
          </a>
          <nav aria-label="Main" className="hidden items-center gap-8 text-xs uppercase tracking-[0.2em] text-cream/70 sm:flex">
            {nav.slice(0, -1).map((n) => (
              <a key={n.href} href={n.href} className="transition hover:text-gold">
                {n.label}
              </a>
            ))}
            <a href="#reserve" className="border border-gold px-4 py-2 text-gold transition hover:bg-gold hover:text-ink">
              Reserve
            </a>
          </nav>
          <MobileNav />
        </div>
      </header>

      <main id="main">
        <section id="top" className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 text-center">
          <div aria-hidden className="glow absolute inset-0" />
          <HeroScene />
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(15_13_11/0.75)_0%,rgb(15_13_11/0.35)_45%,transparent_75%)]" />
          <div className="relative max-w-3xl">
            <p className="fade-up mb-6 text-xs uppercase tracking-[0.4em] text-gold">{restaurant.tagline}</p>
            <h1 className="fade-up font-display text-6xl leading-none text-cream [animation-delay:120ms] sm:text-8xl">
              {restaurant.name}
            </h1>
            <p className="fade-up mx-auto mt-8 max-w-xl text-lg leading-8 text-cream/70 [animation-delay:240ms]">
              {restaurant.description}
            </p>
            <div className="fade-up mt-10 flex flex-col justify-center gap-4 [animation-delay:360ms] sm:flex-row">
              <a href="#reserve" className="bg-gold px-8 py-4 text-sm uppercase tracking-[0.2em] text-ink transition hover:bg-gold/90">
                Book a table
              </a>
              <a
                href="#menu"
                className="border border-cream/30 px-8 py-4 text-sm uppercase tracking-[0.2em] text-cream transition hover:border-gold hover:text-gold"
              >
                View the menu
              </a>
            </div>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <SectionLabel>Our story</SectionLabel>
              <h2 className="mt-4 font-display text-4xl leading-tight text-cream sm:text-5xl">
                Cooked over fire, <em className="text-gold">served without hurry.</em>
              </h2>
            </div>
            <div className="space-y-5 leading-8 text-cream/70">
              <p>
                Our menu changes with what our growers bring to the door. Everything passes over the coals or through the
                wood oven before it reaches the table.
              </p>
              <p>
                The room seats forty. We keep it that way so every table gets our full attention, from the first pour to the
                last candle.
              </p>
            </div>
          </div>
          <dl className="mt-16 grid grid-cols-3 border-y border-cream/10 text-center">
            {[
              ["40", "seats"],
              ["1", "wood fire"],
              ["4", "seasons a year"],
            ].map(([n, label]) => (
              <div key={label} className="py-8">
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="block font-display text-4xl text-gold sm:text-5xl">{n}</span>
                  <span className="mt-1 block text-xs uppercase tracking-[0.2em] text-cream/60">{label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="menu" className="scroll-mt-20 border-y border-cream/10 bg-white/[0.02]">
          <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
            <div className="text-center">
              <SectionLabel>This season</SectionLabel>
              <h2 className="mt-4 font-display text-4xl text-cream sm:text-5xl">The menu</h2>
            </div>
            <div className="mt-16 grid gap-12 md:grid-cols-3">
              {menu.map((section) => (
                <div key={section.course}>
                  <h3 className="border-b border-gold/40 pb-3 font-display text-2xl text-gold">{section.course}</h3>
                  <ul className="mt-6 space-y-6">
                    {section.dishes.map((dish) => (
                      <li key={dish.name}>
                        <p className="flex items-baseline gap-3 text-cream">
                          <span>{dish.name}</span>
                          <span aria-hidden className="flex-1 border-b border-dotted border-cream/20" />
                          <span className="tabular-nums text-cream/80">
                            {currency}
                            {dish.price}
                          </span>
                        </p>
                        <p className="mt-1 text-sm text-cream/60">
                          {dish.detail}
                          {dish.tags?.map((t) => (
                            <abbr
                              key={t}
                              title={dietary[t]}
                              className="ml-2 inline-block border border-gold/40 px-1.5 text-[10px] tracking-wider text-gold no-underline"
                            >
                              {t}
                            </abbr>
                          ))}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <dl className="mt-16 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-cream/60">
              {Object.entries(dietary).map(([k, label]) => (
                <div key={k} className="flex items-center gap-2">
                  <dt className="border border-gold/40 px-1.5 text-[10px] tracking-wider text-gold">{k}</dt>
                  <dd>{label}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-center text-sm text-cream/50">
              Please tell us about allergies when you book. The menu changes often; dishes may differ on the night.
            </p>
          </div>
        </section>

        <section id="experiences" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
          <div className="text-center">
            <SectionLabel>Beyond dinner</SectionLabel>
            <h2 className="mt-4 font-display text-4xl text-cream sm:text-5xl">Experiences</h2>
          </div>
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {experiences.map((x) => (
              <article
                key={x.title}
                className="group flex flex-col border border-cream/10 bg-white/[0.02] p-8 transition duration-500 hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_20px_60px_-20px_rgb(201_162_92/0.35)]"
              >
                <h3 className="font-display text-3xl text-cream">{x.title}</h3>
                <p className="mt-4 flex-1 leading-7 text-cream/65">{x.detail}</p>
                <a
                  href={mailto(x.subject)}
                  className="mt-8 self-start text-sm uppercase tracking-[0.2em] text-gold underline-offset-8 group-hover:underline"
                >
                  {x.cta} →
                </a>
              </article>
            ))}
          </div>
        </section>

        <section id="visit" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
          <div className="grid gap-16 md:grid-cols-2">
            <div>
              <SectionLabel>Visit</SectionLabel>
              <h2 className="mt-4 font-display text-4xl text-cream sm:text-5xl">Find us</h2>
              <address className="mt-8 space-y-4 not-italic leading-7 text-cream/80">
                <p>
                  {contact.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                  <a href={contact.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-gold underline-offset-4 hover:underline">
                    Open in maps ↗
                  </a>
                </p>
                <p>
                  <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="block hover:text-gold">
                    {contact.phone}
                  </a>
                  <a href={`mailto:${contact.email}`} className="block hover:text-gold">
                    {contact.email}
                  </a>
                </p>
              </address>
            </div>
            <div>
              <h3 className="font-display text-2xl text-gold">Opening hours</h3>
              <dl className="mt-4 divide-y divide-cream/10">
                {hours.map((h) => (
                  <div key={h.days} className="flex justify-between gap-4 py-4">
                    <dt className="text-cream/70">{h.days}</dt>
                    <dd className="tabular-nums text-cream">{h.time}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-cream/50">Last seating is 90 minutes before closing.</p>
            </div>
          </div>
        </section>

        <section id="reserve" className="scroll-mt-20 border-t border-cream/10 bg-white/[0.02]">
          <div className="mx-auto max-w-2xl px-4 py-24 sm:px-6">
            <div className="text-center">
              <SectionLabel>Reservations</SectionLabel>
              <h2 className="mt-4 font-display text-4xl text-cream sm:text-5xl">Reserve your table</h2>
              <p className="mx-auto mb-12 mt-4 max-w-md text-cream/60">
                Book online for up to 12 guests. For larger parties, call us on{" "}
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="text-gold hover:underline">
                  {contact.phone}
                </a>
                .
              </p>
            </div>
            <ReservationForm />
          </div>
        </section>
      </main>

      <section aria-labelledby="newsletter-heading" className="border-t border-cream/10 px-4 py-20 text-center">
        <h2 id="newsletter-heading" className="font-display text-3xl text-cream sm:text-4xl">
          New menus, first
        </h2>
        <p className="mx-auto mb-8 mt-3 max-w-md text-cream/60">
          A short note when the season turns, plus first word on wine dinners and the chef&apos;s table.
        </p>
        <NewsletterForm />
      </section>

      <footer className="border-t border-cream/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-12 text-sm text-cream/50 sm:flex-row sm:justify-between sm:px-6">
          <p className="font-display text-xl text-cream">{restaurant.name}</p>
          <nav aria-label="Footer" className="flex gap-6">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="hover:text-gold">
                {n.label}
              </a>
            ))}
          </nav>
          <p>
            © {new Date().getFullYear()} {restaurant.name}
          </p>
        </div>
      </footer>
    </>
  );
}
