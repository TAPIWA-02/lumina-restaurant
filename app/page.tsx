import HeroScene, { CellarScene } from "@/components/HeroScene";
import MenuSection from "@/components/MenuSection";
import MobileNav from "@/components/MobileNav";
import NewsletterForm from "@/components/NewsletterForm";
import OpenStatus from "@/components/OpenStatus";
import ReservationForm from "@/components/ReservationForm";
import WhatsAppButton, { WhatsAppIcon } from "@/components/WhatsAppButton";
import { openingHours, openingHoursSpecification } from "@/lib/booking";
import { contact, dietary, experiences, nav, restaurant, siteUrl, whatsapp } from "@/lib/content";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: restaurant.name,
  description: restaurant.description,
  url: siteUrl,
  telephone: contact.phone,
  address: {
    "@type": "PostalAddress",
    addressLocality: contact.address[0],
    addressCountry: "ZW",
  },
  servesCuisine: "Seasonal",
  priceRange: "$$",
  acceptsReservations: true,
  openingHoursSpecification: openingHoursSpecification(),
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-xs uppercase tracking-[0.4em] text-gold">{children}</p>;
}

const outlineBtn =
  "inline-flex items-center justify-center gap-2 border border-cream/30 px-8 py-4 text-sm uppercase tracking-[0.2em] text-cream transition hover:border-gold hover:text-gold";
const goldBtn =
  "inline-flex items-center justify-center gap-2 bg-gold px-8 py-4 text-sm uppercase tracking-[0.2em] text-ink transition hover:bg-gold/90";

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
          <nav aria-label="Main" className="hidden items-center gap-7 text-xs uppercase tracking-[0.2em] text-cream/70 md:flex">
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
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(15_13_11/0.75)_0%,rgb(15_13_11/0.35)_45%,transparent_75%)]"
          />
          <div className="relative max-w-3xl">
            <p className="fade-up mb-6 text-xs uppercase tracking-[0.4em] text-gold">{restaurant.tagline}</p>
            <h1 className="fade-up font-display text-6xl leading-none text-cream [animation-delay:120ms] sm:text-8xl">
              {restaurant.name}
            </h1>
            <p className="fade-up mx-auto mt-8 max-w-xl text-lg leading-8 text-cream/70 [animation-delay:240ms]">
              {restaurant.description}
            </p>
            <div className="fade-up mt-10 flex flex-col justify-center gap-4 [animation-delay:360ms] sm:flex-row">
              <a href="#reserve" className={goldBtn}>
                Book a table
              </a>
              <a href="#menu" className={outlineBtn}>
                View the menu
              </a>
            </div>
            <OpenStatus className="fade-up mt-8 text-cream/70 [animation-delay:480ms]" />
          </div>
        </section>

        <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
          <div className="reveal grid gap-12 md:grid-cols-2 md:items-center">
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
          <dl className="reveal mt-16 grid grid-cols-3 border-y border-cream/10 text-center">
            {[
              ["40", "seats"],
              ["1", "wood fire"],
              ["4", "menus a year"],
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
          <div className="reveal mx-auto max-w-6xl px-4 py-24 sm:px-6">
            <div className="text-center">
              <SectionLabel>This season</SectionLabel>
              <h2 className="mt-4 font-display text-4xl text-cream sm:text-5xl">The menu</h2>
            </div>
            <MenuSection />
            <dl className="mt-16 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-cream/60">
              {Object.entries(dietary).map(([k, label]) => (
                <div key={k} className="flex items-center gap-2">
                  <dt className="border border-gold/40 px-1.5 text-[10px] tracking-wider text-gold">{k}</dt>
                  <dd>{label}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-center text-sm text-cream/50">
              Prices in US dollars. Please tell us about allergies when you book; the menu changes often.
            </p>
          </div>
        </section>

        <section id="cellar" className="relative scroll-mt-20 overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-4 px-4 py-24 sm:px-6 md:grid-cols-2">
            <div className="reveal order-2 md:order-1">
              <SectionLabel>The cellar</SectionLabel>
              <h2 className="mt-4 font-display text-4xl leading-tight text-cream sm:text-5xl">
                A glass for <em className="text-gold">every course.</em>
              </h2>
              <p className="mt-6 max-w-md leading-8 text-cream/70">
                Our cellar leans on small producers, from Cape Winelands reds to crisp whites for the fish. Ask for the
                pairing and we&apos;ll pour a glass chosen for each dish.
              </p>
              <ul className="mt-8 space-y-3 text-cream/80">
                {["Wine pairing with every menu", "Wines by the glass, changed weekly", "Bring your own bottle on Sundays"].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-3">
                      <span aria-hidden className="h-px w-6 bg-gold" />
                      {item}
                    </li>
                  ),
                )}
              </ul>
            </div>
            <div className="relative order-1 h-[420px] md:order-2 md:h-[560px]">
              <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(201_162_92/0.16),transparent_60%)]" />
              <CellarScene />
            </div>
          </div>
        </section>

        <section id="experiences" className="scroll-mt-20 border-t border-cream/10 bg-white/[0.02]">
          <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
            <div className="reveal text-center">
              <SectionLabel>Beyond dinner</SectionLabel>
              <h2 className="mt-4 font-display text-4xl text-cream sm:text-5xl">Experiences</h2>
            </div>
            <div className="mt-16 grid gap-6 md:grid-cols-3">
              {experiences.map((x) => (
                <article
                  key={x.title}
                  className="reveal group flex flex-col border border-cream/10 bg-ink p-8 transition duration-500 hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_20px_60px_-20px_rgb(201_162_92/0.35)]"
                >
                  <h3 className="font-display text-3xl text-cream">{x.title}</h3>
                  <p className="mt-4 flex-1 leading-7 text-cream/65">{x.detail}</p>
                  <a
                    href={whatsapp(x.message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 inline-flex items-center gap-2 self-start text-sm uppercase tracking-[0.2em] text-gold underline-offset-8 group-hover:underline"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    {x.cta}
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="visit" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
          <div className="reveal grid gap-16 md:grid-cols-2">
            <div>
              <SectionLabel>Visit</SectionLabel>
              <h2 className="mt-4 font-display text-4xl text-cream sm:text-5xl">Find us</h2>
              <address className="mt-8 space-y-6 not-italic leading-7 text-cream/80">
                <p>
                  {contact.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                  <a
                    href={contact.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-gold underline-offset-4 hover:underline"
                  >
                    Open in maps ↗
                  </a>
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <a href={contact.phoneHref} className={outlineBtn}>
                    Call {contact.phone}
                  </a>
                  <a href={whatsapp()} target="_blank" rel="noopener noreferrer" className={outlineBtn}>
                    <WhatsAppIcon className="h-4 w-4" />
                    WhatsApp
                  </a>
                </div>
              </address>
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-2xl text-gold">Opening hours</h3>
                <OpenStatus className="text-cream/70" />
              </div>
              <dl className="mt-4 divide-y divide-cream/10">
                {hours.map((h) => (
                  <div key={h.days} className="flex justify-between gap-4 py-4">
                    <dt className="text-cream/70">{h.days}</dt>
                    <dd className="tabular-nums text-cream">{h.time}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-cream/50">Harare time. Last seating is 90 minutes before closing.</p>
            </div>
          </div>
        </section>

        <section id="reserve" className="scroll-mt-20 border-t border-cream/10 bg-white/[0.02]">
          <div className="reveal mx-auto max-w-2xl px-4 py-24 sm:px-6">
            <div className="text-center">
              <SectionLabel>Reservations</SectionLabel>
              <h2 className="mt-4 font-display text-4xl text-cream sm:text-5xl">Reserve your table</h2>
              <p className="mx-auto mb-12 mt-4 max-w-md text-cream/60">
                Book online for up to 12 guests. For larger parties, call{" "}
                <a href={contact.phoneHref} className="text-gold hover:underline">
                  {contact.phone}
                </a>{" "}
                or{" "}
                <a href={whatsapp("Hello Lumina, I'd like to book for a large party.")} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                  message us on WhatsApp
                </a>
                .
              </p>
            </div>
            <ReservationForm />
          </div>
        </section>
      </main>

      <section aria-labelledby="newsletter-heading" className="reveal border-t border-cream/10 px-4 py-20 text-center">
        <h2 id="newsletter-heading" className="font-display text-3xl text-cream sm:text-4xl">
          New menus, first
        </h2>
        <p className="mx-auto mb-8 mt-3 max-w-md text-cream/60">
          A short note when the season turns, plus first word on wine dinners and the chef&apos;s table.
        </p>
        <NewsletterForm />
      </section>

      <footer className="border-t border-cream/10 pb-24 sm:pb-0">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-12 text-sm text-cream/50 md:flex-row md:justify-between md:px-6">
          <p className="font-display text-xl text-cream">{restaurant.name}</p>
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="hover:text-gold">
                {n.label}
              </a>
            ))}
          </nav>
          <p>
            © {new Date().getFullYear()} {restaurant.name} · <a href={contact.phoneHref} className="hover:text-gold">{contact.phone}</a>
          </p>
        </div>
      </footer>

      <WhatsAppButton />
    </>
  );
}
