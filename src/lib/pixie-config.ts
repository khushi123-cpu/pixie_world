export type PersonaKey = "orange" | "green" | "blue";

export type Persona = {
  key: PersonaKey;
  name: string;
  emoji: string;
  hex: string;
  ink: string;
  colorway: string;
  flavor: string[];
  taglines: string[];
  portrait: string;
  watch: string;
    cardBg: string;
};

export const PERSONAS: Record<PersonaKey, Persona> = {
  orange: {
    key: "orange",
    name: "Citrus Park",
    emoji: "🍊",
    hex: "#FF6B35",
    ink: "#2A1206",
    colorway: "Citrus Pop",
    flavor: [
      "You are the group chat's unpaid event planner.",
      "Loud in the best way — you show up early and leave last.",
      "Your battery percentage is a personality trait.",
    ],
    taglines: ["LOUD ON PURPOSE", "SUNSHINE, UNFILTERED", "FIRST ONE OUT THE DOOR"],
    portrait: "/assets/persona-orange-portrait.png",
    watch: "/assets/watch-orange.png",
    cardBg: "/assets/card-bg-orange.png",
  },
  green: {
    key: "green",
    name: "Mint Mischief",
    emoji: "🍃",
    hex: "#3DDC97",
    ink: "#06251A",
    colorway: "Mint Mischief",
    flavor: [
      "Chaotic, but with excellent taste.",
      "You'd rather be interesting than correct.",
      "Every plan you make has a secret second plan.",
    ],
    taglines: ["UP TO SOMETHING", "PLAN B WAS BETTER", "CHAOS, NEATLY FOLDED"],
    portrait: "/assets/persona-green-portrait.png",
    watch:"/assets/watch-green.png",
    cardBg: "/assets/card-bg-green.png",
  },
  blue: {
    key: "blue",
    name: "Daydreamer",
    emoji: "🌙",
    hex: "#5B8DEF",
    ink: "#0A1730",
    colorway: "Periwinkle Drift",
    flavor: [
      "Physically here. Mentally three tabs away.",
      "You romanticise bus rides and cold coffee.",
      "Slow is a strategy, not a flaw.",
    ],
    taglines: ["ELSEWHERE, MOSTLY", "SOFT LAUNCH ENERGY", "OFF IN THE GOOD WAY"],
    portrait: "/assets/persona-blue-portrait.png",
    watch: "/assets/watch-blue.png",
    cardBg: "/assets/card-bg-blue.png",
  },
};

export const PERSONA_ORDER: PersonaKey[] = ["orange", "green", "blue"];

export type Question = {
  prompt: string;
  options: { label: string; persona: PersonaKey }[];
};

export const QUESTIONS: Question[] = [
  {
    prompt: "It's 11pm on a Tuesday. Where are you?",
    options: [
      { label: "Outside. Somewhere with lights and noise.", persona: "orange" },
      { label: "Convincing one friend to do something stupid.", persona: "green" },
      { label: "In bed, scrolling maps of towns I'll never visit.", persona: "blue" },
    ],
  },
  {
    prompt: "Your camera roll is mostly…",
    options: [
      { label: "Blurry photos of people mid-laugh.", persona: "orange" },
      { label: "Screenshots I refuse to explain.", persona: "green" },
      { label: "Skies. So many skies.", persona: "blue" },
    ],
  },
  {
    prompt: "Pick a texture.",
    options: [
      { label: "Sun-warm plastic.", persona: "orange" },
      { label: "Cold soda can, condensation and all.", persona: "green" },
      { label: "Washed-out cotton, worn thin.", persona: "blue" },
    ],
  },
  {
    prompt: "The group plan collapses. You…",
    options: [
      { label: "Rebuild it in 4 minutes. Better this time.", persona: "orange" },
      { label: "Quietly celebrate, then suggest something weirder.", persona: "green" },
      { label: "Go for a walk with one very long playlist.", persona: "blue" },
    ],
  },
  {
    prompt: "A watch should mostly tell you…",
    options: [
      { label: "How much time I've got left to make it fun.", persona: "orange" },
      { label: "Nothing. It should just look unhinged and great.", persona: "green" },
      { label: "That it's okay to be a little late.", persona: "blue" },
    ],
  },
];

export function scorePersona(answers: PersonaKey[]): PersonaKey {
  const tally: Record<PersonaKey, number> = { orange: 0, green: 0, blue: 0 };
  answers.forEach((a) => (tally[a] += 1));
  const max = Math.max(...PERSONA_ORDER.map((k) => tally[k]));
  const leaders = PERSONA_ORDER.filter((k) => tally[k] === max);
  if (leaders.length === 1) return leaders[0]!;
  // Tiebreak: the most recent answer among the tied leaders wins.
  for (let i = answers.length - 1; i >= 0; i--) {
    const a = answers[i]!;
    if (leaders.includes(a)) return a;
  }
  return leaders[0]!;
}
