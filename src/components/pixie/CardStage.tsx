import { useEffect, useRef, useState } from "react";
import { PERSONAS, type PersonaKey } from "@/lib/pixie-config";
import { CARD_H, CARD_W, drawCard } from "@/lib/draw-card";
import type { CardCopy } from "@/lib/pixie-ai.functions";

export function CardStage({
  persona,
  variant,
  copy,
  copyLoading,
  onRetake,
}: {
  persona: PersonaKey;
  variant: number;
  copy: CardCopy | null;
  copyLoading?: boolean;
  onRetake: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(false);
  const p = PERSONAS[persona];

  useEffect(() => {
    let cancelled = false;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    void (async () => {
      if (cancelled) return;
      await drawCard(ctx, {
        persona,
        name,
        variant,
        tagline: copy?.tagline,
        lines: copy?.lines,
        sticker: copy?.sticker,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [persona, name, variant, copy]);

  function toBlob(): Promise<Blob | null> {
    return new Promise((resolve) => canvasRef.current?.toBlob(resolve, "image/png"));
  }

  async function download() {
    const url = canvasRef.current?.toDataURL("image/png");
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `pixie-${persona}-card.png`;
    a.click();
  }

  async function share() {
    const blob = await toBlob();
    const file = blob ? new File([blob], `pixie-${persona}-card.png`, { type: "image/png" }) : null;
    if (file && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: `I'm ${p.name}`,
          text: copy?.caption ?? "",
        });
        return;
      } catch {
        return;
      }
    }
    await download();
  }

  async function copyCaption() {
    if (!copy?.caption) return;
    await navigator.clipboard.writeText(copy.caption);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <section
      className="stage-in flex min-h-screen w-full flex-col items-center px-6 py-10"
      style={{ backgroundColor: `${p.hex}2e` }}
    >
      <div className="w-full max-w-md">
        <h2 className="font-display text-4xl font-black leading-tight tracking-tight">
          {copyLoading ? "Writing your card…" : "Your card is cooking."}
        </h2>
        <label className="mt-5 block text-xs font-semibold uppercase tracking-[0.25em] text-ink/50">
          Add your name (optional)
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={14}
          placeholder="Jess"
          className="mt-2 w-full rounded-xl border border-ink/20 bg-cream/80 px-4 py-3 text-lg font-medium outline-none focus:border-ink/50"
        />

        <div className="mt-6 flex justify-center">
          <canvas
            ref={canvasRef}
            width={CARD_W}
            height={CARD_H}
            style={{ aspectRatio: "1080 / 1920", width: "100%", maxWidth: "320px", height: "auto" }}
            className="rounded-2xl shadow-[0_20px_50px_-20px_rgba(28,26,23,0.5)]"
          />
        </div>

        {copy?.caption && (
          <div className="mt-6 rounded-2xl border border-ink/12 bg-cream/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink/50">
              Caption for the post
            </p>
            <p className="mt-2 text-base leading-relaxed text-ink/80">{copy.caption}</p>
            <button
              onClick={copyCaption}
              className="mt-3 text-sm font-semibold uppercase tracking-widest underline underline-offset-4"
              style={{ color: p.hex }}
            >
              {copied ? "Copied" : "Copy caption"}
            </button>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button onClick={share} className="btn-sticker flex-1 text-cream" style={{ backgroundColor: p.hex }}>
            Share
          </button>
          <button onClick={download} className="btn-sticker flex-1 border border-ink/25 bg-cream/70 text-ink">
            Download
          </button>
        </div>
        <button
          onClick={onRetake}
          className="mt-4 w-full text-sm font-semibold uppercase tracking-widest text-ink/50 underline underline-offset-4"
        >
          Retake quiz
        </button>
      </div>
    </section>
  );
}
