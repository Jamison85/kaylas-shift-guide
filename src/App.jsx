import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Modal from "./components/Modal";
import HomeAtrium from "./components/HomeAtrium";
import TillStage from "./components/TillStage";
import TaskFocus from "./components/TaskFocus";
import AskTill from "./components/AskTill";
import { ConfirmInteraction, OperationalEmblem } from "./components/SignatureInteraction";
import { closingLines, guideTasks, wisdomLines } from "./data/guide";
import { emptyDispatchHistory, normalizeDispatchHistory } from "./data/dispatch-history";
import { checkOffTask, normalizeProgress, recordAnswer } from "./data/guide-progress";
import { useGuideHistory } from "./hooks/useGuideHistory";
import { stepText } from "./data/till-help";
import { useLocalStorage, useStorageWarning } from "./hooks/useLocalStorage";
import { useOfflineGuide } from "./hooks/useOfflineGuide";
import { usePwaInstall } from "./hooks/usePwaInstall";
import { createTillSession, getTillPreference } from "./till/director";
import { createTillResident } from "./till/resident";
import { tubeNotes, TUBE_NOTE_VERSION } from "./till/tube-notes.js";
import { workstationForGuide } from "./till/world";

const APP_NAME = "Before the Rush";
const PROFILE_KEY = "before-rush-profile";
const INSTALL_GATE_KEY = "before-rush-install-gate-skipped";
const TUBE_NOTE_KEY = "before-rush-tube-note-index";
const emptyProgress = { completed: [], currentIndex: 0, mode: "learn", answers: {} };

const dateKey = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const pick = (items, seed) =>
  items[[...seed].reduce((total, char, index) => total + char.charCodeAt(0) * (index + 1), 0) % items.length];

function legacyProgress(day) {
  try {
    const saved = window.localStorage.getItem(`kayla-guide-${day}`);
    return saved ? JSON.parse(saved) : emptyProgress;
  } catch {
    return emptyProgress;
  }
}

const emptyProfile = { name: "" };
const normalizeTubeNoteIndex = (value) => Number.isSafeInteger(value) && value >= 0 ? value % tubeNotes.length : 0;

function installGateAlreadySkipped() {
  try { return window.sessionStorage.getItem(INSTALL_GATE_KEY) === "yes"; }
  catch { return false; }
}

function markInstallGateSkipped() {
  try { window.sessionStorage.setItem(INSTALL_GATE_KEY, "yes"); } catch {}
}

function isMobileInstallTarget() {
  const userAgent = window.navigator.userAgent;
  return /Android|iPad|iPhone|iPod/i.test(userAgent)
    || (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
}

function BrandMark() {
  return <span className="mini__mark" aria-hidden="true"><i /></span>;
}

function StoreImprint() {
  return (
    <div className="brand-imprint">
      <BrandMark />
      <span><b>{APP_NAME}</b><small>Store 2593</small></span>
    </div>
  );
}

function NameCard({ initialName = "", onSave, onCancel, onReset, till, onTillPreferenceChange }) {
  const [draft, setDraft] = useState(initialName);
  const cleanName = draft.trim().replace(/\s+/g, " ");
  const isEditor = Boolean(onCancel);

  const submit = (event) => {
    event.preventDefault();
    if (!cleanName) return;
    onSave(cleanName);
  };

  return (
    <section className={`name-card ${isEditor ? "name-card--editor" : ""} ${till.preference === "off" ? "no-till" : ""}`} onClick={(event) => event.stopPropagation()}>
      <div className="name-card__copy">
        {!isEditor && <StoreImprint />}
        <h1 tabIndex={isEditor ? -1 : undefined} autoFocus={isEditor || undefined}>{isEditor ? "Your profile" : "Who’s opening today?"}</h1>
        {!isEditor && <p>Till will remember your name on this device.</p>}
        <form onSubmit={submit}>
          <label htmlFor={isEditor ? "profile-name-edit" : "profile-name"}>What should I call you?</label>
          <input
            id={isEditor ? "profile-name-edit" : "profile-name"}
            type="text"
            autoComplete="given-name"
            maxLength="24"
            placeholder="Your name"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            autoFocus={!isEditor}
          />
          <div className="name-card__actions">
            <button type="submit" className="primary" disabled={!cleanName}>{isEditor ? "Save name" : "Make it mine"}</button>
            {isEditor && <button type="button" onClick={onCancel}>Cancel</button>}
          </div>
        </form>
        {isEditor && (
          <div className="till-settings">
            <label htmlFor="till-preference">Till’s movement</label>
            <select id="till-preference" value={till.preference}
              onChange={(event) => onTillPreferenceChange(event.target.value)}>
              <option value="full">On</option>
              <option value="quiet">Only for help and milestones</option>
              <option value="off">Off</option>
            </select>
          </div>
        )}
        {isEditor && onReset && <button type="button" className="name-card__reset" onClick={onReset}>Reset today’s progress</button>}
        <em>Saved only on this device.</em>
      </div>
      <TillStage {...till} anchor="onboarding" paused={isEditor} />
    </section>
  );
}

function InstallIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v11" /><path d="m7.5 10 4.5 4.5 4.5-4.5" /><path d="M5 18.5h14" /></svg>;
}

function InstallCard({ canInstall, install, onContinue, till }) {
  const [phase, setPhase] = useState("intro");
  const headingRef = useRef(null);
  const isAppleMobile = /iPad|iPhone|iPod/.test(window.navigator.userAgent)
    || (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);

  useEffect(() => {
    if (phase !== "intro") headingRef.current?.focus();
  }, [phase]);

  const beginInstall = async () => {
    if (!canInstall) {
      setPhase("help");
      return;
    }
    const outcome = await install();
    setPhase(outcome === "accepted" ? "installed" : "help");
  };

  const heading = phase === "installed"
    ? "That did it."
    : phase === "help"
      ? "Two taps. No tiny browser bars."
      : "Give Till the whole screen.";

  return (
    <section className={`install-card install-card--${phase}`}>
      <div className="install-card__copy">
        <StoreImprint />
        <h1 ref={headingRef} tabIndex={phase === "intro" ? undefined : -1}>{heading}</h1>
        {phase === "intro" && (
          <p>Add the guide to your Home screen for quick access at opening. You can also start in this browser.</p>
        )}
        {phase === "help" && (
          <>
            <p>Your phone wants the scenic route. Here is the short version.</p>
            <ol className="install-card__steps">
              {isAppleMobile ? (
                <>
                  <li><b>Tap Share</b><span>The square with the arrow in your browser.</span></li>
                  <li><b>Add to Home Screen</b><span>Tap Add, then open the new Before Rush icon.</span></li>
                </>
              ) : (
                <>
                  <li><b>Open the browser menu</b><span>Use the three dots in the corner.</span></li>
                  <li><b>Install app</b><span>Or choose Add to Home screen, then open the new icon.</span></li>
                </>
              )}
            </ol>
          </>
        )}
        {phase === "installed" && (
          <>
            <p>Close this browser tab, then open <b>Before Rush</b> from the new icon on your Home screen. That is the full-screen version.</p>
            <div className="install-card__success" role="status"><span aria-hidden="true">✓</span> Ready from the new icon</div>
          </>
        )}
        <div className="install-card__actions">
          {(phase === "intro" || (phase === "help" && canInstall)) && (
            <button type="button" className="primary" onClick={beginInstall}>
              <InstallIcon />{canInstall ? "Add to Home screen" : "Show me how"}
            </button>
          )}
          <button type="button" className="quiet" onClick={onContinue}>Continue in browser</button>
        </div>
      </div>
      <TillStage {...till} anchor="onboarding" cue={phase === "installed" ? { kind: "finish", key: "installed" } : null} />
    </section>
  );
}

export default function App() {
  const [day, setDay] = useState(dateKey);
  const storageWarning = useStorageWarning();
  useEffect(() => {
    let timer;
    const checkDay = () => {
      clearTimeout(timer);
      setDay(dateKey());
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      timer = setTimeout(checkDay, midnight - now);
    };
    checkDay();
    window.addEventListener("pageshow", checkDay);
    document.addEventListener("visibilitychange", checkDay);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pageshow", checkDay);
      document.removeEventListener("visibilitychange", checkDay);
    };
  }, []);
  return <DailyGuide key={day} day={day} storageWarning={storageWarning} />;
}

function DailyGuide({ day, storageWarning }) {
  const [profile, setProfile] = useLocalStorage(PROFILE_KEY, emptyProfile);
  const displayName = typeof profile?.name === "string" ? profile.name.trim() : "";
  const fallback = useMemo(() => legacyProgress(day), [day]);
  const [progress, setProgress] = useLocalStorage(`before-rush-${day}`, fallback, normalizeProgress);
  const { route, navigate, goHome: returnHome } = useGuideHistory(day);
  const [review, setReview] = useState(null);
  const [askPanel, setAskPanel] = useState(null);
  const showAskTill = askPanel !== null;
  const [showProfile, setShowProfile] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [installGateSkipped, setInstallGateSkipped] = useState(() => installGateAlreadySkipped());
  const [installMessage, setInstallMessage] = useState("");
  const [tillSession] = useState(createTillSession);
  const [tillResident] = useState(createTillResident);
  const [tillEvent, setTillEvent] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [pendingFile, setPendingFile] = useState(null);
  const [homeNote, setHomeNote] = useState(null);
  const [nextTubeNote, setNextTubeNote] = useLocalStorage(TUBE_NOTE_KEY, 0, normalizeTubeNoteIndex);
  const [dispatchHistory, setDispatchHistory] = useLocalStorage(
    `before-rush-dispatch-${day}`, emptyDispatchHistory, normalizeDispatchHistory,
  );
  const tillEventNumber = useRef(0);
  const profileTriggerRef = useRef(null);
  const resetTriggerRef = useRef(null);
  const askTillTriggerRef = useRef(null);
  const homeHeading = useRef(null);
  const finishHeading = useRef(null);
  const restoreHomeFocus = useRef(false);
  const previousScreen = useRef("home");
  const { canInstall, isStandalone, install } = usePwaInstall();
  const { status: offlineStatus, retry: retryOffline } = useOfflineGuide();

  const wisdom = useMemo(() => pick(wisdomLines, `${day}-open`), [day]);
  const closing = useMemo(() => pick(closingLines, `${day}-close`), [day]);
  const completed = new Set(progress.completed);
  const skipped = new Set(progress.skipped);
  const unresolved = new Set(progress.unresolved);
  const isCovered = id => (completed.has(id) || skipped.has(id)) && !unresolved.has(id);
  const completedCount = completed.size;
  const covered = completedCount + skipped.size;
  const progressSummary = `${completedCount} checked off · ${skipped.size} skipped · ${unresolved.size} unresolved`;
  const mode = progress.mode;
  const answers = progress.answers;
  const firstIncomplete = guideTasks.findIndex(item => !isCovered(item.id));
  const allDone = firstIncomplete === -1;
  const reference = route.screen === "reference";
  const screen = reference ? "task" : route.screen === "complete" && !allDone ? "home" : route.screen;
  const lastIndex = guideTasks.length - 1;
  const resumeIndex = allDone ? lastIndex : firstIncomplete;
  const savedIndex = progress.currentIndex ?? resumeIndex;
  const canResumeSaved = !isCovered(guideTasks[savedIndex].id);
  const continueIndex = canResumeSaved ? savedIndex : resumeIndex;
  const continueStep = canResumeSaved ? progress.stepIndex : undefined;
  const index = reference ? route.index : continueIndex;
  const task = guideTasks[index];
  const continueTask = guideTasks[continueIndex];
  const resumeAction = stepText(continueTask.steps[continueStep]);
  const queue = guideTasks.filter(item => !isCovered(item.id));
  const nextInQueue = queue.find(item => item !== continueTask && !unresolved.has(item.id));
  const recentFiles = progress.completed.slice(-4).reverse().map(id => guideTasks.find(item => item.id === id));
  const decisionStep = continueTask.steps.findIndex(step => step.decisionAction === "open");
  const waitingAtStep = continueTask.decision && continueStep !== undefined
    && continueStep === (decisionStep >= 0 ? decisionStep : continueTask.steps.length - 1);
  const desk = workstationForGuide({
    task: continueTask, step: resumeAction, stepIndex: continueStep, checkedOff: completedCount, recentFiles,
    skippedTasks: guideTasks.filter(item => skipped.has(item.id)),
    unresolvedTasks: guideTasks.filter(item => unresolved.has(item.id)),
    decisions: Object.entries(answers).flatMap(([id, answer]) => {
      const entry = guideTasks.find(item => item.id === id);
      return entry?.decision ? [{ title: entry.title, answer, exception: unresolved.has(id) }] : [];
    }).reverse().slice(0, 4),
    finished: allDone, decisionWaiting: waitingAtStep && !answers[continueTask.id],
    filing: pendingFile === recentFiles[0]?.id,
  });
  const helpTask = screen === "task" ? task : continueTask;
  const taskStep = reference ? (review?.route === route ? review.step : route.stepIndex) : continueStep;
  const percent = Math.round((covered / guideTasks.length) * 100);
  const decisionAnswer = reference && review?.route === route ? review.answer ?? answers[task.id] : answers[task.id];
  const branchException = decisionAnswer && decisionAnswer === task.decision?.exceptionOn;
  const isMismatchHandoff = branchException && task.id === "safe-deposit";
  const reviewDrawer = isMismatchHandoff && completed.has("drawer-mismatch");
  const canComplete = !task.decision || Boolean(decisionAnswer && !branchException);
  const canFlag = ["eod-status", "drawer-mismatch", "tender-totals", "finalize-eod"].includes(task.id);
  const disposition = unresolved.has(task.id) ? "Unresolved"
    : skipped.has(task.id) ? "Skipped" : completed.has(task.id) ? "Checked off" : null;
  const till = { resident: tillResident, session: tillSession, preference: getTillPreference(profile.tillPreference) };
  const showTill = till.preference !== "off";
  const behindDialog = showProfile || showResetConfirm || showAskTill;

  useEffect(() => () => tillResident.dispose(), [tillResident]);
  useEffect(() => {
    if (screen === "complete") finishHeading.current?.focus({ preventScroll: true });
    if (screen === "home" && (restoreHomeFocus.current || previousScreen.current !== "home")) {
      restoreHomeFocus.current = false;
      homeHeading.current?.focus({ preventScroll: true });
    }
    previousScreen.current = screen;
  }, [screen, route]);

  const saveName = (name) => {
    setProfile((current) => ({ ...current, name }));
    setShowProfile(false);
  };

  const reactWithTill = (kind, taskId) => {
    tillEventNumber.current += 1;
    setTillEvent({ kind, taskId, key: `shift-${tillEventNumber.current}` });
  };
  const openExecution = () => {
    setCompletion(null);
    setTillEvent(null);
    navigate({ screen: "task" }, { replace: route.depth > 0 });
  };
  const startOrResume = () => {
    if (allDone) {
      openHelpTask(continueTask.id);
      return;
    }
    openExecution();
  };
  const goHome = () => {
    if (screen !== "home") {
      restoreHomeFocus.current = true;
      setHomeNote(null);
    }
    setCompletion(null);
    setTillEvent(null);
    returnHome();
  };
  const openDeskHelp = (trigger, panel) => {
    askTillTriggerRef.current = trigger;
    setAskPanel(panel);
  };
  const openAskTill = event => openDeskHelp(event.currentTarget, "menu");
  const openHelpTask = (taskId, stepIndex) => {
    const nextIndex = guideTasks.findIndex(item => item.id === taskId);
    if (nextIndex < 0) return;
    askTillTriggerRef.current = null;
    setAskPanel(null);
    setCompletion(null);
    setReview(null);
    navigate({ screen: "reference", index: nextIndex, stepIndex, fromTask: reference ? route.fromTask : screen === "task" },
      { replace: reference });
  };
  const backToMyPlace = () => {
    setAskPanel(null);
    if (reference && route.fromTask) window.history.back();
    else if (allDone) goHome();
    else if (screen !== "task" || reference) openExecution();
  };
  const rememberStep = (stepIndex) => {
    if (reference) {
      setReview(current => ({ ...(current?.route === route ? current : {}), route, step: stepIndex }));
      return;
    }
    setProgress(current => current.currentIndex === index && current.stepIndex === stepIndex
      ? current : { ...current, currentIndex: index, stepIndex });
  };
  const receiveTubeNote = useCallback(() => {
    setHomeNote(tubeNotes[nextTubeNote]);
    const delivery = { noteIndex: nextTubeNote, noteVersion: TUBE_NOTE_VERSION, receivedAt: Date.now() };
    setDispatchHistory(current => [delivery, ...current]);
    setNextTubeNote(nextTubeNote + 1);
  }, [nextTubeNote, setDispatchHistory, setNextTubeNote]);
  const clearPendingFile = useCallback(() => setPendingFile(null), []);
  const setMode = (nextMode) => setProgress((current) => ({ ...current, mode: nextMode }));
  const markUnresolved = () => {
    if (reference) return;
    setProgress(current => ({
      ...current,
      currentIndex: index,
      completed: current.completed.filter(id => id !== task.id),
      unresolved: [...new Set([...(current.unresolved ?? []), task.id])],
    }));
    setCompletion(null);
  };

  const doneAndNext = (event) => {
    // A repeated click can land on the next task's button after this task advances.
    if (event.detail > 1 || reference || (!canComplete && !isMismatchHandoff)) return;
    if (reviewDrawer) {
      openHelpTask("drawer-mismatch");
      return;
    }
    const next = isMismatchHandoff ? progress : checkOffTask(progress, task);
    const outstanding = guideTasks.flatMap((item, position) =>
      next.completed.includes(item.id) || next.skipped?.includes(item.id) ? [] : [position]);
    // A Safe Report mismatch leads to the existing drawer procedure and remains visible on the desk.
    const safeIndex = guideTasks.findIndex(item => item.id === "safe-deposit");
    let nextIndex = outstanding.find(position => position > index) ?? outstanding[0];
    if (isMismatchHandoff) nextIndex = guideTasks.findIndex(item => item.id === "drawer-mismatch");
    if (task.id === "drawer-mismatch" && unresolved.has("safe-deposit")) nextIndex = safeIndex;
    const finished = nextIndex === undefined;
    setProgress({ ...next, currentIndex: nextIndex ?? index, stepIndex: undefined });
    setCompletion(isMismatchHandoff ? null : task);
    if (!isMismatchHandoff) setPendingFile(task.id);
    if (finished) {
      reactWithTill("finish", task.id);
      navigate({ screen: "complete" }, { replace: true });
    } else if (Math.floor(next.completed.length / 5) > Math.floor(completed.size / 5)) {
      reactWithTill("milestone", guideTasks[nextIndex].id);
    } else setTillEvent(null);
  };

  const chooseDecision = (answer, stepIndex) => {
    if (reference) {
      setReview(current => ({
        ...(current?.route === route ? current : {}), route, answer,
        step: stepIndex ?? (current?.route === route ? current.step : route.stepIndex),
      }));
      return;
    }
    setProgress(current => {
      const next = recordAnswer(current, task, answer);
      return stepIndex === undefined ? next : { ...next, currentIndex: index, stepIndex };
    });
    const needsAttention = answer === task.decision?.exceptionOn;
    if (needsAttention && decisionAnswer !== answer && till.preference === "full") reactWithTill("concern", task.id);
    else if (decisionAnswer !== answer) setTillEvent(null);
  };

  const goBack = () => {
    if (reference) {
      if (route.fromTask) restoreHomeFocus.current = false;
      else restoreHomeFocus.current = true;
      window.history.back();
      return;
    }
    const previous = guideTasks.slice(0, index).findLast(item => !skipped.has(item.id));
    if (previous) openHelpTask(previous.id);
    else goHome();
  };

  const resumeUnresolved = (taskId) => {
    const nextIndex = guideTasks.findIndex(item => item.id === taskId);
    if (!unresolved.has(taskId) || nextIndex < 0) return;
    setProgress(current => current.currentIndex === nextIndex ? current : { ...current, currentIndex: nextIndex, stepIndex: undefined });
    openExecution();
  };

  const reset = () => {
    setProgress((current) => ({
      ...current, ...emptyProgress, mode: current.mode, stepIndex: undefined, skipped: undefined, unresolved: undefined,
    }));
    setPendingFile(null);
    setShowResetConfirm(false);
    goHome();
    if (screen === "home") requestAnimationFrame(() => homeHeading.current?.focus({ preventScroll: true }));
  };

  const requestReset = (event) => {
    resetTriggerRef.current = showProfile ? profileTriggerRef.current : event.currentTarget;
    setShowResetConfirm(true);
  };

  const installApp = async () => {
    const outcome = await install();
    if (outcome !== "accepted") return;
    setInstallMessage("Before the Rush is being added to your phone.");
    window.setTimeout(() => setInstallMessage(""), 3200);
  };

  const continueInBrowser = () => {
    markInstallGateSkipped();
    setInstallGateSkipped(true);
  };

  const storageAlert = storageWarning && (
    <div className="storage-warning" role="alert">
      This browser couldn’t save your changes. Keep this tab open to keep using them.
    </div>
  );

  const offlineNotice = offlineStatus && (
    <div className="offline-status" role="status" data-state={offlineStatus}>
      <span>{offlineStatus === "ready" ? "Offline guide ready" : offlineStatus === "preparing"
        ? "Preparing offline guide…" : "Offline setup couldn’t finish."}</span>
      {offlineStatus === "failed" && <button type="button" onClick={retryOffline}>Retry offline setup</button>}
    </div>
  );

  if (!displayName && isMobileInstallTarget() && !isStandalone && !installGateSkipped) {
    return (
      <main className="name-gate scene-surface">
        {storageAlert}
        {offlineNotice}
        <InstallCard canInstall={canInstall} install={install} onContinue={continueInBrowser} till={till} />
      </main>
    );
  }

  if (!displayName) {
    return (
      <main className="name-gate scene-surface">
        {storageAlert}
        {offlineNotice}
        <NameCard onSave={saveName} till={till} />
      </main>
    );
  }

  return (
    <div className={`shell shell--${screen}`}>
      <div className="shell__top">
        <header className="mini">
          <button type="button" onClick={goHome} className="mini__brand">
            <BrandMark />
            <span>
              <b>{APP_NAME}</b>
              <small>Store 2593</small>
              <span className="visually-hidden">Home</span>
            </span>
          </button>
          <div className="mini__actions">
            {canInstall && (
              <button type="button" className="install-button" onClick={installApp} aria-label="Install Before the Rush on this phone">
                <InstallIcon /><span>Install</span>
              </button>
            )}
            <button type="button" ref={profileTriggerRef} className="profile-button" onClick={() => setShowProfile(true)} aria-label={`Open profile and settings, currently ${displayName}`}>
              <b>{displayName.charAt(0).toUpperCase()}</b><span>{displayName}</span>
            </button>
            <div className="mode-toggle" role="group" aria-label="Guide detail mode">
              <button type="button" aria-pressed={mode === "learn"} className={mode === "learn" ? "active" : ""} onClick={() => setMode("learn")}>Learn</button>
              <button type="button" aria-pressed={mode === "quick"} className={mode === "quick" ? "active" : ""} onClick={() => setMode("quick")}>Quick</button>
            </div>
          </div>
        </header>
        {storageAlert}
        {(screen === "home" || offlineStatus === "failed") && offlineNotice}
      </div>

      <main className="content">
        <div className="visually-hidden" role="status">
          {completion && screen === "task" ? `${completion.title} checked off in the guide.` : ""}
        </div>
        {screen === "home" && (
          <HomeAtrium till={till} showTill={showTill} animate={till.preference === "full"} welcome={!completedCount}
            paused={behindDialog} helpOpen={showAskTill} tubeNote={homeNote} desk={desk} onResume={startOrResume}
            dispatchHistory={dispatchHistory} onDeskHelp={openDeskHelp} onOpenReference={openHelpTask}
            filing={pendingFile === desk.lastCheckedOff?.id ? desk.lastCheckedOff : null} onFilingShown={clearPendingFile}
            onAskTill={openAskTill} onReceiveTubeNote={receiveTubeNote} onClearTubeNote={() => setHomeNote(null)}
            queue={(nextInQueue || unresolved.size > 0) && (
              <section className="command-queue" aria-label="Opening guide queue">
                <div className="command-queue__label"><h2>Opening guide</h2><span>{queue.length} remaining</span></div>
                {nextInQueue && <button type="button" onClick={() => openHelpTask(nextInQueue.id)}>
                  <span><small>Up next</small> <strong>{nextInQueue.title}</strong></span><span aria-hidden="true">›</span>
                </button>}
                {guideTasks.filter(item => unresolved.has(item.id) && item !== continueTask).map(item => (
                  <button type="button" key={item.id} onClick={() => resumeUnresolved(item.id)}>
                    <span><small>Resume unresolved task</small> <strong>{item.title}</strong></span><span aria-hidden="true">›</span>
                  </button>
                ))}
              </section>
            )}
            progress={(
              <div className="shift-progress" role="progressbar" aria-label="Opening shift progress" data-complete={allDone || undefined}
                aria-valuenow={covered} aria-valuemax={guideTasks.length}
                aria-valuetext={progressSummary}>
                <span>Shift progress</span>
                <strong className="progress-status">{covered}/{guideTasks.length}</strong>
                <div className="shift-progress__track" aria-hidden="true"><i style={{ "--progress": percent / 100 }} /></div>
              </div>
            )}
            progressDetail={progressSummary}
            taskCard={(
              <button type="button" className="start atrium-start" onClick={startOrResume} data-resume={Boolean(resumeAction) || undefined}>
                <span className="signature-emblem-slot atrium-start__emblem">
                  <OperationalEmblem kind={continueTask.decision?.modal?.emblem ?? "clipboard"} />
                </span>
                <span className="atrium-start__copy">
                  <small><span className="visually-hidden">Open task · </span>{allDone ? "Review task" : unresolved.has(continueTask.id) ? "Resume unresolved task" : resumeAction ? `Resume step ${continueStep + 1} of ${continueTask.steps.length}` : "Next action"}</small>
                  <strong>{continueTask.title.replace(/^Start with (?:the )?/i, "")}</strong>
                  {resumeAction && <span className="atrium-start__bookmark">{resumeAction}</span>}
                </span>
                <span className="atrium-start__action" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 12h15m-6-6 6 6-6 6" />
                  </svg>
                </span>
              </button>
            )}>
            <div className="home-head">
              <h1 ref={homeHeading} tabIndex={-1}>
                {allDone ? "Morning guide complete." : <>{"Good morning, "}<em>{displayName}.</em></>}
              </h1>
              <small>{allDone ? "Checked off on this device" : "Your shift at Store 2593"}</small>
              {!showTill && <p>{allDone ? closing : completedCount ? "Pick up where you left off." : wisdom}</p>}
            </div>
          </HomeAtrium>
        )}

        {screen === "task" && (
          <TaskFocus key={reference ? `reference-${index}-${route.stepIndex}` : `active-${index}`}
            task={task} index={index} total={guideTasks.length} disposition={disposition} mode={mode}
            decisionAnswer={decisionAnswer} canComplete={canComplete} onDecisionChange={chooseDecision}
            onDoneNext={doneAndNext} onBack={goBack} till={till} tillPaused={behindDialog || reference}
            onBackToPlace={reference ? backToMyPlace : undefined} reference={reference}
            canFlag={canFlag} isMismatchHandoff={isMismatchHandoff} reviewDrawer={reviewDrawer} onFlag={markUnresolved}
            tillCue={tillEvent?.taskId === task.id ? tillEvent : null}
            targetStep={reference ? route.stepIndex : continueStep}
            activateDecision={reference} onStepViewed={rememberStep} onAskTill={openAskTill} completion={completion} />
        )}

        {screen === "complete" && (
          <section className="finish">
            <div className="finish__card">
              <header className="finish__header">
                <span className="finish__stamp signature-emblem-slot"><OperationalEmblem kind="seal" /></span>
                <h1 ref={finishHeading} tabIndex={-1}>Morning guide complete.</h1>
              </header>
              <div className="finish__copy">
                <p className="finish__record-label">Saved on this device</p>
                <dl className="finish__outcomes">
                  <div><dt>Checked off</dt><dd>{completedCount}</dd></div>
                  <div><dt>Skipped</dt><dd>{skipped.size}</dd></div>
                  <div><dt>Unresolved</dt><dd>{unresolved.size}</dd></div>
                </dl>
                <div className="finish__resolution" data-till={showTill || undefined}>
                  <p className="finish__aside"><strong>Till</strong>{skipped.size ? "The guide’s closed. I’ll leave the record on the desk." : closing}</p>
                  {showTill && <TillStage {...till} anchor="finish" cue={tillEvent} paused={behindDialog} />}
                </div>
                <div className="finish__actions">
                  <button type="button" className="primary" onClick={goHome}>Back home</button>
                  <button type="button" onClick={requestReset}>Reset today</button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {showAskTill && (
        <AskTill mode={mode} task={helpTask} answer={screen === "task" ? decisionAnswer : answers[helpTask.id]}
          stepIndex={screen === "task" ? taskStep : continueStep}
          resumeTask={continueTask} resumeStep={continueStep} allDone={allDone} showTill={showTill} initialPanel={askPanel}
          returnFocus={askTillTriggerRef} onClose={() => setAskPanel(null)}
          onResume={backToMyPlace} onOpenTask={openHelpTask} />
      )}

      {showProfile && (
        <Modal className="profile-overlay" label="Profile and settings" returnFocus={profileTriggerRef} onClose={() => setShowProfile(false)}>
          {dismiss => (
            <NameCard
              initialName={displayName}
              onSave={saveName}
              onCancel={dismiss}
              till={till}
              onTillPreferenceChange={(preference) => setProfile(current => ({ ...current, tillPreference: preference }))}
              onReset={(event) => {
                setShowProfile(false);
                requestReset(event);
              }}
            />
          )}
        </Modal>
      )}

      {showResetConfirm && (
        <ConfirmInteraction label="Reset today" title="Start over from task one?" emblem={<OperationalEmblem kind="clock" />}
          description="This clears today’s answers and progress on this device. Your name and saved phone numbers stay put."
          cancelLabel="Keep my progress" confirmLabel="Reset today"
          returnFocus={resetTriggerRef} onDismiss={() => setShowResetConfirm(false)} onConfirm={reset} />
      )}

      {installMessage && <div className="install-toast" role="status">{installMessage}</div>}
    </div>
  );
}
