const homeBreak = ["send_tube_note", "leave_and_return", "coffee_break", "fly_paper_airplane", "knock_on_edge", "glance_from_edge"];
const workBreak = ["coffee_break", "fly_paper_airplane"];
const cutawayMotions = {
  "cutaway-home": {
    entrance: "check_watch", idleDelay: 6200,
    pool: [["check_surroundings", 6], ["coffee_break", 5], ["adjust_glasses", 4], ["straighten_reports", 3],
      ["idle_stretch", 3], ["deadpan", 2], ["brief_doze", 1]],
  },
  "cutaway-desk": {
    entrance: "straighten_reports", idleDelay: 7800,
    pool: [["jot_a_note", 5], ["compare_receipt", 5], ["straighten_reports", 4], ["coffee_break", 4],
      ["adjust_glasses", 3], ["idle_stretch", 2], ["follow_line", 2]],
  },
  "cutaway-dispatch": {
    entrance: "check_watch", idleDelay: 6500,
    pool: [["look_right", 6], ["check_surroundings", 4], ["check_watch", 4], ["jot_a_note", 4],
      ["read_clipboard", 3], ["fly_paper_airplane", 1]],
  },
  "cutaway-records": {
    entrance: "read_clipboard", idleDelay: 8500,
    pool: [["read_clipboard", 6], ["straighten_reports", 5], ["jot_a_note", 4], ["adjust_glasses", 3],
      ["sigh", 2], ["brief_doze", 1]],
  },
};
const rareCutawayMotions = new Set(["brief_doze", "fly_paper_airplane"]);
const rareIdleDelay = 18000;
const rareCooldown = 75000;
const workMotions = {
  walk: ["check_surroundings", "guide_to_step"],
  register: ["check_watch", "rest_on_counter"],
  paperwork: ["straighten_reports", "jot_a_note"],
  receipt: ["compare_receipt", "straighten_reports"],
  computer: ["follow_line", "guide_to_step"],
  lottery: ["read_clipboard", "jot_a_note", "compare_receipt"],
  inventory: ["jot_a_note", "guide_to_step"],
};
const reactions = {
  return: ["rise_over_edge", "climb_through_rip"],
  talk: ["lean_in"],
  detail: ["follow_detail"],
  tube: ["send_tube_note"],
  acknowledgement: ["small_nod"],
  milestone: ["celebrate_thumbs"],
  concern: ["face_concerned"],
  finish: ["wrap_shift"],
  help: ["offer_help", "emphasize_detail"],
  seriousHelp: ["emphasize_detail", "offer_help"],
};

export function getTillPreference(value) {
  return value === "quiet" || value === "off" ? value : "full";
}

export function createTillSession() {
  return { visited: new Set(), choices: new Map(), recent: [], nextAmbient: 0, nextRareCutaway: 0 };
}

export function selectCutawayMotion(anchor, session, idleSince, now, random) {
  const allowRare = now - idleSince >= rareIdleDelay && now >= session.nextRareCutaway;
  const choices = cutawayMotions[anchor].pool.filter(([id]) =>
    !session.recent.includes(id) && (allowRare || !rareCutawayMotions.has(id)));
  const total = choices.reduce((sum, [, weight]) => sum + weight, 0);
  let draw = random() * total;
  for (const [id, weight] of choices) {
    if (draw < weight) return id;
    draw -= weight;
  }
  return choices.at(-1)[0];
}

export function workContext(task) {
  if (task.decision || ["Cash / Safe", "Front End"].includes(task.category) || task.id === "finalize-eod") return "critical";
  if (task.id === "receipt-sort") return "receipt";
  return ({
    "Start Here": "walk",
    People: "register",
    "Set Up": "paperwork",
    Paperwork: "paperwork",
    Bookwork: "computer",
    Lottery: "lottery",
    "After Bookwork": "inventory",
  })[task.category] || "computer";
}

export function taskTillSpot(task, work, preference, mode) {
  if (preference !== "full" || mode !== "learn") return "right";
  if (task.check && (["receipt", "lottery", "inventory"].includes(work)
    || work === "paperwork" && task.category === "Paperwork")) return "check";
  return ["register", "computer"].includes(work) ? "left" : "right";
}

export function directTill({
  session, anchor, work, taskId, cue, preference, play, stop, now = () => performance.now(), random = Math.random,
}) {
  const full = preference === "full";
  const cutaway = cutawayMotions[anchor];
  const entrance = anchor === "task" ? workMotions[work]
    : anchor === "home" ? ["climb_through_rip"]
    : anchor === "onboarding" ? ["wave_hello"] : cutaway && [cutaway.entrance];
  const group = cue?.kind ?? (anchor === "task" ? work : anchor);
  const occurrence = cue?.key ?? (taskId ? `task-${taskId}` : anchor);
  const options = cue ? reactions[cue.kind] : full && entrance;
  const ambient = full && (anchor === "home" ? homeBreak : anchor === "task" && workMotions[work] && workBreak);
  const idleDelay = cutaway?.idleDelay ?? (anchor === "home" ? 5800 : 13900);
  let pending = Boolean(options && !session.visited.has(occurrence));
  let enabled = false;
  let active = null;
  let timer;
  let lastActivity = now();

  function begin(id, source) {
    active = { id, source, started: false };
    play(id, source);
  }

  function queue() {
    clearTimeout(timer);
    if (!enabled || active) return;
    if (pending) {
      timer = setTimeout(() => {
        if (!cue && now() - lastActivity < 140) {
          queue();
          return;
        }
        const index = session.choices.get(group) ?? 0;
        begin(options[index % options.length], cue ? "event" : "arrival");
      }, cue ? 95 : 215);
      return;
    }
    if (!ambient && !(full && cutaway)) return;
    const delay = Math.max(300, lastActivity + idleDelay - now(), session.nextAmbient - now());
    timer = setTimeout(() => {
      if (document.activeElement?.matches("input, textarea, select, [contenteditable=true]") || window.getSelection()?.type === "Range") {
        lastActivity = now();
        queue();
        return;
      }
      if (cutaway) {
        begin(selectCutawayMotion(anchor, session, lastActivity, now(), random), "ambient");
        return;
      }
      const recent = session.recent.slice(-(ambient.length - 1));
      const choices = ambient.filter(id => !recent.includes(id));
      const homeBreaksSeen = session.choices.get("home-break") ?? 0;
      const earlyHomeBreak = anchor === "home" && homeBreaksSeen < 2 ? homeBreak[homeBreaksSeen] : null;
      const id = choices.includes(earlyHomeBreak) ? earlyHomeBreak : choices[Math.floor(random() * choices.length)];
      begin(id, "ambient");
    }, delay);
  }

  return {
    setAvailable(available) {
      if (enabled === available) return;
      enabled = available;
      if (!enabled && active) {
        active = null;
        stop();
      }
      if (enabled) lastActivity = now();
      queue();
    },
    noteActivity() {
      lastActivity = now();
      if (active?.source === "ambient") {
        active = null;
        stop();
      }
      if (!active && !pending) queue();
    },
    started() {
      if (!active || active.started) return;
      active.started = true;
      session.recent = [...session.recent.filter(id => id !== active.id), active.id].slice(-3);
      if (active.source === "ambient") {
        const startedAt = now();
        if (cutaway) {
          session.nextAmbient = startedAt + 10500 + random() * 4500;
          if (rareCutawayMotions.has(active.id)) session.nextRareCutaway = startedAt + rareCooldown;
        } else {
          if (anchor === "home") session.choices.set("home-break", (session.choices.get("home-break") ?? 0) + 1);
          session.nextAmbient = startedAt + 16500 + random() * 9500;
        }
      } else {
        pending = false;
        session.visited.add(occurrence);
        session.choices.set(group, (session.choices.get(group) ?? 0) + 1);
      }
    },
    finish() {
      active = null;
      queue();
    },
    dispose() {
      enabled = false;
      active = null;
      clearTimeout(timer);
      stop();
    },
  };
}
