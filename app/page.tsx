import HeroScene, { CellarScene } from "@/components/HeroScene";
import MenuSection from "@/components/MenuSection";
import MobileNav from "@/components/MobileNav";
import NewsletterForm from "@/components/NewsletterForm";
import OpenStatus from "@/components/OpenStatus";
import ReservationForm from "@/components/ReservationForm";
import WhatsAppButton, { WhatsAppIcon } from "@/components/WhatsAppButton";
import { openingHours, openingHoursSpecification } from "@/lib/booking";
import { contact, currency, dietary, experiences, houseNotes, nav, restaurant, siteUrl, tasting, whatsapp } from "@/lib/content";
import { cn } from "@/lib/utils";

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

/** A hairline rule with a small gold diamond at its centre. */
function Ornament({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("flex items-center justify-center gap-3 text-gold", className)}>
      <span className="h-px w-14 bg-linear-to-r from-transparent to-gold/70 sm:w-20" />
      <svg viewBox="0 0 12 12" className="h-2 w-2">
        <path d="M6 0 12 6 6 12 0 6Z" fill="currentColor" />
      </svg>
      <span className="h-px w-14 bg-linear-to-l from-transparent to-gold/70 sm:w-20" />
    </div>
  );
}

function SectionLabel({ children, center }: { children: React.ReactNode; center?: boolean }) {
  return (
    <p className={cn("flex items-center gap-4 text-xs uppercase tracking-[0.45em] text-gold", center && "justify-center")}>
      <span aria-hidden className="h-px w-8 bg-gold/60" />
      {children}
      {center && <span aria-hidden className="h-px w-8 bg-gold/60" />}
    </p>
  );
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const WORDS: Record<number, string> = { 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine", 10: "Ten" };

const outlineBtn =
  "inline-flex items-center justify-center gap-2 border border-gold/40 px-8 py-4 text-xs uppercase tracking-[0.3em] text-cream transition duration-500 hover:border-gold hover:bg-gold/10 hover:text-gold";
const goldBtn =
  "btn-gold inline-flex items-center justify-center gap-2 px-8 py-4 text-xs font-medium uppercase tracking-[0.3em]";
const h2 = "font-display text-4xl font-light leading-tight text-cream sm:text-6xl";

export default function Home() {
  const hours = openingHours();

  return (
    <>
      <script
        type="application/ld+json"
        // Escape "<" so the JSON can never close the script tag early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div aria-hidden className="intro fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6 bg-ink">
        <svg viewBox="0 0 100 100" className="h-24 w-24 text-gold">
          <circle className="intro-ring" cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="0.8" />
          <text x="50" y="64" textAnchor="middle" fill="currentColor" className="intro-word font-display" fontSize="44" fontWeight="300">
            L
          </text>
        </svg>
        <p className="intro-word text-xs uppercase tracking-[0.6em] text-gold/80">{restaurant.name}</p>
      </div>

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>

      <header className="site-header fixed inset-x-0 top-0 z-20 border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
          <a href="#top" className="relative z-30 flex items-center gap-3 font-display text-2xl tracking-[0.12em] text-cream">
            <span aria-hidden className="grid h-9 w-9 place-items-center rounded-full border border-gold/50 text-lg text-gold">
              L
            </span>
            {restaurant.name}
          </a>
          <nav aria-label="Main" className="hidden items-center gap-7 text-[11px] uppercase tracking-[0.25em] text-cream/70 lg:flex">
            {nav.slice(0, -1).map((n) => (
              <a key={n.href} href={n.href} className="transition hover:text-gold">
                {n.label}
              </a>
            ))}
            <a href="#reserve" className="border border-gold/60 px-5 py-2.5 text-gold transition duration-500 hover:bg-gold hover:text-ink">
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
            <p className="fade-up after-intro mb-6 text-xs uppercase tracking-[0.5em] text-gold">{restaurant.tagline}</p>
            <h1 className="fade-up after-intro foil font-display text-7xl font-light leading-none tracking-[0.06em] [--d:120ms] sm:text-9xl">
              {restaurant.name}
            </h1>
            <Ornament className="fade-up after-intro mt-8 [--d:200ms]" />
            <p className="fade-up after-intro mx-auto mt-8 max-w-xl font-display text-xl italic leading-8 text-cream/80 [--d:260ms] sm:text-2xl">
              {restaurant.description}
            </p>
            <div className="fade-up after-intro mt-10 flex flex-col justify-center gap-4 [--d:380ms] sm:flex-row">
              <a href="#reserve" className={goldBtn}>
                Book a table
              </a>
              <a href="#menu" className={outlineBtn}>
                View the menu
              </a>
            </div>
            <OpenStatus className="fade-up after-intro mt-8 text-cream/70 [--d:500ms]" />
          </div>
          <a
            href="#about"
            aria-label="Scroll to our story"
            className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-cream/50 sm:flex"
          >
            Discover
            <span aria-hidden className="scroll-cue h-12 w-px" />
          </a>
        </section>

        <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
          <div className="reveal grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <SectionLabel>Our story</SectionLabel>
              <h2 className={cn("mt-5", h2)}>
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

        <section aria-label="Our philosophy" className="relative overflow-hidden border-y border-gold/15 px-4 py-28 text-center">
          <div aria-hidden className="glow absolute inset-0 opacity-60" />
          <figure className="reveal relative mx-auto max-w-4xl">
            <Ornament />
            <blockquote className="mt-10 font-display text-3xl font-light italic leading-snug text-cream sm:text-5xl">
              &ldquo;Light the candles, pour the wine, and let the evening <span className="foil not-italic">take its time.</span>&rdquo;
            </blockquote>
            <figcaption className="mt-10 text-xs uppercase tracking-[0.5em] text-gold/80">The house rule</figcaption>
          </figure>
        </section>

        <section id="menu" className="scroll-mt-20 border-y border-cream/10 bg-white/[0.02]">
          <div className="reveal mx-auto max-w-6xl px-4 py-24 sm:px-6">
            <div className="text-center">
              <SectionLabel>This season</SectionLabel>
              <h2 className={cn("mt-5", h2)}>The menu</h2>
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

        <section id="chefs-table" className="relative scroll-mt-20 overflow-hidden px-4 py-28 sm:px-6">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(201_162_92/0.12),transparent_60%)]" />
          <div className="reveal frame relative mx-auto grid max-w-6xl gap-14 bg-ink/80 p-8 sm:p-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
            <div>
              <SectionLabel>{tasting.seats} seats at the pass</SectionLabel>
              <h2 className={cn("mt-5", h2)}>
                The Chef&apos;s <em className="foil">Table</em>
              </h2>
              <p className="mt-8 max-w-md leading-8 text-cream/70">
                {WORDS[tasting.courses.length] ?? tasting.courses.length} courses cooked
                in front of you, each one handed across the pass by the chef who made it. {tasting.nights} nights, one
                sitting at {tasting.time}.
              </p>
              <dl className="mt-10 grid max-w-sm grid-cols-2 border-y border-gold/20">
                <div className="py-6">
                  <dt className="text-[10px] uppercase tracking-[0.35em] text-cream/50">Tasting menu</dt>
                  <dd className="mt-2 font-display text-4xl font-light text-gold">
                    {currency}
                    {tasting.price}
                  </dd>
                </div>
                <div className="border-l border-gold/20 py-6 pl-6">
                  <dt className="text-[10px] uppercase tracking-[0.35em] text-cream/50">Wine pairing</dt>
                  <dd className="mt-2 font-display text-4xl font-light text-gold">
                    +{currency}
                    {tasting.pairing}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-cream/45">Per guest. The menu follows the season.</p>
              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <a
                  href={whatsapp("Hello Lumina, I'd like to book the chef's table.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={goldBtn}
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Request seats
                </a>
                <a href="#reserve" className={outlineBtn}>
                  Book the dining room
                </a>
              </div>
            </div>
            <ol className="space-y-1">
              {tasting.courses.map((c, i) => (
                <li
                  key={c.name}
                  className="group grid grid-cols-[3rem_1fr] items-baseline gap-4 border-b border-cream/10 py-4 transition duration-500 hover:border-gold/40"
                >
                  <span className="font-display text-lg italic text-gold/70">{ROMAN[i]}</span>
                  <span>
                    <span className="block font-display text-2xl font-light text-cream transition duration-500 group-hover:text-gold">
                      {c.name}
                    </span>
                    <span className="mt-1 block text-sm text-cream/55">{c.detail}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="cellar" className="relative scroll-mt-20 overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-4 px-4 py-24 sm:px-6 md:grid-cols-2">
            <div className="reveal order-2 md:order-1">
              <SectionLabel>The cellar</SectionLabel>
              <h2 className={cn("mt-5", h2)}>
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
              <h2 className={cn("mt-5", h2)}>Experiences</h2>
            </div>
            <div className="mt-16 grid gap-6 md:grid-cols-3">
              {experiences.map((x, i) => (
                <article
                  key={x.title}
                  className="reveal frame group flex flex-col bg-ink p-10 transition duration-700 hover:-translate-y-1 hover:shadow-[0_30px_80px_-30px_rgb(201_162_92/0.45)]"
                >
                  <span className="font-display text-sm italic text-gold/70">{ROMAN[i]}</span>
                  <h3 className="mt-4 font-display text-3xl font-light text-cream transition duration-500 group-hover:text-gold">
                    {x.title}
                  </h3>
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
              <h2 className={cn("mt-5", h2)}>Find us</h2>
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
          <dl className="reveal mt-20 grid border-y border-gold/20 sm:grid-cols-3">
            {houseNotes.map((n, i) => (
              <div key={n.label} className={cn("py-6 text-center", i > 0 && "border-t border-gold/20 sm:border-l sm:border-t-0")}>
                <dt className="text-[10px] uppercase tracking-[0.4em] text-gold/80">{n.label}</dt>
                <dd className="mt-2 font-display text-xl font-light text-cream">{n.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="reserve" className="scroll-mt-20 border-t border-cream/10 bg-white/[0.02]">
          <div className="reveal mx-auto max-w-2xl px-4 py-24 sm:px-6">
            <div className="text-center">
              <SectionLabel>Reservations</SectionLabel>
              <h2 className={cn("mt-5", h2)}>Reserve your table</h2>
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
            <div className="frame bg-ink/60 p-6 sm:p-10">
              <ReservationForm />
            </div>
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

      <footer className="border-t border-gold/15 pb-24 sm:pb-0">
        <div className="px-4 pt-20 text-center">
          <p className="foil font-display text-7xl font-light tracking-[0.08em] sm:text-9xl">{restaurant.name}</p>
          <Ornament className="mt-6" />
          <p className="mt-6 font-display text-lg italic text-cream/60">{restaurant.tagline}</p>
        </div>
        <div className="mx-auto mt-12 flex max-w-6xl flex-col items-center gap-6 border-t border-cream/10 px-4 py-10 text-sm text-cream/50 md:flex-row md:justify-between md:px-6">
          <p className="text-xs uppercase tracking-[0.3em]">{contact.address.join(", ")}</p>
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
