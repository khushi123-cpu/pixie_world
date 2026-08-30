import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { geminiJson } from "./gemini.server";

const personaEnum = ["orange", "green", "blue"] as const;

export type AiQuestion = {
  prompt: string;
  options: { label: string; persona: (typeof personaEnum)[number] }[];
};

const VOICE = `You write for Pixie, a Gen Z smartwatch brand with an "anti-boring club" voice:
playful, nostalgic, a little unhinged, never corporate, no emoji spam, no hashtags.
The three colorway personas are:
- orange = "Citrus Park": loud, social, first one out the door, unpaid group-chat event planner.
- green = "Mint Mischief": chaotic with great taste, secret second plans, would rather be interesting than correct.
- blue = "Daydreamer": dreamy, elsewhere-mostly, romanticises bus rides and cold coffee, slow on purpose.`;

export const generateQuiz = createServerFn({ method: "GET" }).handler(async () => {
  const data = await geminiJson<{ questions: AiQuestion[] }>(
    `${VOICE}

Write a fresh 5-question personality quiz that secretly sorts someone into one of the three personas.
Rules:
- Each question is a short, specific, sensory or scenario prompt (max 60 characters), never generic ("what is your favourite colour" is banned).
- Exactly 3 options per question, one per persona, in a shuffled order.
- Each option label is max 62 characters, written in first person or second person, funny and oddly specific.
- Never name the personas or colors in the questions or options.`,
    {
      type: "object",
      properties: {
        questions: {
          type: "array",
          minItems: 5,
          maxItems: 5,
          items: {
            type: "object",
            properties: {
              prompt: { type: "string" },
              options: {
                type: "array",
                minItems: 3,
                maxItems: 3,
                items: {
                  type: "object",
                  properties: {
                    label: { type: "string" },
                    persona: { type: "string", enum: [...personaEnum] },
                  },
                  required: ["label", "persona"],
                },
              },
            },
            required: ["prompt", "options"],
          },
        },
      },
      required: ["questions"],
    },
  );

  const valid = (data.questions ?? []).filter(
    (q) =>
      q?.prompt &&
      q.options?.length === 3 &&
      new Set(q.options.map((o) => o.persona)).size === 3 &&
      q.options.every((o) => o.label && personaEnum.includes(o.persona)),
  );
  if (valid.length < 5) throw new Error("Quiz generation returned an unusable shape");
  return { questions: valid.slice(0, 5) };
});

export type CardCopy = {
  tagline: string;
  lines: string[];
  sticker: string;
  caption: string;
};

export const generateCardCopy = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        persona: z.enum(personaEnum),
        name: z.string().max(20).optional(),
        picks: z.array(z.object({ prompt: z.string(), answer: z.string() })).max(8),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const transcript = data.picks.map((p, i) => `${i + 1}. ${p.prompt} → ${p.answer}`).join("\n");

    return await geminiJson<CardCopy>(
      `${VOICE}

Someone just finished the quiz. Their persona is "${data.persona}".
${data.name ? `Their name is ${data.name}.` : "They did not give a name."}
Their actual answers:
${transcript}

Write copy for a shareable Instagram card that reacts to THEIR SPECIFIC ANSWERS, not generic persona filler.
- tagline: 3-5 words, ALL CAPS, no punctuation, feels like a stamp.
- lines: exactly 2 short lines, max 46 characters each, a loving roast that references at least one of their answers.
- sticker: one or two words, ALL CAPS, max 12 characters, silly badge text.
- caption: one Instagram caption, max 140 characters, lowercase-ish, ends with a soft flex. No hashtags.`,
      {
        type: "object",
        properties: {
          tagline: { type: "string" },
          lines: { type: "array", minItems: 2, maxItems: 2, items: { type: "string" } },
          sticker: { type: "string" },
          caption: { type: "string" },
        },
        required: ["tagline", "lines", "sticker", "caption"],
      },
    );
  });
