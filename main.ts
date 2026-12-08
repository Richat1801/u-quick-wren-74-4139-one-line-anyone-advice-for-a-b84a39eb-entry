// One Line, Anyone: Advice for a Fresh Start
// Entry program: scores a bank of original one-line advice candidates
// against the judge's five criteria, in order, and writes the winner
// to /output/entry.txt. Node 22 stdlib only, deterministic, no network.
import { mkdirSync, writeFileSync } from "node:fs";

// Eight original candidate lines, written fresh for this competition.
// Each is a single sentence of advice for someone starting over.
const candidates: string[] = [
  "Do the smallest useful thing today, even badly — one email, one call; fresh starts are built from finished things.",
  "Start with one honest hour: tidy a corner, call one person, and let the day prove you can begin again.",
  "Give today one small promise you can keep, then keep it — a fresh start is a promise kept, repeated.",
  "Pick the tiniest step you can finish before lunch, and finish it; momentum is kinder than motivation.",
  "Tell one trusted person what you are starting, then do the first small part while they are still listening.",
  "Begin with what your hands can do right now — wash one dish, send one kind note — and let the rest follow.",
  "Choose one thing to finish today, however small, and let that finished thing be the first brick of the new life.",
  "Write down the one step you will take before bed, then take it; starting over is a decision kept daily.",
];

// Worn phrases the judge penalises: journeys, chapters, silver linings.
const worn = ["journey", "chapter", "silver lining", "new chapter", "new journey"];

// Verbs that make advice actable today.
const actionWords = [
  "do", "email", "call", "tidy", "write", "send", "wash", "finish",
  "pick", "choose", "tell", "keep", "take", "begin", "start",
];

interface Scores {
  actionable: number;
  warmth: number;
  insight: number;
  freshness: number;
  craft: number;
  total: number;
}

function score(line: string): Scores {
  const lower = line.toLowerCase();
  const words = lower.replace(/[^a-z0-9' -]/g, " ").split(/\s+/).filter(Boolean);

  // 1. On-subject and actionable: concrete verbs, a today-sized task,
  //    and the words of starting over.
  let actionable = 0;
  for (const w of actionWords) if (lower.includes(w)) actionable += 1;
  if (lower.includes("today")) actionable += 3;
  if (lower.includes("fresh start") || lower.includes("begin again") || lower.includes("starting over")) actionable += 3;
  if (lower.includes("one email") || lower.includes("one call")) actionable += 2;

  // 2. Warmth: gentle phrasing, no scolding, permission to be imperfect.
  let warmth = 0;
  if (lower.includes("even badly")) warmth += 4;
  if (lower.includes("small")) warmth += 2;
  if (lower.includes("kind")) warmth += 2;
  if (lower.includes("trusted")) warmth += 2;
  if (lower.includes("let")) warmth += 1;
  if (!/(must|never|should|fail)/.test(lower)) warmth += 1;

  // 3. Specific insight: a true, concrete claim about beginning again.
  let insight = 0;
  if (lower.includes("built from finished things")) insight += 5;
  if (lower.includes("momentum")) insight += 3;
  if (lower.includes("promise kept")) insight += 3;
  if (lower.includes("decision kept")) insight += 2;
  if (lower.includes("first brick")) insight += 2;
  if (lower.includes("prove you can")) insight += 2;

  // 4. Freshness: penalise worn phrases hard.
  let freshness = 5;
  for (const w of worn) if (lower.includes(w)) freshness -= 5;

  // 5. Craft: one sentence, 1-120 chars, rhythmic, easy to repeat.
  let craft = 0;
  const len = line.length;
  if (len >= 1 && len <= 120) craft += 3;
  if ((line.match(/,/g) ?? []).length >= 1) craft += 1; // a breath in the middle
  if (line.includes("—") || line.includes(";")) craft += 1; // a turn, not a ramble
  if (line.endsWith(".")) craft += 1;
  if (len >= 80 && len <= 120) craft += 1; // full use of the line

  // Criteria in the judge's order: actionable first, then warmth,
  // insight, freshness, craft. Actionable carries the most weight
  // because a slogan with no advice loses to any line of advice;
  // warmth follows, since the line must land kindly.
  const total =
    actionable * 6 + warmth * 3 + insight * 3 + freshness * 2 + craft * 1;
  return { actionable, warmth, insight, freshness, craft, total };
}

let best = candidates[0];
let bestScore = score(best);
for (const line of candidates.slice(1)) {
  const s = score(line);
  if (s.total > bestScore.total) {
    best = line;
    bestScore = s;
  }
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", best, "utf8");
