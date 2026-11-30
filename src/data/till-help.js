import { guideTasks } from "./guide";

export const problems = [
  {
    taskId: "yesterday-sources",
    title: "The Safe Report is missing",
    action: "Open Safe Report steps",
    aliases: ["missing safe report", "can't find safe report", "reprint safe report", "safe report lost"],
    stepIndex: 1,
  },
  {
    taskId: "drawer-mismatch",
    title: "The Safe Report and End of Day don’t match",
    action: "Open mismatch steps",
    aliases: ["safe report mismatch", "safe report doesn't match", "end of day mismatch", "deposit off", "paid in off", "paid out off", "drawers full till"],
    stepIndex: 0,
  },
  {
    taskId: "lottery-variance",
    title: "The lottery numbers are off",
    action: "Open lottery variance",
    aliases: ["lottery is off", "lottery mismatch", "lotto variance", "tickets over or under"],
    stepIndex: 2,
    decision: "no",
  },
  {
    taskId: "register-two",
    title: "Register 2 already has money",
    action: "Open Register 2 steps",
    aliases: ["register two already funded", "register 2 already funded", "register 2 has enough money"],
    stepIndex: 1,
    decision: "no",
  },
];

export function stepText(step) {
  return typeof step === "string" ? step : step?.title;
}

export function getAdvice(task, stepIndex, answer) {
  const step = task.steps[stepIndex];
  const decision = answer && task.decision;
  if (decision) return decision[`${answer}Steps`]?.[0] || decision[`${answer}Text`];
  return (typeof step === "string" ? step : step?.detail) || task.short;
}

const ignore = new Set(["a", "an", "can", "do", "does", "for", "how", "i", "in", "is", "it", "my", "of", "the", "to"]);
const terms = (value) => value.toLowerCase().replace(/['’]/g, "").match(/[a-z0-9]+/g)?.filter(word => !ignore.has(word)) ?? [];
const searchable = [
  ...problems.map(problem => ({
    ...problem,
    fields: [problem.title, ...problem.aliases],
  })),
  ...guideTasks.flatMap(task => [
    { taskId: task.id, title: task.title, fields: [task.title, task.short, task.category] },
    ...task.steps.map((step, stepIndex) => ({
      taskId: task.id, title: stepText(step), subtitle: task.title, stepIndex, fields: [stepText(step)],
    })),
  ]),
].map(({ fields, ...result }) => ({ ...result, terms: fields.map(terms) }));

export function findHelp(query) {
  const words = terms(query);
  if (!words.length) return [];
  return searchable.map(result => {
    const score = Math.max(...result.terms.map(field => {
      if (!words.every(word => field.some(token => token === word || (word.length >= 3 && token.startsWith(word))))) return 0;
      if (field.join(" ") === words.join(" ")) return 100;
      return Math.max(1, 25 - (field.length - words.length));
    }));
    return { result, score };
  }).filter(match => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(match => match.result);
}
