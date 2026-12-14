import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname } from "node:path";
import { expect, test } from "@playwright/test";
import axe from "axe-core";
import { guideTasks } from "../src/data/guide.js";

const day = "before-rush-2026-11-22";
const profile = "before-rush-profile";
const indexOf = id => guideTasks.findIndex(task => task.id === id);
const record = page => page.evaluate(key => localStorage.getItem(key), day);
const activeStep = page => page.locator("[aria-current=step]");
const active = page => page.locator(".start");
const checkOff = page => page.getByRole("button", { name: "Check off in guide" });

function progressFor(id, overrides = {}) {
  const currentIndex = indexOf(id);
  return {
    completed: guideTasks.slice(0, currentIndex).map(task => task.id), currentIndex,
    mode: "learn", answers: {}, ...overrides,
  };
}

async function start(page, progress, path = "./", contacts) {
  await page.clock.install({ time: new Date("2026-11-22T09:00:00Z") });
  await page.addInitScript(({ day, profile, progress, contacts }) => {
    if (!localStorage.getItem(profile)) {
      localStorage.setItem(profile, JSON.stringify({ name: "Jamo", tillPreference: "quiet" }));
      localStorage.setItem(day, JSON.stringify(progress));
      if (contacts) localStorage.setItem("kayla-guide-contact-numbers", JSON.stringify(contacts));
    }
  }, { day, profile, progress, contacts });
  await page.goto(path);
}

async function search(page, query, exactTitle) {
  await page.getByRole("button", { name: "Ask Till", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Ask Till" });
  await dialog.getByRole("button", { name: "Find a task" }).click();
  await dialog.getByRole("searchbox").fill(query);
  await dialog.getByRole("button", { name: exactTitle }).click();
}

test("reference lookups from Home and Ask Till never write answers, check-offs or the active bookmark", async ({ page }) => {
  await start(page, progressFor("store-walk", { stepIndex: 2 }));
  const original = await record(page);
  await page.getByRole("button", { name: /Up next.*Open and Fund Register 2/ }).click();
  await expect(page.getByText("Reviewed", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await expect(checkOff(page)).toHaveCount(0);
  expect(await record(page)).toBe(original);
  await page.getByRole("button", { name: "Back to my place" }).click();
  await expect(activeStep(page)).toBeFocused();
  await expect(activeStep(page)).toContainText(guideTasks[0].steps[2].title);

  await search(page, "Power Inventory", /^Power Inventory 30-for-30/);
  await expect(page.getByRole("heading", { name: "Power Inventory 30-for-30" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Finish morning|Check off in guide/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Next step", exact: true }).click();
  expect(await record(page)).toBe(original);
  await page.getByRole("button", { name: "Back to my place" }).click();
  await expect(activeStep(page)).toBeFocused();
  await expect(activeStep(page)).toHaveAttribute("data-guide-step", "2");
  expect(await record(page)).toBe(original);
});

test("Back and Forward traverse Home, the active bookmark and reference without writing progress", async ({ page }) => {
  await start(page, progressFor("store-walk", { stepIndex: 2 }));
  const original = await record(page);
  await active(page).click();
  await search(page, "Power Inventory", /^Power Inventory 30-for-30/);
  await page.goBack();
  await expect(activeStep(page)).toBeFocused();
  await expect(activeStep(page)).toHaveAttribute("data-guide-step", "2");
  await page.goForward();
  await expect(page.getByRole("heading", { name: "Power Inventory 30-for-30" })).toBeVisible();
  await page.goBack();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Good morning, Jamo." })).toBeFocused();
  await expect(active(page)).toContainText("Resume step 3 of 5");
  expect(await record(page)).toBe(original);
});

test("lottery variance remains unresolved after No and reload until a real change is recorded in the guide", async ({ page }) => {
  const id = "lottery-variance";
  await start(page, progressFor(id, { mode: "quick", stepIndex: 2 }));
  await active(page).click();
  const dialog = page.getByRole("dialog", { name: /0 tickets over\/under/ });
  await activeStep(page).click();
  await dialog.getByText("A ticket count or dollar amount is off").click();
  await expect(dialog).toContainText("more than a couple tickets or more than $20, stop and call Jamo before finalizing.");
  await dialog.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Unresolved in this guide" })).toBeVisible();
  await expect(checkOff(page)).toHaveCount(0);
  await expect(page.getByText("Lottery audit finalized", { exact: true })).toHaveCount(0);
  expect(JSON.parse(await record(page))).toMatchObject({
    currentIndex: indexOf(id), stepIndex: 2, unresolved: [id], answers: { [id]: "no" },
  });
  expect(JSON.parse(await record(page)).completed).not.toContain(id);
  await page.reload();
  await expect(active(page)).toContainText("Resume unresolved task");
  await active(page).click();
  await page.getByRole("button", { name: "Change answer" }).click();
  await dialog.getByText("Both totals are zero", { exact: true }).click();
  await dialog.getByRole("button", { name: "Continue" }).click();
  expect(JSON.parse(await record(page)).completed).not.toContain(id);
  await checkOff(page).click();
  await expect(page.locator(".task-handoff")).toContainText("Guide check-off saved");
  expect(JSON.parse(await record(page)).completed).toContain(id);
});

test("a drawer check stays checked off when the Safe Report is reconciled afterward", async ({ page }) => {
  await start(page, progressFor("safe-deposit", { mode: "quick" }));
  await active(page).click();
  const decision = page.locator(".decision");
  await decision.getByRole("button", { name: "No", exact: true }).click();
  await page.getByRole("button", { name: "Open mismatch check", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Fix a Safe / EOD Mismatch" })).toBeVisible();
  await checkOff(page).click();
  await expect(page.getByRole("heading", { name: "Reconcile Safe Report to End of Day" })).toBeVisible();
  await decision.getByRole("button", { name: "Yes", exact: true }).click();
  await checkOff(page).click();
  await expect(page.getByRole("heading", { name: "Verify Tender Totals" })).toBeVisible();

  const saved = JSON.parse(await record(page));
  expect(saved.completed).toEqual(expect.arrayContaining(["safe-deposit", "drawer-mismatch"]));
  expect(saved.skipped).toEqual([]);
  expect(saved.unresolved).toEqual([]);
  await page.reload();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "18 checked off · 0 skipped · 0 unresolved");
});

test("a legacy Safe Report skip and a reviewed task are separate from check-offs and do not rewrite the record", async ({ page }) => {
  const id = "drawer-mismatch";
  const legacy = progressFor("tender-totals", { answers: { "safe-deposit": "yes" } });
  await start(page, legacy);
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "17 checked off · 1 skipped · 0 unresolved");
  await search(page, "Mismatch", /^Fix a Safe \/ EOD Mismatch/);
  await expect(page.locator(".task-state[data-disposition]")).toHaveText("Skipped");
  await expect(page.getByText("Reviewed", { exact: true })).toBeVisible();
  expect(JSON.parse(await record(page))).toEqual(legacy);
  expect(JSON.parse(await record(page)).completed).toContain(id);
});

test("a legacy negative lottery check-off reappears as unresolved without rewriting its original record", async ({ page }) => {
  const legacy = progressFor("safe-deposit", { answers: { "lottery-variance": "no" } });
  await start(page, legacy);
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "15 checked off · 0 skipped · 1 unresolved");
  await page.getByRole("button", { name: /Resume unresolved task.*Review the Lottery Variance/ }).click();
  await expect(page.getByRole("heading", { name: "Unresolved in this guide" })).toBeVisible();
  await expect(checkOff(page)).toHaveCount(0);
});

test("Quick opens actionable detail at the top and retains the pending-day stop and preflight check", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 610 });
  await start(page, progressFor("eod-status", { mode: "quick" }));
  await active(page).click();
  await expect(page.getByText(/After Price Server Editor closes/)).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: /Stop if the pattern is wrong/ }).click();
  await expect(page.getByText(/If yesterday is not Pending, or an older day is unexpectedly open/)).toBeInViewport();
  await expect(page.locator(".move-on-check")).toContainText("older days showed Closed");
  await page.getByRole("button", { name: "Keep unresolved" }).click();
  await expect(page.getByRole("heading", { name: "Unresolved in this guide" })).toBeVisible();
  await page.reload();
  await expect(active(page)).toContainText("Resume unresolved task");
  await active(page).click();
  await expect(activeStep(page)).toContainText("Stop if the pattern is wrong");
});

test("resetting from guide completion restores focus and preserves employee settings", async ({ page }) => {
  await start(page, progressFor("power-inventory"));
  await active(page).click();
  await checkOff(page).click();
  await page.getByRole("button", { name: "Reset today", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Reset today", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Good morning, Jamo." })).toBeFocused();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), profile)).toEqual({ name: "Jamo", tillPreference: "quiet" });
});

test("Store 2593 coverage names Jamo first and leaves former GM numbers untouched", async ({ page }) => {
  const saved = { jamo: "+1 (555) 555-0100", loretta: "555-555-0112", "store-manager": "555-555-0113" };
  await start(page, progressFor("register-two"), "./", saved);
  const ask = page.getByRole("button", { name: "Ask Till", exact: true });
  await ask.click();
  await page.getByRole("button", { name: "Store contacts" }).click();

  const dialog = page.getByRole("dialog", { name: "Ask Till" });
  await expect(dialog.getByRole("heading", { name: "Store 2593 coverage" })).toBeFocused();
  await expect(dialog).toContainText("Store 2593 currently has no GM. Call Jamo first");
  await expect(dialog.locator(".contacts summary, .contact-role b")).toHaveText(["Jamo", "Allison", "Adria"]);
  await expect(dialog.locator(".contact-role").filter({ hasText: "Allison" })).toContainText("Second in command");
  await expect(dialog.locator(".contact-role").filter({ hasText: "Adria" })).toContainText("Additional store support");
  await dialog.getByText("Jamo", { exact: true }).click();
  await expect(dialog.getByRole("link")).toHaveCount(1);
  await expect(dialog.getByRole("link", { name: "Call Jamo +1 (555) 555-0100", exact: true }))
    .toHaveAttribute("href", "tel:+15555550100");
  await page.keyboard.press("Escape");
  await expect(ask).toBeFocused();

  await active(page).click();
  const help = page.locator(".contacts");
  await expect(help).toContainText("Store 2593 currently has no GM. Call Jamo first");
  await help.getByText("Jamo", { exact: true }).click();
  await expect(help.getByRole("link")).toHaveCount(1);
  await expect(help.getByRole("link", { name: "Call Jamo +1 (555) 555-0100", exact: true }))
    .toHaveAttribute("href", "tel:+15555550100");
  await page.evaluate(axe.source);
  const { violations } = await page.evaluate(() => window.axe.run({ runOnly: ["label-content-name-mismatch"] }));
  expect(violations).toEqual([]);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("kayla-guide-contact-numbers")))).toEqual(saved);
  expect(await page.evaluate(() => localStorage.getItem("before-rush-contact-numbers"))).toBeNull();
});

test.describe("enlarged text on phones", () => {
  test.use({ isMobile: true, hasTouch: true });

  for (const width of [320, 360, 412]) {
    test(`dispatch can be scrolled, dismissed and submitted at 200% text on ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 610 });
      await start(page, progressFor("health-dept", { mode: "quick", stepIndex: 5 }));
      await active(page).tap();
      await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
      const opener = page.getByRole("button", { name: /Open Health Inspection/ });
      await opener.tap();
      const dialog = page.getByRole("dialog", { name: /Was there a Health Department visit/ });
      const close = dialog.getByRole("button", { name: "Close decision" });
      await expect(close).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(opener).toBeFocused();
      await opener.tap();
      const answer = width === 360 ? "No" : "Yes";
      const answerTile = dialog.locator(".decision-option").filter({ hasText: new RegExp(`^${answer}`) });
      await answerTile.tap();
      const proceed = dialog.getByRole("button", { name: "Continue" });
      await expect(proceed).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => ({
        viewport: window.innerWidth,
        document: document.documentElement.scrollWidth,
        scroll: document.querySelector(".decision-modal__scroll").scrollWidth,
        client: document.querySelector(".decision-modal__scroll").clientWidth,
      }))).toMatchObject({ viewport: width, document: width });
      expect(await dialog.locator(".decision-modal__scroll").evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
      await proceed.tap();
      await expect(page.getByRole("button", { name: /Set the inspection result/ })).toBeFocused();
      await expect(page.locator(".inspection-result")).toContainText(answer === "Yes" ? "Choose Passed" : "choose Not Applicable");
      await expect(checkOff(page)).toBeInViewport({ ratio: 1 });
    });
  }
});

const base = "/kaylas-shift-guide/";
const contentTypes = { ".js": "application/javascript", ".css": "text/css", ".html": "text/html", ".webp": "image/webp", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };

async function runBuildServer(blockAsset) {
  const server = createServer(async (request, response) => {
    const pathname = new URL(request.url, "http://localhost").pathname;
    const file = pathname.slice(base.length);
    if (!pathname.startsWith(base) || blockAsset(file)) {
      response.writeHead(404).end();
      return;
    }
    try {
      const body = await readFile(resolve("dist", file || "index.html"));
      response.writeHead(200, { "Content-Type": contentTypes[extname(file || "index.html")] || "application/octet-stream" }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise(done => server.listen(0, "127.0.0.1", done));
  return {
    url: `http://127.0.0.1:${server.address().port}${base}`,
    close: () => new Promise(done => { server.close(done); server.closeAllConnections(); }),
  };
}

test("a missing cutaway stays decorative and the installed guide still opens offline", async ({ page, context }) => {
  const server = await runBuildServer(file => /phone-interior.*\.webp$/.test(file));
  try {
    await start(page, progressFor("health-dept", { stepIndex: 5 }), server.url);
    await expect(page.getByText("Offline guide ready")).toBeVisible();
    await expect(page.locator(".inside-phone__art")).toHaveAttribute("data-fallback", "true");
    await context.setOffline(true);
    await page.reload();
    await active(page).click();
    await activeStep(page).click();
    await expect(page.getByRole("dialog", { name: /Was there a Health Department visit/ })).toBeVisible();
  } finally {
    await server.close();
  }
});

test("a failed core cache is reported and can be retried after the resource returns", async ({ page, context }) => {
  let blockCore = true;
  const server = await runBuildServer(file => blockCore && file === "index.html");
  try {
    // The document route still loads; only the separate index.html precache request fails.
    await start(page, progressFor("store-walk"), server.url);
    const retry = page.getByRole("button", { name: "Retry offline setup" });
    await expect(retry).toBeVisible();
    await expect(active(page)).toBeVisible();
    blockCore = false;
    await retry.click();
    await expect(page.getByText("Offline guide ready")).toBeVisible();
    await context.setOffline(true);
    await page.reload();
    await expect(active(page)).toContainText("Store Walk");
  } finally {
    await server.close();
  }
});
