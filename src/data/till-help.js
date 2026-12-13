import { contacts, guideTasks } from "./guide";

export const problems = [
  {
    taskId: "yesterday-sources", stepIndex: 1, title: "The Safe Report is missing", action: "Open Safe Report steps",
    aliases: ["missing safe report", "can't find safe report", "safe report lost"],
    question: "Have you checked the usual spots and asked the opening employee?",
    options: [{ label: "Show me where to look", stepIndex: 1 }, { label: "It still can’t be found", stepIndex: 3 }],
  },
  {
    taskId: "drawer-mismatch", stepIndex: 0, title: "The Safe Report and End of Day don’t match", action: "Open mismatch steps",
    aliases: ["safe report mismatch", "safe report doesn't match", "end of day mismatch", "deposit off", "paid in off", "paid out off", "drawers full till", "drawer still pending"],
    question: "Which part stopped matching?",
    options: [
      { label: "Paid In or Paid Out", stepIndex: 1 },
      { label: "The deposit", taskId: "safe-deposit", stepIndex: 6 },
      { label: "Still can’t explain it", stepIndex: 7 },
    ],
  },
  {
    taskId: "lottery-variance", stepIndex: 2, decision: "no", title: "The lottery numbers are off", action: "Open lottery variance",
    aliases: ["lottery is off", "lottery mismatch", "lotto variance", "tickets over or under", "scratch audit nonzero"],
    question: "Which part of the audit are you checking?",
    options: [
      { label: "Beginning or ending numbers", taskId: "lottery-audit-start", stepIndex: 2 },
      { label: "Page 2 book counts", taskId: "lottery-books", stepIndex: 0 },
      { label: "The variance is still there", stepIndex: 2, decision: "no", branchStep: 4 },
    ],
  },
  {
    taskId: "register-two", stepIndex: 1, decision: "no", title: "Register 2 already has money", action: "Open Register 2 steps",
    aliases: ["register two already funded", "register 2 already funded", "register 2 has enough money", "till already funded"],
    question: "Does Register 2 already have enough money?",
    options: [{ label: "Yes, it has enough", stepIndex: 1, decision: "no" }, { label: "It needs funding", stepIndex: 2, decision: "yes" }],
  },
  {
    taskId: "health-dept", stepIndex: 2, title: "The office sign-in fields are missing", action: "Open sign-in step",
    aliases: ["username password missing", "login box gone", "cannot sign into 2593", "2593 login fields missing"],
  },
  {
    taskId: "health-dept", stepIndex: 5, title: "I’m unsure which Health Inspection result to pick", action: "Open Health Inspection steps",
    aliases: ["health dept no visit", "health inspector came", "health inspection result dropdown", "health inspection na"],
    question: "Was there a Health Department visit?",
    options: [{ label: "There was no visit", stepIndex: 5, decision: "no" }, { label: "There was a visit", stepIndex: 5, decision: "yes" }],
  },
  {
    taskId: "gas-inspection", stepIndex: 2, title: "I’m unsure which gas inspection result to pick", action: "Open gas inspection steps",
    aliases: ["gas inspection no visit", "gas dispenser inspection dropdown", "state inspection at the pumps"],
    question: "Was there a state inspection of the gas dispensers?",
    options: [{ label: "There was no inspection", stepIndex: 2, decision: "no" }, { label: "There was an inspection", stepIndex: 2, decision: "yes" }],
  },
  {
    taskId: "price-server", stepIndex: 5, title: "I can’t see a pending price change", action: "Check the price-change rows",
    aliases: ["price server nothing pending", "price batch missing", "no price changes", "price row stuck"],
    question: "Are there any pending rows in Price Server Editor?",
    options: [{ label: "No pending rows", stepIndex: 5 }, { label: "A row is still pending", stepIndex: 6 }],
  },
  {
    taskId: "eod-status", stepIndex: 7, title: "Yesterday isn’t Pending or an earlier day is open", action: "Read the stop condition",
    aliases: ["yesterday not pending", "older day open", "wrong business day", "eod date already closed", "prior day still pending"],
  },
  {
    taskId: "lottery-received-returns", stepIndex: 0, title: "I can’t find paperwork for a lottery book", action: "Check Received / Returns",
    aliases: ["lottery invoice missing", "no return slip", "missing lottery paperwork for received books", "received returns no paperwork"],
  },
  {
    taskId: "tender-totals", stepIndex: 5, title: "The tender totals don’t agree", action: "Open tender comparison",
    aliases: ["tender totals off", "tender mismatch", "lotto sales don't match tender", "lottery paid by coupon"],
    question: "What are you looking at?",
    options: [{ label: "Coupon tender", stepIndex: 3 }, { label: "A separate paid-out line", stepIndex: 4 }, { label: "An unexplained mismatch", stepIndex: 5 }],
  },
  {
    taskId: "finalize-eod", stepIndex: 5, title: "End of Day still shows a warning", action: "Check the warning list",
    aliases: ["eod warning", "can't close end of day", "cashier pending finalize", "still pending cashier"],
    question: "Is it a cashier row or a warning in the list?",
    options: [{ label: "A cashier row still shows Pending", stepIndex: 4 }, { label: "A warning is on the list", stepIndex: 5 }],
  },
];

export function stepText(step) {
  return typeof step === "string" ? step : step?.title;
}

export function getAdvice(task, stepIndex, answer, branchStep = 0) {
  const step = task.steps[stepIndex];
  const decision = answer && task.decision;
  if (decision) return decision[`${answer}Steps`]?.[branchStep] || decision[`${answer}Text`];
  return (typeof step === "string" ? step : step?.detail) || task.short;
}

export function getDiagnosticAdvice(problem, option) {
  const task = guideTasks.find(item => item.id === (option?.taskId ?? problem.taskId));
  const stepIndex = option?.stepIndex ?? problem.stepIndex;
  const answer = option ? option.decision : problem.decision;
  const guidance = getAdvice(task, stepIndex, answer, option?.branchStep);
  const warning = answer && task.decision.exceptionOn === answer ? task.decision[`${answer}Title`] : undefined;
  return { task, stepIndex, guidance, warning };
}

const ignore = new Set("a an and any am are as at be but can could did do does doing for got have help how i im in is it me my of on please so that the there this to was were what when where which with would you see says saying look really".split(" "));
const aliases = [
  [/\b(?:e\s*o\s*d)\b/g, "end of day"],
  [/\bhealth\s+dept\b/g, "health inspection"],
  [/\b(?:reg(?:ister)?)[ -]?(?:two|2)\b/g, "register 2"],
  [/\b(?:pos|register)\s+sign[ -]?on\b/g, "register sign in"],
  [/\b(?:n\s*\/\s*a|n\.a|na)\b/g, "not applicable"],
  [/\b(?:pay[ -]?in|paid[ -]?in)s?\b/g, "paid in"],
  [/\b(?:pay[ -]?out|paid[ -]?out)s?\b/g, "paid out"],
  [/\b(?:store\s*point|storepont)\b/g, "storepoint"],
  [/\b(?:scratcher?s?|scratch[ -]+offs?)\b/g, "scratcher"],
  [/\b(?:login|log[ -]+in|sign[ -]?in)\b/g, "sign in"],
  [/\b(?:re-?print(?:ing)?|print another)\b/g, "reprint"],
  [/\b(?:cant find|couldnt find|cannot find|not found|lost|disappeared|gone)\b/g, "missing"],
  [/\byesterdays\b/g, "yesterday"],
  [/\b(?:two|both) terminals?\b/g, "both terminals"],
  [/\bapb\b/g, "auto post batch"],
  [/\b(?:doesnt match|dont match|does not match|do not match|wont balance|doesnt balance|out of balance)\b/g, "mismatch"],
];

function terms(value) {
  const lowered = value.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/['’]/g, "");
  const normalized = aliases.reduce((text, [from, to]) => text.replace(from, to), lowered);
  return normalized.match(/[a-z0-9]+/g)?.filter(word => !ignore.has(word)) ?? [];
}

function entry(task, title, { stepIndex, kind, excerpt, aliases = [], context = [], problem } = {}) {
  const keys = terms([title, ...aliases].join(" "));
  const indexed = new Set([...keys, ...terms([excerpt, ...context].filter(Boolean).join(" "))]);
  return { taskId: task.id, title, subtitle: kind === "Task" ? undefined : task.title,
    stepIndex, kind, excerpt, keys: new Set(keys), titlePhrase: terms(title).join(" "),
    aliasPhrases: aliases.map(terms), indexed, problem };
}

const knowledge = guideTasks.flatMap(task => {
  const opening = task.steps.findIndex(step => step.decisionAction === "open");
  const contactNames = task.contacts.map(id => contacts[id]?.name).filter(Boolean);
  return [
    entry(task, task.title, { kind: "Task", excerpt: task.short, context: [task.category, task.purpose] }),
    entry(task, "Where to find it", { stepIndex: 0, kind: "Location", excerpt: task.location, context: [task.title] }),
    entry(task, "Before you move on", { kind: "Required check", excerpt: task.check, context: [task.title] }),
    ...(task.tip ? [entry(task, "Till’s field note", { kind: "Field note", excerpt: task.tip, context: [task.title] })] : []),
    ...task.steps.flatMap((step, stepIndex) => [
      entry(task, stepText(step), {
        stepIndex, kind: step.notice || /^(stop|escalate|investigate)/i.test(stepText(step)) ? "Warning or escalation" : "Step",
        excerpt: typeof step === "string" ? step : step.detail,
        context: [task.title, step.notice?.label, ...(/^escalate/i.test(stepText(step)) ? contactNames : [])],
      }),
      ...(step.more ? [entry(task, step.title, {
        stepIndex, kind: step.requiredContext ? "Required context" : "Field note", excerpt: step.more, context: [task.title],
      })] : []),
    ]),
    ...(task.decision ? ["no", "yes"].flatMap(answer => {
      const decision = task.decision;
      const title = decision[`${answer}Title`];
      const kind = decision.exceptionOn === answer ? "Warning or escalation" : "Decision guidance";
      return [decision[`${answer}Text`], ...decision[`${answer}Steps`]].map(excerpt => entry(task, title, {
        stepIndex: opening >= 0 ? opening : task.steps.length - 1, kind, excerpt,
        context: [decision.question, task.title],
      }));
    }) : []),
    ...problems.filter(problem => problem.taskId === task.id).map(problem => entry(task, problem.title, {
      kind: "Troubleshooting", stepIndex: problem.stepIndex, excerpt: getAdvice(task, problem.stepIndex, problem.decision),
      aliases: problem.aliases, problem,
    })),
  ];
});

const vocabulary = [...new Set(knowledge.flatMap(item => [...item.indexed]))];
const lexicon = new Set(vocabulary);

function oneEdit(a, b) {
  if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  const index = [...a].findIndex((char, position) => char !== b[position]);
  if (index < 0) return true;
  const left = a.slice(index);
  const right = b.slice(index);
  if (a.length < b.length) return left === right.slice(1);
  if (a.length > b.length) return left.slice(1) === right;
  return left.slice(1) === right.slice(1)
    || left[0] === right[1] && left[1] === right[0] && left.slice(2) === right.slice(2);
}

export function findHelp(query, { intent = "lookup", taskId } = {}) {
  const words = [...new Set(terms(query.slice(0, 160)))].slice(0, 12);
  if (!words.length) return [];
  const variants = words.map(word => {
    const allowCorrection = word.length >= 4 && !lexicon.has(word);
    const related = vocabulary.filter(token => (allowCorrection && oneEdit(word, token))
      || (word.length >= 5 && token.startsWith(word) && token.length - word.length <= 3));
    return { word, related };
  });
  const phrase = words.join(" ");
  const ranked = [];
  for (const result of knowledge) {
    let hits = 0;
    let exact = 0;
    let score = 0;
    for (const { word, related } of variants) {
      if (result.indexed.has(word)) {
        hits += 1;
        exact += 1;
        score += result.keys.has(word) ? 3 : 2;
      } else if (related.some(token => result.indexed.has(token))) {
        hits += 1;
        score += 1.1;
      }
    }
    if (hits < Math.ceil(words.length * .75) || (!exact && words.length === 1 && words[0].length < 6)) continue;
    const matchesAlias = result.aliasPhrases.some(alias => alias.length === variants.length
      && variants.every(({ word, related }, index) => alias[index] === word || related.includes(alias[index])));
    const direct = result.titlePhrase === phrase ? 21 : result.titlePhrase.includes(phrase) ? 9 : matchesAlias ? 7 : 0;
    const domain = result.problem ? (intent === "trouble" ? 4 : -1) : 0;
    const contextual = result.taskId === taskId && words.length > 1 ? .5 : 0;
    ranked.push({ result, score: score + direct + domain + contextual - (words.length - hits) * 2 });
  }

  ranked.sort((a, b) => b.score - a.score);
  const minimum = (ranked[0]?.score ?? 0) * .56;
  const seen = new Set();
  return ranked.filter(({ result, score }) => {
    if (score < minimum || seen.has(result.taskId)) return false;
    seen.add(result.taskId);
    return true;
  }).slice(0, 6).map(({ result }) => result);
}
