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

export function workstationForGuide({ task, step, checkedOff, recentFiles, finished, decisionWaiting }) {
  return {
    department: departmentForTask(task),
    task,
    step,
    checkedOff,
    recentFiles,
    lastCheckedOff: recentFiles[0],
    decisionWaiting,
    finished,
    state: finished ? "closed" : step ? "bookmarked" : "ready",
    status: finished ? "Guide signed off" : step ? "Place held" : "Desk ready",
  };
}
