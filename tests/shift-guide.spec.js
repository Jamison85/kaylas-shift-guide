import { expect, test } from "@playwright/test";
import { guideTasks } from "../src/data/guide.js";

const profile = { name: "Kayla" };
const dayKey = "before-rush-2026-11-22";
const nextDayKey = "before-rush-2026-11-23";
const sample = { currentIndex: 1, completed: ["store-walk"], mode: "quick", answers: {} };

async function start(page, records = {}) {
  await page.clock.install({ time: new Date("2026-11-22T09:00:00Z") });
  await page.goto("./");
  await page.evaluate((entries) => {
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value);
  }, { "before-rush-profile": JSON.stringify(profile), ...records });
  await page.reload();
}

test("rollover loads the next local day without writing either shift on mount", async ({ page }) => {
  const tomorrow = { ...sample, completed: [], currentIndex: 0 };
  await start(page, { [dayKey]: JSON.stringify(sample), [nextDayKey]: JSON.stringify(tomorrow) });
  await expect(page.locator(".progress-status")).toContainText("1/21");
  await page.clock.fastForward("15:00:01");
  await expect(page.locator(".progress-status")).toContainText("0/21");
  await page.getByRole("button", { name: "Learn", exact: true }).click();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), dayKey)).toEqual(sample);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), nextDayKey)).toEqual({
    ...tomorrow, mode: "learn",
  });
});

for (const raw of ["{", "null", '{"completed":9}', '{"currentIndex":"wrong"}']) {
  test(`damaged saved progress still opens and preserves the original record: ${raw}`, async ({ page }) => {
    await start(page, { [dayKey]: raw });
    await expect(page.locator(".start")).toContainText("Store Walk");
    expect(await page.evaluate(key => localStorage.getItem(key), dayKey)).toBe(raw);
  });
}

test("legacy contacts and progress survive resume, a second tab, and a confirmed reset", async ({ page, context }) => {
  const numbers = { jamo: "+1 (555) 555-0100" };
  await start(page, {
    "kayla-guide-2026-11-22": JSON.stringify(sample),
    "kayla-guide-contact-numbers": JSON.stringify(numbers),
  });
  const other = await context.newPage();
  await other.clock.install({ time: new Date("2026-11-22T09:00:00Z") });
  await other.goto("./");
  await page.locator(".start").click();
  await page.locator("summary").first().click();
  await expect(page.locator(".contact-call")).toHaveAttribute("href", "tel:+15555550100");
  await page.getByRole("button", { name: "No", exact: true }).click();
  await page.locator(".done-next").click();
  await expect(other.locator(".progress-status")).toContainText("2/21");
  await other.getByRole("button", { name: "Learn", exact: true }).click();
  await expect(page.getByRole("button", { name: "Learn", exact: true })).toHaveAttribute("aria-pressed", "true");
  await other.getByRole("button", { name: "Quick", exact: true }).click();
  await other.locator(".profile-button").click();
  await other.getByRole("button", { name: "Reset today’s progress" }).click();
  await expect(other.getByRole("button", { name: "Keep my progress" })).toBeFocused();
  await other.getByRole("button", { name: "Reset today", exact: true }).click();
  await expect(other.locator(".progress-status")).toContainText("0/21");
  await expect(other.getByRole("button", { name: "Quick", exact: true })).toHaveAttribute("aria-pressed", "true");
  expect(await other.evaluate(() => JSON.parse(localStorage.getItem("kayla-guide-contact-numbers")))).toEqual(numbers);
  expect(await other.evaluate(() => JSON.parse(localStorage.getItem("before-rush-profile")))).toEqual(profile);
});

test("Ask Till keeps the exact bookwork step and saved decision after looking up a problem and reloading", async ({ page }) => {
  const currentIndex = guideTasks.findIndex(task => task.id === "safe-deposit");
  const completed = guideTasks.slice(0, currentIndex).map(task => task.id);
  await start(page, { [dayKey]: JSON.stringify({ currentIndex, completed, mode: "learn", answers: {} }) });
  await page.locator(".start").click();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await page.getByRole("button", { name: /Compare your Paid Ins/ }).click();
  await page.getByRole("button", { name: "Ask Till", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Ask Till" });
  await expect(dialog).toContainText("whether Paid In, Paid Out, or the deposit failed to match");
  await dialog.getByRole("button", { name: "Open mismatch steps" }).click();
  await expect(page.getByRole("heading", { name: "Fix a Safe / EOD Mismatch" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Name the mismatch first/ })).toBeFocused();
  await page.reload();
  await page.getByRole("button", { name: "Ask Till", exact: true }).click();
  await dialog.getByRole("button", { name: /Where was I.*Compare your Paid Ins/ }).click();
  const step = page.getByRole("button", { name: /Compare your Paid Ins/ });
  await expect(step).toBeFocused();
  await expect(step).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("button", { name: "No", exact: true })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).completed, dayKey)).toEqual(completed);
});

test("Ask Till recognizes a missing Safe Report and opens the right instruction in Quick mode", async ({ page }) => {
  await start(page, { [dayKey]: JSON.stringify(sample) });
  await page.setViewportSize({ width: 320, height: 540 });
  await page.getByRole("button", { name: "Ask Till", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Ask Till" });
  await dialog.getByRole("button", { name: "Find a task" }).click();
  const input = dialog.getByRole("searchbox", { name: "Search the opening guide" });
  await expect(input).toBeFocused();
  await input.fill("purple unicorn");
  await expect(dialog.getByRole("status")).toContainText("No matches");
  await input.fill("missing safe report");
  await dialog.getByRole("button", { name: "The Safe Report is missing" }).click();
  await expect(page.getByRole("heading", { name: "Collect Yesterday’s Bookwork Sources" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Look for yesterday’s Safe Report up front/ })).toBeFocused();
  await page.getByRole("button", { name: "← Back" }).click();
  await expect(page.locator(".start")).toContainText("Open and Fund Register 2");
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), dayKey)).toEqual(sample);
});

test("the guided step survives mode changes, an interruption, and resume from Home", async ({ page }) => {
  await start(page);
  await page.locator(".start").click();
  await page.getByRole("button", { name: "Next step", exact: true }).click();
  const step = page.getByRole("button", { name: /Separate urgent from cosmetic/ });
  await expect(step).toBeFocused();
  await expect(step).toHaveAttribute("aria-current", "step");
  await page.getByRole("button", { name: "Quick", exact: true }).click();
  await expect(step).toHaveAttribute("aria-current", "step");
  await expect(step).toHaveAttribute("aria-expanded", "true");
  await page.reload();
  await expect(page.locator(".start")).toContainText("Resume step 2 of 5");
  await expect(page.locator(".start")).toContainText("Separate urgent from cosmetic");
  await page.locator(".start").click();
  await expect(step).toBeFocused();
  await page.getByRole("button", { name: "Learn", exact: true }).click();
  await expect(step).toHaveAttribute("aria-expanded", "true");
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), dayKey)).toMatchObject({
    currentIndex: 0, stepIndex: 1, completed: [],
  });
});

test("reviewing a completed task keeps the bookmark in the active task", async ({ page }) => {
  await start(page, { [dayKey]: JSON.stringify({ ...sample, stepIndex: 1 }) });
  await page.locator(".start").click();
  await page.getByRole("button", { name: "← Back" }).click();
  await expect(page.getByRole("heading", { name: "Store Walk" })).toBeVisible();
  await page.getByRole("button", { name: "Back to my place" }).click();
  await expect(page.getByRole("button", { name: /Check the money already inside/ })).toBeFocused();
  await page.getByRole("button", { name: "← Back" }).click();
  await page.locator(".mini__brand").click();
  await expect(page.locator(".start")).toContainText("Resume step 2 of 3");
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), dayKey)).toMatchObject({
    currentIndex: 1, stepIndex: 1, completed: ["store-walk"],
  });
});

test("Till’s desk reflects the saved place and the next guide check-off", async ({ page }) => {
  const currentIndex = guideTasks.findIndex(task => task.id === "safe-deposit");
  const completed = guideTasks.slice(0, currentIndex).map(task => task.id);
  const saved = { currentIndex, completed, mode: "learn", answers: {}, stepIndex: 3 };
  await start(page, { [dayKey]: JSON.stringify(saved) });
  const desk = page.getByRole("button", { name: "Visit Till", exact: true });
  const dialog = page.getByRole("dialog", { name: "Till’s desk" });
  await desk.click();
  await expect(dialog).toContainText("Place held");
  await expect(dialog).toContainText("Accounting and records");
  await expect(dialog).toContainText("Compare your Paid Ins");
  await expect(dialog.getByRole("heading", { name: `${completed.length} checked off in the guide` })).toBeVisible();
  const drawer = dialog.getByText("Desk drawer", { exact: true });
  await page.keyboard.press("Shift+Tab");
  await expect(drawer).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog).toContainText("The binder still weighs four pounds.");
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Close Till’s desk" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(desk).toBeFocused();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), dayKey)).toMatchObject(saved);

  await page.reload();
  await desk.click();
  await expect(dialog).toContainText("Compare your Paid Ins");
  await dialog.getByRole("button", { name: "Resume this step" }).click();
  await expect(page.getByRole("button", { name: /Compare your Paid Ins/ })).toBeFocused();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await page.locator(".done-next").click();
  await expect(page.getByRole("heading", { name: "Fix a Safe / EOD Mismatch" })).toBeVisible();
  await expect(page.locator(".task-handoff")).toHaveCount(0);
  await page.locator(".done-next").click();
  await expect(page.locator(".task-handoff")).toContainText("Guide check-off saved");
  await page.locator(".mini__brand").click();
  await expect(page.locator(".device-status__activity")).toHaveText("Filed in the guide");
  await desk.click();
  await expect(dialog).toContainText("Last checked off · Fix a Safe / EOD Mismatch");
  await expect(dialog).toContainText("Reconcile Safe Report to End of Day");
});

test("the handset shows a waiting decision and its stations read existing guide data", async ({ page }) => {
  const currentIndex = guideTasks.findIndex(task => task.id === "health-dept");
  const completed = guideTasks.slice(0, currentIndex).map(task => task.id);
  const saved = { currentIndex, completed, mode: "learn", answers: {}, stepIndex: 5 };
  await start(page, { [dayKey]: JSON.stringify(saved) });
  await expect(page.locator(".device-status__activity")).toHaveText("Decision on the desk");
  const trigger = page.getByRole("button", { name: "Visit Till", exact: true });
  await trigger.click();
  const world = page.getByRole("dialog", { name: "Till’s desk" });
  await world.getByRole("button", { name: "Dispatch", exact: true }).click();
  await expect(world.locator(".inside-phone")).toHaveAttribute("data-camera", "dispatch");
  await expect(world.getByRole("region", { name: "Dispatch terminal" })).toContainText("Decision waiting in Health Inspection Task.");
  await world.getByRole("button", { name: "Records", exact: true }).click();
  await expect(world.getByRole("list", { name: "Recent guide check-offs" }).getByRole("listitem")).toHaveCount(4);
  await world.getByRole("button", { name: "Records", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(world.getByRole("region", { name: "Records details" })).toBeFocused();
  await world.getByRole("button", { name: "Workstation", exact: true }).click();
  await expect(world.getByRole("region", { name: "Guide file" })).toContainText("Open Health Inspection");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), dayKey)).toEqual(saved);
});

test("the desk files only checked-off tasks when the guide is signed off", async ({ page }) => {
  const completed = guideTasks.map(task => task.id);
  await start(page, { [dayKey]: JSON.stringify({
    currentIndex: guideTasks.length - 1, completed, mode: "learn", answers: { "safe-deposit": "yes" },
  }) });
  await page.getByRole("button", { name: "Visit Till", exact: true }).click();
  const desk = page.getByRole("dialog", { name: "Till’s desk" });
  await expect(desk).toContainText("Guide complete");
  await expect(desk).toContainText(`${completed.length - 1} checked off in the guide`);
  await expect(desk.getByRole("region", { name: "Closed guide" })).toBeVisible();
});

test("the command center previews the next guide task and keeps the saved step", async ({ page }) => {
  const saved = { ...sample, stepIndex: 1 };
  await start(page, { [dayKey]: JSON.stringify(saved) });
  const queue = page.getByRole("region", { name: "Opening guide queue" });
  await expect(queue.getByText(`${guideTasks.length - 1} remaining`)).toBeVisible();
  await queue.getByRole("button", { name: /Relieve the Opening Cashier/ }).click();
  await expect(page.getByRole("heading", { name: "Relieve the Opening Cashier" })).toBeVisible();
  await page.getByRole("button", { name: "← Back" }).click();
  await expect(page.locator(".start")).toContainText("Resume step 2 of 3");
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), dayKey)).toMatchObject(saved);
});

test("a failed write remains usable across screens and can be saved on the next edit", async ({ page }) => {
  await start(page);
  await page.evaluate(() => {
    window.originalWrite = Storage.prototype.setItem;
    Storage.prototype.setItem = () => { throw new DOMException("Quota exceeded", "QuotaExceededError"); };
  });
  await page.locator(".start").click();
  await page.locator(".done-next").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.locator(".mini__brand").click();
  await expect(page.locator(".progress-status")).toContainText("1/21");
  await page.evaluate(() => { Storage.prototype.setItem = window.originalWrite; });
  await page.getByRole("button", { name: "Quick", exact: true }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".progress-status")).toContainText("1/21");
});

test("short-screen profile and explanation dialogs keep and return focus", async ({ page }) => {
  await start(page);
  await page.setViewportSize({ width: 667, height: 320 });
  await page.locator(".profile-button").click();
  await page.getByRole("button", { name: "Reset today’s progress" }).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("What should I call you?")).toBeFocused();
  await page.getByRole("button", { name: "Reset today’s progress" }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".profile-button")).toBeFocused();
  await page.locator(".start").click();
  await page.locator(".task-why-link").click();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Got it, Till" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".task-why-link")).toBeFocused();
});

test("the short-screen decision shortcut and Ask Till search keep keyboard focus in the flow", async ({ page }) => {
  await start(page, { [dayKey]: JSON.stringify({ ...sample, mode: "learn" }) });
  await page.setViewportSize({ width: 320, height: 610 });
  await page.locator(".start").click();
  const decision = page.getByRole("region", { name: "Does Register 2 need money?" });
  await expect(page.locator(".done-next")).toBeDisabled();
  await page.getByRole("button", { name: "Answer Yes or No to continue" }).click();
  await expect(decision).toBeFocused();
  await expect(decision.getByRole("button", { name: "No", exact: true })).toBeInViewport();
  await decision.getByRole("button", { name: "No", exact: true }).click();
  await expect(page.locator(".done-next")).toBeEnabled();

  const ask = page.getByRole("button", { name: "Ask Till", exact: true });
  await ask.click();
  await page.getByRole("button", { name: "Find a task" }).click();
  await page.getByRole("searchbox").fill("Safe Report");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(ask).toBeFocused();
});

const healthIndex = guideTasks.findIndex(task => task.id === "health-dept");
const beforeHealth = guideTasks.slice(0, healthIndex).map(task => task.id);
const healthQuestion = guideTasks[healthIndex].decision.question;

async function startHealth(page, mode, answers = {}) {
  await start(page, { [dayKey]: JSON.stringify({
    currentIndex: healthIndex, completed: beforeHealth, mode, answers,
  }) });
  await page.locator(".start").click();
}

test("Health Inspection No opens from step 6, saves on Continue, and advances without completing", async ({ page }) => {
  await startHealth(page, "learn");
  const opener = page.getByRole("button", { name: /Open Health Inspection/ });
  const dialog = page.getByRole("dialog", { name: healthQuestion });
  await expect(dialog).toHaveCount(0);
  await opener.click();
  const next = dialog.getByRole("button", { name: "Continue" });
  await expect(dialog.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(next).toBeDisabled();
  await expect(page.locator(".decision")).toHaveCount(0);
  await dialog.getByText("Choose Not Applicable", { exact: true }).click();
  await expect(dialog.getByRole("radio", { name: /^No/ })).toBeChecked();
  await expect(dialog).toContainText("Open the dropdown and choose Not Applicable.");
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).answers, dayKey)).toEqual({});
  await next.click();
  const result = page.getByRole("button", { name: /Set the inspection result/ });
  await expect(dialog).toHaveCount(0);
  await expect(result).toBeFocused();
  await expect(page.locator(".inspection-result")).toContainText("Choose Not Applicable", { ignoreCase: true });
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), dayKey)).toMatchObject({
    completed: beforeHealth, answers: { "health-dept": "no" }, stepIndex: 6,
  });

  await opener.click();
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await page.locator(".start").click();
  await opener.click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator(".inspection-choice")).toContainText("No visit");
  await page.locator(".done-next").click();
  await expect(page.getByRole("heading", { name: "Gas Dispenser Inspection Task" })).toBeVisible();
  await page.getByRole("button", { name: /Open State Inspection of Gas Dispensers/ }).click();
  await expect(page.getByRole("dialog", { name: "Was there a state inspection of the gas dispensers?" })).toBeVisible();
});

test("Health Inspection Yes works in Quick and allows editing or dismissing a draft", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 610 });
  await startHealth(page, "quick", { "health-dept": "no" });
  const change = page.getByRole("button", { name: "Change answer" });
  const dialog = page.getByRole("dialog", { name: healthQuestion });
  await change.click();
  const no = dialog.getByRole("radio", { name: /^No/ });
  const yes = dialog.getByRole("radio", { name: /^Yes/ });
  await expect(no).toBeChecked();
  await no.focus();
  await page.keyboard.press("ArrowRight");
  await expect(yes).toBeChecked();
  await expect(dialog).toContainText("Choose Passed for a passed inspection or Failed for a failed inspection.");
  await expect(dialog).toContainText("Document or escalate anything that needs follow-up.");
  await page.keyboard.press("Escape");
  await expect(change).toBeFocused();

  await change.click();
  await expect(no).toBeChecked();
  await dialog.getByText("Report the visit result").click();
  await dialog.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("button", { name: /Set the inspection result/ })).toBeFocused();
  await expect(page.locator(".inspection-result")).toContainText("Choose Passed");
  await page.getByRole("button", { name: /Initial, check Complete, and save/ }).click();
  await expect(page.locator(".inspection-finish")).toContainText("Document or escalate anything that needs follow-up.");
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), dayKey)).toMatchObject({
    completed: beforeHealth, answers: { "health-dept": "yes" }, stepIndex: 7,
  });
});

test("an unanswered inspection can be dismissed and reopened with accessible focus on a short screen", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 320 });
  await startHealth(page, "quick");
  const opener = page.getByRole("button", { name: /Open Health Inspection/ });
  const dialog = page.getByRole("dialog", { name: healthQuestion });
  await opener.click();
  const close = dialog.getByRole("button", { name: "Close decision" });
  await expect(close).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("radio", { name: /^No/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await close.click();
  await expect(opener).toBeFocused();
  await expect(page.locator(".done-next")).toBeDisabled();
  await opener.click();
  await expect(dialog.getByRole("radio", { checked: true })).toHaveCount(0);
  await dialog.getByText("Report the visit result").click();
  await expect(dialog.getByRole("button", { name: "Continue" })).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(667);
});

test("returning to an unanswered decision restores its exact step without opening a dialog", async ({ page }) => {
  await startHealth(page, "learn");
  const opener = page.getByRole("button", { name: /Open Health Inspection/ });
  const dialog = page.getByRole("dialog", { name: healthQuestion });
  await opener.click();
  await dialog.getByRole("button", { name: "Close decision" }).click();
  await page.reload();
  await expect(page.locator(".start")).toContainText("Resume step 6 of 8");
  await page.locator(".start").click();
  await expect(opener).toBeFocused();
  await expect(dialog).toHaveCount(0);
  await opener.click();
  await expect(dialog).toBeVisible();
});

test("the scratcher decision appears after the display check and keeps the selected procedure at that step", async ({ page }) => {
  const currentIndex = guideTasks.findIndex(task => task.id === "lottery-refill");
  const completed = guideTasks.slice(0, currentIndex).map(task => task.id);
  await start(page, { [dayKey]: JSON.stringify({ currentIndex, completed, mode: "learn", answers: {} }) });
  await page.locator(".start").click();
  const dialog = page.getByRole("dialog", { name: "Did you find any empty scratcher slots?" });
  await expect(dialog).toHaveCount(0);
  await page.getByRole("button", { name: "Next step", exact: true }).click();
  await expect(dialog.getByRole("radio", { checked: true })).toHaveCount(0);
  await dialog.getByText("Refill the matching slots", { exact: true }).click();
  await expect(dialog).toContainText("Do not activate them again");
  await dialog.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByRole("button", { name: /Confirm the empty slots/ })).toBeFocused();
  await expect(page.locator(".step-detail .signature-notice")).toContainText("Pull only the books the cashier is out of.");
  const progress = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), dayKey);
  expect(progress).toMatchObject({ completed, stepIndex: 1, answers: { "lottery-refill": "yes" } });
});

for (const { answer, mode, description, instruction } of [
  { answer: "yes", mode: "learn", description: "Both totals are zero", instruction: "Finalize the audit." },
  { answer: "no", mode: "quick", description: "A ticket count or dollar amount is off", instruction: "Call Jamo first for a lottery-system or chain issue." },
]) {
  test(`the lottery variance popup keeps the ${answer} procedure in ${mode} mode`, async ({ page }) => {
    const currentIndex = guideTasks.findIndex(task => task.id === "lottery-variance");
    const completed = guideTasks.slice(0, currentIndex).map(task => task.id);
    await start(page, { [dayKey]: JSON.stringify({ currentIndex, completed, mode, answers: {} }) });
    await page.locator(".start").click();
    const step = page.getByRole("button", { name: /Confirm the lottery variance/ });
    const dialog = page.getByRole("dialog", { name: "Does it show 0 tickets over/under and $0 variance?" });
    await expect(dialog).toHaveCount(0);
    await expect(page.locator(".decision")).toHaveCount(0);
    await step.click();
    await expect(dialog.getByRole("radio", { checked: true })).toHaveCount(0);
    await dialog.getByText(description, { exact: true }).click();
    await expect(dialog).toContainText(instruction);
    await dialog.getByRole("button", { name: "Continue", exact: true }).click();
    await expect(step).toBeFocused();
    await expect(page.locator(".step-detail .signature-notice")).toContainText(instruction);
    expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), dayKey)).toMatchObject({
      completed, stepIndex: 2, answers: { "lottery-variance": answer },
    });
  });
}

test("a rapid multi-click cannot check off the task that opens underneath it", async ({ page }) => {
  const currentIndex = guideTasks.findIndex(task => task.id === "receipt-sort");
  const completed = guideTasks.slice(0, currentIndex).map(task => task.id);
  await start(page, { [dayKey]: JSON.stringify({ currentIndex, completed, mode: "quick", answers: {} }) });
  await page.locator(".start").click();
  const checkOff = page.getByRole("button", { name: "Check off in guide", exact: true });
  const { x, y, width, height } = await checkOff.boundingBox();
  await page.mouse.click(x + width / 2, y + height / 2, { clickCount: 3, delay: 24 });

  await expect(page.locator(".task-intro h1")).toHaveText(guideTasks[currentIndex + 1].title);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).completed, dayKey))
    .toEqual([...completed, "receipt-sort"]);
  await checkOff.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".task-intro h1")).toHaveText(guideTasks[currentIndex + 2].title);
});

test("the cached guide and fonts work offline through the final task", async ({ page, context }) => {
  await start(page);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await context.setOffline(true);
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].filter(font => font.status === "loaded").map(font => font.family))).toEqual(
    expect.arrayContaining(["DM Sans", "Fraunces"])
  );
  await page.locator(".start").click();
  for (const task of guideTasks.filter(item => item.id !== "drawer-mismatch")) {
    await expect(page.locator(".task-intro__summary")).toHaveText(task.short);
    if (task.decision) {
      await expect(page.locator(".done-next")).toBeDisabled();
      if (task.decision.modal) {
        const triggerIndex = task.steps.findIndex(step => step.decisionAction === "open");
        await page.locator(`[data-guide-step="${triggerIndex}"]`).click();
        const dialog = page.getByRole("dialog", { name: task.decision.question });
        const description = task.id === "lottery-variance" ? task.decision.modal.yesDescription
          : task.decision.modal.noDescription ?? "Choose Not Applicable";
        await dialog.getByText(description, { exact: true }).click();
        await dialog.getByRole("button", { name: "Continue" }).click();
      } else {
        await page.getByRole("button", { name: task.id === "safe-deposit" ? "Yes" : "No", exact: true }).click();
      }
    }
    await page.locator(".done-next").click();
  }
  await expect(page.getByText("Saved on this device", { exact: true })).toBeVisible();
  await expect(page.locator(".finish__outcomes dt")).toHaveText(["Checked off", "Skipped", "Unresolved"]);
  await expect(page.locator(".finish__outcomes dd")).toHaveText([String(guideTasks.length - 1), "1", "0"]);
  await page.getByRole("button", { name: "Back home" }).click();
  await expect(page.locator(".home h1")).toHaveText("Morning guide complete.");
  await expect(page.locator(".progress-status")).toContainText("21/21");
});

test("reselecting a saved mismatch answer preserves the earlier drawer check and opens it read-only", async ({ page }) => {
  const currentIndex = guideTasks.findIndex(task => task.id === "safe-deposit");
  const completed = [...guideTasks.slice(0, currentIndex).map(task => task.id), "drawer-mismatch"];
  await start(page, { [dayKey]: JSON.stringify({
    completed, currentIndex, mode: "quick", answers: { "safe-deposit": "no" }, unresolved: ["safe-deposit"],
  }) });
  await page.locator(".start").click();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await page.getByRole("button", { name: "Review mismatch check" }).click();
  await expect(page.locator(".task-card h1")).toHaveText("Fix a Safe / EOD Mismatch");
  await expect(page.locator(".task-state[data-disposition]")).toHaveText("Checked off");
  await expect(page.locator(".task-state--reviewed")).toHaveText("Reviewed");
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).completed, dayKey)).toEqual(completed);
});
