import { guideTasks } from "./guide";

const taskIds = new Set(guideTasks.map(task => task.id));
const validIds = (ids) => Array.isArray(ids) ? [...new Set(ids.filter(id => taskIds.has(id)))] : [];
const skipTargets = (task, answer) => task.decision?.[`${answer}Skip`] ?? [];

export function normalizeProgress(value) {
  const saved = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const completed = validIds(saved.completed);
  const answers = Object.fromEntries(Object.entries(saved.answers || {}).filter(
    ([id, answer]) => taskIds.has(id) && (answer === "yes" || answer === "no")
  ));
  const unresolved = new Set(validIds(saved.unresolved));
  const skipped = new Set(validIds(saved.skipped));

  for (const task of guideTasks) {
    const answer = answers[task.id];
    if (answer && answer === task.decision?.exceptionOn) unresolved.add(task.id);
    // Old versions filed conditional skips in the same list as work checked off.
    if (!Array.isArray(saved.skipped) && completed.includes(task.id)) {
      for (const id of skipTargets(task, answer)) {
        if (completed.includes(id)) skipped.add(id);
      }
    }
  }

  const currentIndex = Number.isInteger(saved.currentIndex) && guideTasks[saved.currentIndex]
    ? saved.currentIndex : undefined;
  const stepIndex = saved.stepIndex;
  return {
    ...saved,
    completed: completed.filter(id => !skipped.has(id) && !unresolved.has(id)),
    answers,
    mode: saved.mode === "quick" ? "quick" : "learn",
    currentIndex,
    stepIndex: Number.isInteger(stepIndex) && stepIndex >= 0
      && stepIndex < (guideTasks[currentIndex]?.steps.length ?? 0) ? stepIndex : undefined,
    skipped: skipped.size || Array.isArray(saved.skipped) ? [...skipped].filter(id => !unresolved.has(id)) : undefined,
    unresolved: unresolved.size || Array.isArray(saved.unresolved) ? [...unresolved] : undefined,
  };
}

export function recordAnswer(progress, task, answer) {
  if (progress.answers[task.id] === answer) return progress;
  const relatedSkips = new Set([...skipTargets(task, "yes"), ...skipTargets(task, "no")]);
  return {
    ...progress,
    completed: progress.completed.filter(id => id !== task.id),
    skipped: progress.skipped?.filter(id => !relatedSkips.has(id)),
    unresolved: progress.unresolved?.filter(id => id !== task.id),
    answers: { ...progress.answers, [task.id]: answer },
  };
}

export function checkOffTask(progress, task) {
  const completed = [...new Set([...progress.completed, task.id])];
  const unresolved = progress.unresolved?.filter(id => id !== task.id);
  const newSkips = skipTargets(task, progress.answers[task.id])
    .filter(id => !completed.includes(id) && !unresolved?.includes(id));
  return {
    ...progress,
    completed,
    unresolved,
    // An explicit list distinguishes new check-offs from legacy records that folded in skips.
    skipped: [...new Set([...(progress.skipped ?? []), ...newSkips])],
  };
}
