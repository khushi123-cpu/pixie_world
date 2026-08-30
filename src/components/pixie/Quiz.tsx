import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { PERSONAS, type PersonaKey } from "@/lib/pixie-config";
import type { AiQuestion } from "@/lib/pixie-ai.functions";

export function Quiz({
  questions,
  onDone,
}: {
  questions: AiQuestion[];
  onDone: (
    answers: PersonaKey[],
    picks: { prompt: string; answer: string }[],
  ) => void;
}) {
  const [answers, setAnswers] = useState<PersonaKey[]>([]);
  const [picks, setPicks] = useState<{ prompt: string; answer: string }[]>([]);
  const [step, setStep] = useState(0);
  const q = questions[step]!;

  const leader = answers.length
    ? [...answers].sort(
        (a, b) =>
          answers.filter((x) => x === b).length - answers.filter((x) => x === a).length,
      )[0]!
    : null;

  function pick(persona: PersonaKey, label: string) {
    const next = [...answers, persona];
    const nextPicks = [...picks, { prompt: q.prompt, answer: label }];
    setAnswers(next);
    setPicks(nextPicks);
    if (next.length === questions.length) {
      window.setTimeout(() => onDone(next, nextPicks), 220);
    } else {
      setStep(step + 1);
    }
  }

  return (
    <section
      className="flex min-h-screen w-full flex-col items-center px-6 py-8 transition-colors duration-700"
      style={{ backgroundColor: leader ? `${PERSONAS[leader].hex}1f` : "transparent" }}
    >
      <div className="w-full max-w-lg">
       <div className="flex items-center justify-between">
  <Link
    to="/watch"
    className="font-display text-xl font-black cursor-pointer"
  >
    pixie
  </Link>

  <div className="flex gap-2">
            {questions.map((_, i) => (
              <span
                key={i}
                className="h-2.5 w-8 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: answers[i]
                    ? PERSONAS[answers[i]!].hex
                    : "rgba(28,26,23,0.12)",
                }}
              />
            ))}
          </div>
        </div>

        <div key={step} className="stage-in mt-16">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ink/45">
            Question {step + 1} of {questions.length}
          </p>
          <h2 className="mt-3 font-display text-4xl font-black leading-[1.02] tracking-tight sm:text-5xl">
            {q.prompt}
          </h2>

          <div className="mt-8 flex flex-col gap-3">
            {q.options.map((opt) => (
              <button
                key={opt.label}
                onClick={() => pick(opt.persona, opt.label)}
                className="option-card"
                style={{ ["--opt" as string]: PERSONAS[opt.persona].hex }}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full"
                  style={{ backgroundColor: PERSONAS[opt.persona].hex }}
                />
                <span className="text-left text-lg font-medium leading-snug">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
