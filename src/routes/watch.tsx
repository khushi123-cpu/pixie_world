import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  ShoppingBag,
  Star,
  User,
  Zap,
} from "lucide-react";
import { PERSONAS, PERSONA_ORDER, type PersonaKey } from "@/lib/pixie-config";

const title = "Pixie Fit Watch — Health Tracking That Isn't Boring";
const description =
  "Pixie Fit: 1.96\" AMOLED, 24/7 heart rate, SpO2, sleep + stress scores, 120 sport modes and 7-day battery. Three loud colorways. Built for people who move.";

export const Route = createFileRoute("/watch")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WatchPage,
});

const PRICE = 2499;
const MRP = 5999;
const OFF_PCT = Math.round(((MRP - PRICE) / MRP) * 100);
const GIFT_FEE = 99;
const PROTECT_FEE = 199;

const CHARACTERS: Record<PersonaKey, { img: string; move: string; line: string }> = {
  orange: {
    img: "/assets/char-orange.png",
    move: "5K before breakfast",
    line: "Citrus Pop turns every run into a lap of honour.",
  },
  green: {
    img: "/assets/char-green.png",
    move: "Mobility, then mischief",
    line: "Mint Mischief stretches first, explains later.",
  },
  blue: {
    img: "/assets/char-blue.png",
    move: "Breathwork o'clock",
    line: "Periwinkle Drift makes slow feel like a flex.",
  },
};

const SPECS = [
  { k: "Display", v: '1.96" AMOLED, 600 nits' },
  { k: "Battery", v: "7 days typical · 20 days standby" },
  { k: "Sport modes", v: "120+ with auto-detect" },
  { k: "Sensors", v: "HR · SpO₂ · skin temp · accelerometer" },
  { k: "Water", v: "IP68 — sweat, rain, pool" },
  { k: "Weight", v: "32g with strap" },
];

const HEALTH = [
  {
    t: "Heart rate, all day",
    d: "Continuous optical HR with zone alerts, so you know when you're actually training and when you're just vibing.",
    stat: "24/7",
  },
  {
    t: "Sleep that gets graded",
    d: "REM, deep and light stages plus a morning readiness score that tells you whether today is a PR day or a walk day.",
    stat: "0–100",
  },
  {
    t: "Stress + breathe",
    d: "HRV-based stress tracking with a 60-second guided breath session that buzzes you before the spiral starts.",
    stat: "HRV",
  },
  {
    t: "SpO₂ on demand",
    d: "Blood oxygen spot checks and overnight averages, mapped against your altitude and activity.",
    stat: "95–99%",
  },
];

const FAQ = [
  {
    q: "Does it work with my phone?",
    a: "Android 8+ and iOS 14+. Pair in about 30 seconds with the Pixie app.",
  },
  {
    q: "Is the health data medical grade?",
    a: "No — it's wellness tracking, built to spot trends and nudge habits, not to diagnose anything.",
  },
  {
    q: "Can I swap straps?",
    a: "Yes. Quick-release 22mm pins, and every colorway strap fits every case.",
  },
  { q: "Warranty?", a: "1 year, plus 30-day no-questions returns." },
];

function inr(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

function WatchPage() {
  const [key, setKey] = useState<PersonaKey>("orange");
  const [slide, setSlide] = useState(0);
  const [model, setModel] = useState<"watch" | "combo">("watch");
  const [gift, setGift] = useState(false);
  const [protect, setProtect] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [left, setLeft] = useState({ h: 13, m: 42, s: 18 });

  const p = PERSONAS[key];
  const c = CHARACTERS[key];

  const gallery = useMemo(
    () => [
      { src: p.watch, alt: `Pixie Fit smartwatch in ${p.colorway}` },
      { src: c.img, alt: `Person wearing the Pixie Fit ${p.colorway} smartwatch` },
    ],
    [p.watch, p.colorway, c.img],
  );

  useEffect(() => {
    setSlide(0);
  }, [key]);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      setLeft({
        h: Math.floor(diff / 3_600_000),
        m: Math.floor((diff % 3_600_000) / 60_000),
        s: Math.floor((diff % 60_000) / 1000),
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const total = PRICE + (gift ? GIFT_FEE : 0) + (protect ? PROTECT_FEE : 0);
  const pad = (n: number) => n.toString().padStart(2, "0");

  function checkPin() {
    if (!/^\d{6}$/.test(pin)) {
      setPinMsg("Enter a 6-digit pincode.");
      return;
    }
    setPinMsg(`Usually arrives in 2–4 days for ${pin}. Free delivery.`);
  }

  return (
    <main className="min-h-screen bg-white text-ink">
      <div className="bg-black py-2 text-center text-[13px] text-white">
        <span className="opacity-80">‹</span>
        <span className="mx-3">Pixie Fit drop · 58% off today · Shop now →</span>
        <span className="opacity-80">›</span>
      </div>

      <header className="sticky top-0 z-50 border-b border-black/8 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between px-5">
          <Link to="/" className="text-[22px] font-extrabold lowercase tracking-tight">
            pixie
          </Link>
          <nav className="hidden items-center gap-7 text-[15px] font-medium md:flex">
            <Link to="/" className="hover:opacity-60">
              Colorways
            </Link>
            <span className="text-black">Pixie Fit</span>
            <Link to="/quiz" className="hover:opacity-60">
              quiz
            </Link>
            <span className="hover:opacity-60">Gift Store</span>
            <span className="hover:opacity-60">New Launches</span>
          </nav>
          <div className="flex items-center gap-4 text-black">
            <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
            <User className="h-[18px] w-[18px]" strokeWidth={1.75} />
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1280px] px-5 pt-4 text-[13px] text-black/45">
        <Link to="/" className="hover:text-black">
          Home
        </Link>
        <span className="mx-1.5">›</span>
        <span>Smart Watches</span>
        <span className="mx-1.5">›</span>
        <span className="text-black/70">Pixie Fit Watch</span>
      </div>

      <section className="mx-auto grid w-full max-w-[1280px] gap-8 px-5 py-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="lg:sticky lg:top-20">
          <div className="relative flex min-h-[420px] items-center justify-center bg-white sm:min-h-[560px]">
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => setSlide((s) => (s - 1 + gallery.length) % gallery.length)}
              className="absolute left-0 z-10 p-2 text-black/35 hover:text-black"
            >
              <ChevronLeft className="h-10 w-10" strokeWidth={1.25} />
            </button>
            <img
              key={`${key}-${slide}`}
              src={gallery[slide]!.src}
              alt={gallery[slide]!.alt}
              width={1024}
              height={1024}
              className="max-h-[560px] w-full object-contain"
            />
            <button
              type="button"
              aria-label="Next image"
              onClick={() => setSlide((s) => (s + 1) % gallery.length)}
              className="absolute right-0 z-10 p-2 text-black/35 hover:text-black"
            >
              <ChevronRight className="h-10 w-10" strokeWidth={1.25} />
            </button>
          </div>
        </div>

        <div className="pb-8">
          <h1 className="text-[34px] font-extrabold leading-none tracking-tight sm:text-[40px]">
            Pixie Fit
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-[13px] text-black/55">
            <Star className="h-3.5 w-3.5 fill-black text-black" />
            4.9
            <span className="text-black/35">( 86 )</span>
          </p>
          <p className="mt-3 text-[14px] leading-snug text-black/55">
            7 Day Battery | 1.96" AMOLED Display | 24/7 Heart Rate | 120 Sport Modes | SpO₂ | Sleep
            + Stress
          </p>

          <div className="mt-5 flex flex-wrap items-end gap-2.5">
            <span className="text-[32px] font-extrabold leading-none">{inr(PRICE)}</span>
            <span className="pb-0.5 text-[18px] text-black/35 line-through">{inr(MRP)}</span>
            <span className="pb-1 text-[15px] font-semibold text-emerald-600">{OFF_PCT}% off</span>
          </div>
          <p className="mt-1 text-[12px] text-black/40">(MRP Inclusive of all taxes)</p>

          <div className="mt-4 flex items-center justify-between rounded-full bg-gradient-to-r from-orange-200 via-amber-100 to-yellow-100 px-4 py-2.5 text-[13px] font-medium">
            <span>
              Limited Time Offer <span className="font-bold">{OFF_PCT}% OFF</span>
            </span>
            <span className="tabular-nums text-black/70">
              {pad(left.h)}h : {pad(left.m)}m : {pad(left.s)}s
            </span>
          </div>

          <p className="mt-6 text-[13px] font-semibold">Models</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setModel("watch")}
              className={`rounded-full px-4 py-2 text-[13px] font-medium ${
                model === "watch" ? "bg-neutral-200" : "border border-black/15 bg-white"
              }`}
            >
              Pixie Fit
            </button>
          <Link
  to="/quiz"
  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-black px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
>
  <span>Which Pixie Are You?</span>

  <span className="transition-transform duration-300 group-hover:translate-x-1">
    →
  </span>
</Link>
          </div>
          <p className="mt-6 text-[13px]">
            Colour <span className="font-semibold">{p.colorway}</span>
          </p>
          <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
            {PERSONA_ORDER.map((k) => {
              const pp = PERSONAS[k];
              const active = k === key;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKey(k)}
                  aria-pressed={active}
                  className="w-[92px] shrink-0 text-left"
                >
                  <span
                    className={`block overflow-hidden rounded-md border ${
                      active ? "border-black" : "border-transparent"
                    }`}
                    style={{ backgroundColor: `${pp.hex}22` }}
                  >
                    <img
                      src={pp.watch}
                      alt={pp.colorway}
                      className="h-[92px] w-full object-contain"
                    />
                  </span>
                  <span className="mt-1.5 block text-[12px] leading-tight text-black/70">
                    {pp.colorway}
                  </span>
                  <span className="block text-[12px] font-semibold">{inr(PRICE)}</span>
                  <span className="block text-[11px] text-black/35 line-through">{inr(MRP)}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-[13px] font-semibold">Personalisation</p>
          <label className="mt-2 flex cursor-pointer items-center gap-3 rounded-full bg-gradient-to-r from-orange-100 to-amber-50 px-4 py-3 text-[13px]">
            <input
              type="checkbox"
              checked={gift}
              onChange={(e) => setGift(e.target.checked)}
              className="h-4 w-4 accent-black"
            />
            Make it a gift order @ {inr(GIFT_FEE)}
          </label>

          <p className="mt-5 text-[13px] font-semibold">Device Protection</p>
          <label className="mt-2 flex cursor-pointer items-start gap-3 rounded-2xl bg-sky-50 px-4 py-3 text-[13px]">
            <input
              type="checkbox"
              checked={protect}
              onChange={(e) => setProtect(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-black"
            />
            <span>Add 1-Year Accidental & Liquid Damage Protection @ {inr(PROTECT_FEE)}</span>
          </label>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAdded(true)}
              className="rounded-xl border border-black py-3.5 text-[15px] font-semibold leading-tight"
            >
              {added ? "Added" : "Add to Cart"}
              <span className="mt-0.5 block text-[10px] font-medium tracking-wide text-black/45">
                % ADDITIONAL OFFERS
              </span>
            </button>
            <button
              type="button"
              onClick={() => setAdded(true)}
              className="rounded-xl bg-black py-3.5 text-[15px] font-semibold leading-tight text-white"
            >
              Buy Now
              <span className="mt-0.5 flex items-center justify-center gap-1 text-[10px] font-medium tracking-wide text-white/70">
                <Zap className="h-3 w-3 fill-red-500 text-red-500" /> FASTER CHECKOUT
              </span>
            </button>
          </div>
          {added && (
            <p className="mt-2 text-[13px] text-emerald-700">
              {p.colorway} in the bag — {inr(total)}
              {model === "combo" ? " · quiz link included" : ""}.
            </p>
          )}

          <p className="mt-6 text-[13px] font-medium">Check delivery date</p>
          <div className="mt-2 flex items-center gap-2 border-b border-black/20 pb-2">
            <MapPin className="h-4 w-4 text-black/40" />
            <input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              onKeyDown={(e) => e.key === "Enter" && checkPin()}
              placeholder="Enter pincode"
              className="w-full bg-transparent text-[14px] outline-none placeholder:text-black/35"
            />
            <button
              type="button"
              onClick={checkPin}
              className="text-[13px] font-semibold text-black/70"
            >
              Check
            </button>
          </div>
          {pinMsg && <p className="mt-2 text-[12px] text-black/55">{pinMsg}</p>}

          <p className="mt-4 rounded-xl border border-black/10 px-3 py-2.5 text-[13px]">
            or <span className="font-semibold text-emerald-700">{inr(625)}/month</span> (4 months)
            via Pixie Pay Later
          </p>

          {(
            [
              {
                id: "desc",
                title: "Description",
                body: (
                  <p>
                    Heart rate, sleep scores, stress checks and 120 sport modes — in a watch that
                    looks like it belongs on a Gen Z wrist, not a spreadsheet. Track your whole
                    vibe.
                  </p>
                ),
              },
              {
                id: "feat",
                title: "Key Features",
                body: (
                  <ul className="list-disc space-y-1 pl-4">
                    {HEALTH.map((h) => (
                      <li key={h.t}>
                        <strong>{h.t}.</strong> {h.d}
                      </li>
                    ))}
                  </ul>
                ),
              },
              {
                id: "spec",
                title: "Specifications",
                body: (
                  <dl className="space-y-2">
                    {SPECS.map((s) => (
                      <div key={s.k} className="flex justify-between gap-4">
                        <dt className="text-black/45">{s.k}</dt>
                        <dd className="text-right font-medium">{s.v}</dd>
                      </div>
                    ))}
                  </dl>
                ),
              },
            ] as const
          ).map((row) => (
            <div key={row.id} className="mt-3 overflow-hidden rounded-2xl bg-neutral-100">
              <button
                type="button"
                onClick={() => setOpen(open === row.id ? null : row.id)}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[15px] font-semibold"
              >
                {row.title}
                <ChevronDown
                  className={`h-4 w-4 transition ${open === row.id ? "rotate-180" : ""}`}
                />
              </button>
              {open === row.id && (
                <div className="px-4 pb-4 text-[13px] leading-relaxed text-black/70">
                  {row.body}
                </div>
              )}
            </div>
          ))}

          <div className="mt-6 grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-black/55">
            <div className="rounded-xl bg-neutral-50 py-3">30-day returns</div>
            <div className="rounded-xl bg-neutral-50 py-3">1 year warranty</div>
            <div className="rounded-xl bg-neutral-50 py-3">Secure payment</div>
          </div>

          {model === "combo" && (
            <Link
              to="/"
              className="mt-5 block text-center text-[13px] font-semibold underline underline-offset-4"
            >
              Find your colorway in the quiz →
            </Link>
          )}
        </div>
      </section>

      <section className="border-t border-black/8 bg-neutral-50">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16">
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-black/40">
            what it actually does
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Health stuff, minus the lecture.
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {HEALTH.map((h) => (
              <article key={h.t} className="rounded-2xl bg-white p-6">
                <span className="text-3xl font-extrabold" style={{ color: p.hex }}>
                  {h.stat}
                </span>
                <h3 className="mt-2 text-xl font-bold tracking-tight">{h.t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-black/65">{h.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1280px] px-5 py-16">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Pick a colour.
          <br />
          The whole mood follows.
        </h2>
        <p className="mt-3 max-w-lg text-[16px] text-black/60">{c.line}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {PERSONA_ORDER.map((k) => {
            const pp = PERSONAS[k];
            const ch = CHARACTERS[k];
            const active = k === key;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setKey(k)}
                className={`overflow-hidden rounded-2xl border p-5 text-left ${
                  active ? "border-black" : "border-black/10"
                }`}
              >
                <img
                  src={ch.img}
                  alt={`Person wearing the Pixie Fit ${pp.colorway} smartwatch`}
                  loading="lazy"
                  width={768}
                  height={1024}
                  className="mx-auto h-56 w-auto object-contain"
                />
                <p className="mt-3 text-xl font-bold" style={{ color: pp.hex }}>
                  {pp.colorway}
                </p>
                <p className="text-[12px] font-semibold uppercase tracking-widest text-black/40">
                  {ch.move}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[720px] px-5 pb-24">
        <h2 className="text-3xl font-extrabold tracking-tight">Questions, answered</h2>
        <div className="mt-5 space-y-2">
          {FAQ.map((f) => (
            <details key={f.q} className="rounded-2xl bg-neutral-100 px-4 py-3.5">
              <summary className="cursor-pointer list-none text-[16px] font-semibold">
                {f.q}
              </summary>
              <p className="mt-2 text-[14px] leading-relaxed text-black/65">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="sticky bottom-0 z-40 border-t border-black/10 bg-white/95 px-5 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[13px] font-semibold">Pixie Fit · {p.colorway}</p>
            <p className="text-[15px] font-extrabold">{inr(total)}</p>
          </div>
          <button
            type="button"
            onClick={() => setAdded(true)}
            className="rounded-xl bg-black px-5 py-3 text-[14px] font-semibold text-white"
          >
            Add to cart
          </button>
        </div>
      </div>
    </main>
  );
}
