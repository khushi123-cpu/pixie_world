import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { Quiz } from "@/components/pixie/Quiz";
import { Reveal } from "@/components/pixie/Reveal";
import { CardStage } from "@/components/pixie/CardStage";

import {
  scorePersona,
  QUESTIONS,
  type PersonaKey,
} from "@/lib/pixie-config";

import {
  generateQuiz,
  generateCardCopy,
  type AiQuestion,
} from "@/lib/pixie-ai.functions";

const title = "Pixie — Find Your Colorway";

const description =
  "Take the AI-written Pixie quiz, meet your colorway persona, and generate a shareable card. The anti-boring smartwatch.";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),

  component: Index,
});

type Stage = "quiz" | "reveal" | "card";

export type Pick = {
  prompt: string;
  answer: string;
};

function Index() {
  const [stage, setStage] = useState<Stage>("quiz");
  const [persona, setPersona] = useState<PersonaKey | null>(null);
  const [picks, setPicks] = useState<Pick[]>([]);

  const variant = useMemo(
    () => Math.floor(Math.random() * 3),
    []
  );

  const quizFn = useServerFn(generateQuiz);
  const copyFn = useServerFn(generateCardCopy);

  const quiz = useQuery({
    queryKey: ["pixie-quiz"],
    queryFn: () => quizFn({}),
    staleTime: Infinity,
    retry: 1,
  });

  const copy = useQuery({
    queryKey: [
      "pixie-copy",
      persona,
      picks.map((p) => p.answer).join("|"),
    ],

    enabled: Boolean(persona) && picks.length > 0,

    staleTime: Infinity,
    retry: 1,

    queryFn: () =>
      copyFn({
        data: {
          persona: persona!,
          picks,
        },
      }),
  });

  const questions: AiQuestion[] =
    quiz.data?.questions ?? QUESTIONS;

  function restart() {
    setPersona(null);
    setPicks([]);
    setStage("quiz");
  }

  return (
    <main className="grain min-h-screen bg-cream text-ink">

      {stage === "quiz" && (
        <Quiz
          questions={questions}
          onDone={(answers, nextPicks) => {
            setPersona(scorePersona(answers));
            setPicks(nextPicks);
            setStage("reveal");
          }}
        />
      )}

      {stage === "reveal" && persona && (
        <Reveal
          persona={persona}
          copy={copy.data ?? null}
          onNext={() => setStage("card")}
          onRetake={restart}
        />
      )}

      {stage === "card" && persona && (
        <CardStage
          persona={persona}
          variant={variant}
          copy={copy.data ?? null}
          copyLoading={copy.isLoading}
          onRetake={restart}
        />
      )}

    </main>
  );
}