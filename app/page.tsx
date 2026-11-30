import ReservationForm from "@/components/ReservationForm";
import { hours, menu, restaurant } from "@/lib/content";

const nav = [
  { href: "#about", label: "About" },
  { href: "#menu", label: "Menu" },
  { href: "#visit", label: "Visit" },
  { href: "#reserve", label: "Reserve" },
];

export default function Home() {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-20 border-b border-cream/10 bg-ink/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <a href="#top" className="font-display text-2xl tracking-wide text-cream">
            {restaurant.name}
          </a>
          <nav className="hidden gap-8 text-xs uppercase tracking-[0.2em] text-cream/70 sm:flex">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="transition hover:text-gold">
                {n.label}
              </a>
            ))}
          </nav>
          <a href="#reserve" className="border border-gold px-4 py-2 text-xs uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-ink sm:hidden">
            Reserve
          </a>
        </div>
      </header>

      <main id="top">
        <section className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 text-center">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(201,162,92,0.22),transparent_60%)]" />
          <div className="relative max-w-3xl">
            <p className="mb-6 text-xs uppercase tracking-[0.4em] text-gold">{restaurant.tagline}</p>
            <h1 className="font-display text-6xl leading-none text-cream sm:text-8xl">{restaurant.name}</h1>
            <p className="mx-auto mt-8 max-w-xl text-lg leading-8 text-cream/70">{restaurant.description}</p>
            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <a href="#reserve" className="bg-gold px-8 py-4 text-sm uppercase tracking-[0.2em] text-ink transition hover:bg-gold/90">
                Book a table
              </a>
              <a href="#menu" className="border border-cream/30 px-8 py-4 text-sm uppercase tracking-[0.2em] text-cream transition hover:border-gold hover:text-gold">
                View the menu
              </a>
            </div>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <h2 className="font-display text-4xl leading-tight text-cream sm:text-5xl">
              Cooked over fire, <em className="text-gold">served without hurry.</em>
            </h2>
            <div className="space-y-5 text-cream/70 leading-8">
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
        </section>

        <section id="menu" className="scroll-mt-20 border-y border-cream/10 bg-white/[0.02]">
          <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
            <p className="text-center text-xs uppercase tracking-[0.4em] text-gold">This season</p>
            <h2 className="mt-4 text-center font-display text-4xl text-cream sm:text-5xl">The menu</h2>
            <div className="mt-16 grid gap-12 md:grid-cols-3">
              {menu.map((section) => (
                <div key={section.course}>
                  <h3 className="border-b border-gold/40 pb-3 font-display text-2xl text-gold">{section.course}</h3>
                  <ul className="mt-6 space-y-6">
                    {section.dishes.map((dish) => (
                      <li key={dish.name}>
                        <p className="text-cream">{dish.name}</p>
                        <p className="mt-1 text-sm text-cream/60">{dish.detail}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="visit" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-gold">Visit</p>
              <h2 className="mt-4 font-display text-4xl text-cream sm:text-5xl">Opening hours</h2>
            </div>
            <dl className="divide-y divide-cream/10">
              {hours.map((h) => (
                <div key={h.days} className="flex justify-between gap-4 py-4">
                  <dt className="text-cream/70">{h.days}</dt>
                  <dd className="text-cream">{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="reserve" className="scroll-mt-20 border-t border-cream/10 bg-white/[0.02]">
          <div className="mx-auto max-w-2xl px-4 py-24 sm:px-6">
            <p className="text-center text-xs uppercase tracking-[0.4em] text-gold">Reservations</p>
            <h2 className="mt-4 text-center font-display text-4xl text-cream sm:text-5xl">Reserve your table</h2>
            <p className="mx-auto mt-4 mb-12 max-w-md text-center text-cream/60">
              Book online for up to 12 guests. For larger parties, please contact us directly.
            </p>
            <ReservationForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-cream/10 px-4 py-10 text-center text-sm text-cream/50">
        © {new Date().getFullYear()} {restaurant.name}. All rights reserved.
      </footer>
    </>
  );
}
