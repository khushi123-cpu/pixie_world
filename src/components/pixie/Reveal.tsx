import { PERSONAS, type PersonaKey } from "@/lib/pixie-config";
import type { CardCopy } from "@/lib/pixie-ai.functions";

export function Reveal({
  persona,
  copy,
  onNext,
  onRetake,
}: {
  persona: PersonaKey;
  copy: CardCopy | null;
  onNext: () => void;
  onRetake: () => void;
}) {
  const p = PERSONAS[persona];
  const flavor = copy?.lines?.length ? copy.lines : p.flavor;


  return (
    <section
      className="stage-in flex min-h-screen w-full flex-col items-center px-6 py-10"
      style={{ backgroundColor: `${p.hex}2e` }}
    >
      <div className="w-full max-w-lg">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-ink/50">
          Your colorway
        </p>
        <h2 className="mt-2 font-display text-6xl font-black leading-[0.92] tracking-tight sm:text-7xl">
          You're{" "}
          <span style={{ color: p.hex }}>
            {p.name} {p.emoji}
          </span>
        </h2>

        <div className="polaroid mt-7 rotate-[1.2deg]">
          <img
            src={p.portrait}
            alt={`${p.name} persona portrait`}
            loading="lazy"
            width={1024}
            height={1024}
            className="aspect-square w-full rounded-sm object-cover"
          />
        </div>

        <div className="mt-6 space-y-2">
          {flavor.map((line) => (
            <p key={line} className="text-lg leading-relaxed text-ink/80">
              {line}
            </p>
          ))}
        </div>

        <div className="mt-7 flex items-center gap-4 rounded-2xl border border-ink/12 bg-cream/70 p-4">
          <img
            src={p.watch}
            alt={`Pixie ${p.colorway} smartwatch`}
            loading="lazy"
            width={1024}
            height={1024}
            className="h-20 w-20 rounded-xl object-cover"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink/50">
              Your watch
            </p>
            <p className="font-display text-2xl font-black" style={{ color: p.hex }}>
              {p.colorway} colorway
            </p>
          </div>
        </div>

        <button
          onClick={onNext}
          className="btn-sticker mt-8 w-full text-cream"
          style={{ backgroundColor: p.hex }}
        >
          Get your card
        </button>
        <button
          onClick={onRetake}
          className="mt-4 w-full text-sm font-semibold uppercase tracking-widest text-ink/50 underline underline-offset-4"
        >
          Retake the quiz
        </button>
      </div>
    </section>
  );
}
