const departments = {
  operations: {
    id: "operations", title: "Floor operations", short: "Operations",
    drawerNote: "There’s a perfectly good pen in here somewhere. The search has entered its second fiscal year.",
  },
  records: {
    id: "records", title: "Accounting and records", short: "Records",
    drawerNote: "Corporate calls it streamlining. The binder still weighs four pounds.",
  },
  stockroom: {
    id: "stockroom", title: "Inventory and logistics", short: "Stockroom",
    drawerNote: "The handheld has a setting for volume. Apparently it’s called ‘everyone in the store.’",
  },
};

const byCategory = {
  "Set Up": "records",
  "2593 Task List": "records",
  Paperwork: "records",
  Bookwork: "records",
  Lottery: "records",
  "Cash / Safe": "records",
  "After Bookwork": "stockroom",
};

export function departmentForTask(task) {
  return departments[byCategory[task?.category]] ?? departments.operations;
}

export function workstationForGuide({ task, step, stepIndex, checkedOff, recentFiles, skippedTasks,
  unresolvedTasks, decisions, finished, decisionWaiting, filing }) {
  return {
    department: departmentForTask(task),
    task,
    step,
    stepIndex,
    filing,
    checkedOff,
    skippedTasks,
    unresolvedTasks,
    decisions,
    needsAttention: unresolvedTasks.some(item => item.id === task.id),
    recentFiles,
    lastCheckedOff: recentFiles[0],
    decisionWaiting,
    finished,
    state: finished ? "closed" : step ? "bookmarked" : "ready",
    status: finished ? "Guide complete" : step ? "Place held" : "Desk ready",
  };
}

const deskLines = {
  start: [
    "The first file is ready. We’ll take the morning one step at a time.",
    "Morning. Start with the first file. The rest of the stack can wait its turn.",
  ],
  held: [
    "I left the file open at your step.",
    "Your place is marked. Pick it up from the same line.",
  ],
  idle: [
    "The next file is on the desk. I even found the good pen.",
    "The next file is ready. The tray is developing ambitions.",
  ],
  filed: [
    "That check-off is in the guide file. Take the next one when you’re ready.",
    "Filed here. One less piece of paperwork to keep in your head.",
  ],
  finished: [
    "Your opening guide is complete. I’ve put the file away.",
    "The guide is checked off. I’m closing the drawer before it finds something else for us.",
  ],
};

export function workstationReply(desk, variation = 0) {
  if (desk.decisionWaiting) return "There’s a decision at your saved step. Start with what you can verify.";
  if (desk.needsAttention) return "The guide still has an unresolved check. Your place is here when you’re ready.";
  const moment = desk.finished ? "finished" : desk.step ? "held"
    : desk.filing ? "filed" : desk.checkedOff ? "idle" : "start";
  const lines = deskLines[moment];
  return lines[variation % lines.length];
}
