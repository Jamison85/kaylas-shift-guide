import { expect, test } from "@playwright/test";
import { guideTasks } from "../src/data/guide.js";
import { findHelp, getDiagnosticAdvice, problems } from "../src/data/till-help.js";
import { tubeNotes, legacyTubeNotes, TUBE_NOTE_VERSION, resolveTubeNote } from "../src/till/tube-notes.js";

const day = "before-rush-2026-11-22";
const historyKey = "before-rush-dispatch-2026-11-22";
const taskIndex = id => guideTasks.findIndex(task => task.id === id);

async function open(page, taskId = "store-walk", overrides = {}, preference = "quiet") {
  const index = taskIndex(taskId);
  await page.clock.install({ time: new Date("2026-11-22T09:00:00Z") });
  await page.addInitScript(({ day, progress, preference }) => {
    if (!localStorage.getItem("before-rush-profile")) {
      localStorage.setItem("before-rush-profile", JSON.stringify({ name: "Allison", tillPreference: preference }));
      localStorage.setItem(day, JSON.stringify(progress));
    }
  }, { day, preference, progress: {
    currentIndex: index, completed: guideTasks.slice(0, index).map(task => task.id), mode: "quick", answers: {}, ...overrides,
  } });
  await page.goto("./");
}

const raw = page => page.evaluate(key => localStorage.getItem(key), day);
const ask = page => page.getByRole("button", { name: "Ask Till", exact: true });
const desk = page => page.getByRole("dialog", { name: "Till’s desk" });
const visit = page => page.getByRole("button", { name: "Visit Till", exact: true });

test("Till ranks everyday phrasing, abbreviations, typos and approved source content", () => {
  const queries = [
    ["can't find safe reprt", "yesterday-sources", 1],
    ["how do I reprint the Safe Report", "yesterday-sources", 3],
    ["yesterdays EOD says clsoed", "eod-status", 7],
    ["my login fields disappeared", "health-dept", 2],
    ["where do i see coupon tendr", "tender-totals", 3],
    ["where is the locked black box", "lottery-books", 0],
    ["paid outs parenthesis negative", "safe-deposit", 4],
    ["when do i call jamo for lottery", "lottery-variance", 2],
    ["safe report doesnt match EOD", "drawer-mismatch", 0],
    ["cannot close eod warning", "finalize-eod", 5],
  ];
  for (const [query, taskId, stepIndex] of queries) {
    const matches = findHelp(query);
    expect(matches[0], query).toMatchObject({ taskId, stepIndex });
    expect(new Set(matches.map(match => match.taskId)).size).toBe(matches.length);
  }
  expect(findHelp("purple unicorn")).toEqual([]);
  expect(findHelp("please help me")).toEqual([]);
  for (const problem of problems) {
    for (const option of [null, ...(problem.options || [])]) {
      const result = getDiagnosticAdvice(problem, option);
      const step = result.task.steps[result.stepIndex];
      const answer = option ? option.decision : problem.decision;
      const allowed = answer ? [result.task.decision[`${answer}Text`], ...result.task.decision[`${answer}Steps`]]
        : [typeof step === "string" ? step : step.detail];
      expect(allowed).toContain(result.guidance);
    }
  }
});

test("mobile troubleshooting uses approved escalation and returns to the exact step", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 610 });
  await open(page, "safe-deposit", { stepIndex: 3 });
  const saved = await raw(page);
  await page.locator(".start").click();
  await ask(page).click();
  const help = page.getByRole("dialog", { name: "Ask Till" });
  await help.getByRole("button", { name: "I’m stuck" }).click();
  await help.getByRole("searchbox", { name: "What are you seeing?" }).fill("safe report doesnt match EOD");
  await help.getByRole("button", { name: /Check what you’re seeing · The Safe Report/ }).click();
  await help.getByRole("button", { name: "Still can’t explain it" }).click();
  await expect(help).toContainText("Notify Jamo first. Richard is for district-level escalation when it is actually needed.");
  expect(await raw(page)).toBe(saved);
  await help.getByRole("button", { name: "Read this step" }).click();
  await expect(page.getByRole("button", { name: /Escalate if you still cannot explain it/ })).toBeFocused();
  await expect(page.locator(".task-state--reviewed")).toHaveText("Reviewed");
  await page.getByRole("button", { name: "Back to my place" }).click();
  await expect(page.getByRole("button", { name: /Compare your Paid Ins/ })).toBeFocused();
  expect(await raw(page)).toBe(saved);
});

test("lookup offers a source or usable contact fallback with Till switched off", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 610 });
  await open(page, "yesterday-sources", { stepIndex: 2 }, "off");
  const saved = await raw(page);
  await expect(ask(page)).toBeInViewport({ ratio: 1 });
  await expect(visit(page)).toHaveCount(0);
  await ask(page).click();
  const help = page.getByRole("dialog", { name: "Ask Till" });
  await expect(help.locator("img")).toHaveCount(0);
  await help.getByRole("button", { name: "Find a task" }).click();
  const query = help.getByRole("searchbox", { name: "Search the opening guide" });
  await query.fill("purple unicorn");
  await expect(help.getByRole("status")).toContainText("No matches");
  await expect(help.getByRole("button", { name: "Read the current instruction" })).toBeEnabled();
  await help.getByRole("button", { name: "Find who to call" }).click();
  await expect(help).toContainText("Call Jamo first");
  await help.getByRole("button", { name: "Find a task" }).click();
  await query.fill("how do i reprint the safe reprt");
  await help.getByRole("button", { name: "Reprint it only if it is actually missing" }).click();
  await expect(page.getByRole("button", { name: /Reprint it only if it is actually missing/ })).toBeFocused();
  expect(await raw(page)).toBe(saved);
});

test("delivered tube notes survive closing the readout, reference travel and reload", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await open(page);
  const saved = await raw(page);
  const tube = page.getByRole("button", { name: "Tube note", exact: true });
  for (const note of tubeNotes.slice(0, 2)) {
    await tube.click();
    await expect(page.locator("#home-till-reply")).toContainText(note);
    await page.getByRole("button", { name: "Close tube note" }).click();
  }
  await page.locator(".start").click();
  await page.locator(".mini__brand").click();
  await page.reload();
  await visit(page).click();
  await desk(page).getByRole("button", { name: "Dispatch", exact: true }).click();
  await expect(desk(page).getByRole("heading", { name: "Dispatch", exact: true })).toBeVisible();
  const messages = desk(page).getByRole("region", { name: "Recent tube notes" });
  await expect(messages.locator("li p")).toHaveText([tubeNotes[1], tubeNotes[0]]);
  await expect(desk(page).locator(".inside-phone")).not.toHaveAttribute("data-animate");
  expect(await raw(page)).toBe(saved);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).map(note => note.noteIndex), historyKey))
    .toEqual([1, 0]);
  await page.clock.fastForward("15:00:01");
  await visit(page).click();
  await desk(page).getByRole("button", { name: "Dispatch", exact: true }).click();
  await expect(desk(page).getByRole("region", { name: "Recent tube notes" })).toContainText("Tube line idle");
});

test("Records separates check-offs, skipped decisions and unresolved guide work", async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 892 });
  await open(page, "tender-totals", {
    stepIndex: 2,
    answers: { "safe-deposit": "yes", "lottery-variance": "no" },
    unresolved: ["lottery-variance"],
    skipped: ["drawer-mismatch"],
  });
  const saved = await raw(page);
  await visit(page).click();
  await expect(desk(page).getByRole("heading", { name: "Workstation", exact: true })).toBeVisible();
  await expect(desk(page).getByRole("region", { name: "Guide file" })).toContainText("Step 3 of 6");
  await desk(page).getByRole("button", { name: "Records", exact: true }).click();
  await expect(desk(page).getByRole("heading", { name: "Records", exact: true })).toBeVisible();
  await expect(desk(page).getByRole("list", { name: "Skipped guide tasks" })).toContainText("Fix a Safe / EOD Mismatch");
  await expect(desk(page).getByRole("list", { name: "Recent guide check-offs" })).not.toContainText("Review the Lottery Variance");
  await desk(page).getByRole("list", { name: "Unresolved guide checks" })
    .getByRole("button", { name: "Review the Lottery Variance" }).click();
  await expect(page.locator(".task-state--reviewed")).toHaveText("Reviewed");
  await expect(page.getByText("Unresolved", { exact: true })).toBeVisible();
  expect(await raw(page)).toBe(saved);
  await page.getByRole("button", { name: "Back to my place" }).click();
  await expect(page.getByRole("button", { name: /Compare lotto sales/ })).toBeFocused();
});

test("Dispatch can transfer focus to contextual help or resume a waiting decision without answering it", async ({ page }) => {
  await open(page, "health-dept", { stepIndex: 5 }, "full");
  const saved = await raw(page);
  await visit(page).click();
  await desk(page).getByRole("button", { name: "Dispatch", exact: true }).click();
  await expect(desk(page).getByRole("region", { name: "Dispatch terminal" })).toContainText("Decision waiting in Health Inspection Task.");
  await desk(page).getByRole("button", { name: "Ask Till about this guide" }).click();
  const help = page.getByRole("dialog", { name: "Ask Till" });
  await expect(help.getByRole("heading", { name: "Help with Health Inspection Task" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(visit(page)).toBeFocused();
  await visit(page).click();
  await desk(page).getByRole("button", { name: "Dispatch", exact: true }).click();
  await desk(page).getByRole("button", { name: "Resume decision step" }).click();
  await expect(page.getByRole("button", { name: /Open Health Inspection/ })).toBeFocused();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await raw(page)).toBe(saved);
});


test("expanded fictional mailbag preserves older delivered notes", async ({ page }) => {
  expect(tubeNotes).toHaveLength(100);
  expect(new Set(tubeNotes).size).toBe(100);
  expect(legacyTubeNotes).toHaveLength(40);
  expect(resolveTubeNote({ noteIndex: 0 })).toBe(legacyTubeNotes[0]);
  expect(resolveTubeNote({ noteIndex: 0, noteVersion: TUBE_NOTE_VERSION })).toBe(tubeNotes[0]);
  expect(resolveTubeNote({ noteIndex: 100, noteVersion: TUBE_NOTE_VERSION })).toBeUndefined();
  await page.addInitScript(({ key, now }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify([{ noteIndex: 0, receivedAt: now }]));
  }, { key: historyKey, now: Date.parse("2026-11-22T08:00:00Z") });
  await open(page);
  await page.getByRole("button", { name: "Tube note", exact: true }).click();
  await expect(page.locator("#home-till-reply")).toContainText(tubeNotes[0]);
  await page.getByRole("button", { name: "Close tube note" }).click();
  await page.reload();
  await visit(page).click();
  await desk(page).getByRole("button", { name: "Dispatch", exact: true }).click();
  await expect(desk(page).getByRole("region", { name: "Recent tube notes" }).locator("li p")).toHaveText([tubeNotes[0], legacyTubeNotes[0]]);
});
