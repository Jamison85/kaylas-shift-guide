import { useLayoutEffect, useRef, useState } from "react";
import DecisionModal from "./DecisionModal";
import { FieldNote, OperationalEmblem, SignatureNotice } from "./SignatureInteraction";
import { StationLabel } from "./TillWorld";
import { departmentForTask } from "../till/world";
import Modal from "./Modal";
import TillStage from "./TillStage";
import { contacts } from "../data/guide";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { taskTillSpot, workContext } from "../till/director";

function Decision({ decision, answer, onChange, decisionRef }) {
  const steps = answer === "yes" ? decision.yesSteps : decision.noSteps;

  return (
    <section className="decision" ref={decisionRef} tabIndex={-1} aria-label={decision.question}>
      <header className="decision-heading">
        {decision.emblem && <span className="signature-emblem-slot"><OperationalEmblem kind={decision.emblem} /></span>}
        <div><div className="decision-kicker">Decision point</div><strong>{decision.question}</strong></div>
      </header>
      <div className="decision-buttons">
        <button type="button" className={answer === "no" ? "selected" : ""} aria-pressed={answer === "no"} onClick={() => onChange("no")}>No</button>
        <button type="button" className={answer === "yes" ? "selected" : ""} aria-pressed={answer === "yes"} onClick={() => onChange("yes")}>Yes</button>
      </div>
      {answer && (
        <div className="bubble" role="status" data-exception={answer === decision.exceptionOn || undefined}>
          <b>{answer === "yes" ? decision.yesTitle : decision.noTitle}</b>
          <p>{answer === "yes" ? decision.yesText : decision.noText}</p>
          {Array.isArray(steps) && steps.length > 0 && (
            <ol className="decision-steps">
              {steps.map((step, stepIndex) => (
                <li key={`${answer}-${stepIndex}`}><span>{stepIndex + 1}</span><p>{step}</p></li>
              ))}
            </ol>
          )}
        </div>
      )}
    </section>
  );
}

const callableContactIds = new Set(["jamo", "store-manager"]);
const phoneDigits = (value = "") => value.replace(/\D/g, "");
const phoneHref = (value = "") => `${value.trim().startsWith("+") ? "+" : ""}${phoneDigits(value)}`;

function legacyPhoneNumbers() {
  try {
    const saved = window.localStorage.getItem("kayla-guide-contact-numbers");
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function normalizeNumbers(value) {
  return Object.fromEntries(Object.entries(value || {}).filter(([, number]) => typeof number === "string"));
}

function Contacts({ ids = [] }) {
  const [phoneNumbers, setPhoneNumbers] = useLocalStorage("before-rush-contact-numbers", legacyPhoneNumbers, normalizeNumbers);
  const [editingId, setEditingId] = useState(null);
  const [draftNumber, setDraftNumber] = useState("");
  const pairedIds = [...new Set(ids)];
  const jamoIndex = pairedIds.indexOf("jamo");
  if (jamoIndex !== -1 && !pairedIds.includes("store-manager")) pairedIds.splice(jamoIndex + 1, 0, "store-manager");
  const unique = pairedIds.map((id) => [id, contacts[id]]).filter(([, contact]) => contact);

  const startEditing = (id) => {
    setDraftNumber(phoneNumbers?.[id] || "");
    setEditingId(id);
  };

  const saveNumber = (event, id) => {
    event.preventDefault();
    if (phoneDigits(draftNumber).length < 7) return;
    setPhoneNumbers((current) => ({ ...(current || {}), [id]: draftNumber.trim() }));
    setEditingId(null);
  };

  const removeNumber = (id) => {
    setPhoneNumbers((current) => {
      const next = { ...(current || {}) };
      delete next[id];
      return next;
    });
    setEditingId(null);
    setDraftNumber("");
  };

  if (!unique.length) return null;
  return (
    <section className="contacts">
      <small>If you need help</small>
      <div>
        {unique.map(([id, contact]) => (
          <details key={id}>
            <summary>{contact.name}</summary>
            <section>
              <b>{contact.role}</b><p>{contact.text}</p>
              {callableContactIds.has(id) && (
                <div className="contact-phone">
                  {phoneNumbers?.[id] && editingId !== id && (
                    <>
                      <a className="contact-call" href={`tel:${phoneHref(phoneNumbers[id])}`}>
                        <span>Call {contact.name}</span><small>{phoneNumbers[id]}</small>
                      </a>
                      <button type="button" className="contact-edit" onClick={() => startEditing(id)}>Change number</button>
                    </>
                  )}

                  {!phoneNumbers?.[id] && editingId !== id && (
                    <button type="button" className="contact-add" onClick={() => startEditing(id)}>Add {contact.name}&apos;s number</button>
                  )}

                  {editingId === id && (
                    <form onSubmit={(event) => saveNumber(event, id)}>
                      <label htmlFor={`contact-number-${id}`}>{phoneNumbers?.[id] ? `Change ${contact.name}’s number` : `Add ${contact.name}’s number`}</label>
                      <input id={`contact-number-${id}`} type="tel" inputMode="tel" autoComplete="tel" placeholder="(555) 555-0123" value={draftNumber} onChange={(event) => setDraftNumber(event.target.value)} autoFocus />
                      <div>
                        <button type="submit" disabled={phoneDigits(draftNumber).length < 7}>Save number</button>
                        <button type="button" onClick={() => setEditingId(null)}>Cancel</button>
                        {phoneNumbers?.[id] && <button type="button" className="contact-remove" onClick={() => removeNumber(id)}>Remove</button>}
                      </div>
                      <small>Saved only on this device. It is not added to the public app code.</small>
                    </form>
                  )}
                </div>
              )}
            </section>
          </details>
        ))}
      </div>
    </section>
  );
}

function focusGuideStep(scroller, stepsHeading, step) {
  const { top } = step.closest("li").getBoundingClientRect();
  scroller.scrollTop += top - scroller.getBoundingClientRect().top - stepsHeading.offsetHeight;
  step.focus({ preventScroll: true });
}

function normalizedStep(step, index) {
  return typeof step === "object" && step !== null ? step : { title: `Step ${index + 1}`, detail: step };
}

function HelpDetails({ task, decisionAnswer, step }) {
  const decisionText = decisionAnswer && task.decision?.[`${decisionAnswer}Text`];
  const decisionSteps = decisionAnswer && task.decision?.[`${decisionAnswer}Steps`];
  const next = step || normalizedStep(task.steps[0], 0);
  const escalation = task.steps.find(action => /^escalate\b/i.test(action?.title))?.detail;
  return (
    <dl className="till-help-details">
      {task.location && <div><dt>Where</dt><dd>{task.location}</dd></div>}
      {decisionText ? (
        <div>
          <dt>{task.decision[`${decisionAnswer}Title`]}</dt>
          <dd>{decisionText}
            {decisionSteps?.length > 0 && <ol>{decisionSteps.map(action => <li key={action}>{action}</li>)}</ol>}
          </dd>
        </div>
      ) : <div><dt>{step ? "What to do" : "Start here"}</dt><dd>{next.detail}</dd></div>}
      {task.check && <div><dt>Before you move on</dt><dd>{task.check}</dd></div>}
      {escalation && escalation !== next.detail && <div><dt>Escalation</dt><dd>{escalation}</dd></div>}
    </dl>
  );
}

export default function TaskFocus({ task, index, total, disposition, mode, decisionAnswer, canComplete, onDecisionChange,
  onDoneNext, onBack, onBackToPlace, reference, canFlag, isMismatchHandoff, reviewDrawer, onFlag, till, tillPaused, tillCue, targetStep, activateDecision, onStepViewed, onAskTill, completion }) {
  const taskPercent = Math.round(((index + 1) / total) * 100);
  const [selectedStep, setSelectedStep] = useState(targetStep);
  const [entryStep] = useState(targetStep);
  const [detailOpen, setDetailOpen] = useState(true);
  const [explanation, setExplanation] = useState(null);
  const [spokenTask, setSpokenTask] = useState(null);
  const [inPlaceCue, setInPlaceCue] = useState(null);
  const [decisionOpen, setDecisionOpen] = useState(false);
  const explanationTrigger = useRef(null);
  const decisionTrigger = useRef(null);
  const pendingFocus = useRef(null);
  const heading = useRef(null);
  const taskScroll = useRef(null);
  const stepsHeading = useRef(null);
  const decisionRef = useRef(null);
  const steps = task.steps.map(normalizedStep);
  const activeStep = selectedStep ?? 0;
  const canAdvance = activeStep < steps.length - 1;
  const currentInstruction = steps[activeStep];
  const modal = task.decision?.modal;
  const resultIndex = task.steps.findIndex(step => step.decisionAction === "result");
  const branchSteps = decisionAnswer && task.decision?.[`${decisionAnswer}Steps`];
  const branchException = decisionAnswer && decisionAnswer === task.decision?.exceptionOn;
  const department = departmentForTask(task);
  const needsAttention = currentInstruction?.notice?.tone === "timing"
    || (currentInstruction?.decisionAction === "open" && (!decisionAnswer || branchException));
  const work = workContext(task);
  const showTill = till.preference !== "off" && (mode === "learn" || tillCue?.kind === "milestone");
  const spot = taskTillSpot(task, work, till.preference, mode);
  const atIntro = showTill && spot !== "check";
  const atCheck = showTill && spot === "check";
  const arrivalCue = work === "critical" && tillCue?.kind === "milestone"
    ? { ...tillCue, kind: "acknowledgement" }
    : tillCue;
  const cue = inPlaceCue?.taskId === task.id ? inPlaceCue : arrivalCue;
  const talking = spokenTask === task.id;
  const reply = currentInstruction?.decisionAction && task.decision
    ? task.decision[`${decisionAnswer}Text`] ?? task.decision.question
    : (selectedStep !== undefined ? currentInstruction?.more ?? currentInstruction?.detail : currentInstruction?.more) ?? task.purpose;
  const displayTitle = task.title.replace(/^Start with (?:the )?/i, "");
  const thingsLabel = `${steps.length} ${steps.length === 1 ? "step" : "steps"}`;
  const whyLabel = index === 0 ? "Ask Till why this comes first" : "Ask Till why this matters";
  const exception = branchException && !isMismatchHandoff;
  const needsAnswer = Boolean(task.decision && !decisionAnswer);
  const canMarkUnresolved = !reference && canFlag && disposition !== "Unresolved";
  const [entryDecision] = useState(() => activateDecision && !decisionAnswer);

  useLayoutEffect(() => {
    taskScroll.current.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: "auto" });
    const step = taskScroll.current.querySelector(`[data-guide-step="${entryStep}"]`);
    if (step) focusGuideStep(taskScroll.current, stepsHeading.current, step);
    else heading.current?.focus({ preventScroll: true });
    if (entryDecision && step && task.steps[entryStep]?.decisionAction === "open") {
      decisionTrigger.current = step;
      setDecisionOpen(true);
    }
  }, [task, entryStep, entryDecision]);

  useLayoutEffect(() => {
    if (decisionOpen || pendingFocus.current === null) return;
    const step = taskScroll.current.querySelector(`[data-guide-step="${pendingFocus.current}"]`);
    pendingFocus.current = null;
    if (step) focusGuideStep(taskScroll.current, stepsHeading.current, step);
  }, [decisionOpen, selectedStep, detailOpen]);

  const openExplanation = (trigger, label, title, body, step = null) => {
    explanationTrigger.current = trigger;
    setExplanation({ label, title, body, step, key: Symbol("help") });
  };

  const talkToTill = () => {
    setSpokenTask(talking ? null : task.id);
    setInPlaceCue({ kind: "talk", key: Symbol("talk"), taskId: task.id });
  };

  const openDecision = (trigger) => {
    decisionTrigger.current = trigger;
    setDecisionOpen(true);
  };

  const continueDecision = (answer) => {
    const next = resultIndex === -1 ? steps.findIndex(step => step.decisionAction === "open") : resultIndex;
    pendingFocus.current = next;
    onDecisionChange(answer, next);
    setSelectedStep(next);
    setDetailOpen(true);
    setDecisionOpen(false);
  };

  const selectStep = (stepIndex, trigger, openDetail) => {
    const step = steps[stepIndex];
    const opensDecision = step.decisionAction === "open" && !decisionAnswer;
    setSelectedStep(stepIndex);
    setDetailOpen(openDetail || opensDecision);
    onStepViewed(stepIndex);
    if (opensDecision) openDecision(trigger);
    else if (openDetail && showTill && work !== "critical" && till.preference === "full") {
      setInPlaceCue({ kind: "detail", key: Symbol("detail"), taskId: task.id });
    }
  };

  const advanceStep = (stepIndex) => {
    const nextIndex = stepIndex + 1;
    const next = taskScroll.current.querySelector(`[data-guide-step="${nextIndex}"]`);
    if (!next) return;
    if (steps[nextIndex].decisionAction === "open" && !decisionAnswer) next.focus({ preventScroll: true });
    pendingFocus.current = nextIndex;
    selectStep(nextIndex, next, true);
  };

  const tillStage = showTill && (
    <TillStage {...till} anchor="task" taskId={task.id} work={work} cue={cue} spot={spot}
      paused={tillPaused || Boolean(explanation) || decisionOpen} onTalk={talkToTill} talking={talking} replyId="task-till-reply" />
  );
  const tillReply = showTill && (
    <div id="task-till-reply" role="status">
      {talking && <p className="task-till-reply"><strong>Till</strong>{reply}</p>}
    </div>
  );

  const supportBeforeSteps = mode === "learn" || atIntro;
  const taskSupport = (
    <div className={`task-support ${atIntro ? "task-support--with-till" : ""}`}>
      <div className="task-intro__support" data-till-surface={atIntro ? spot : undefined}>
        <div className="task-intro__context">
          {task.location && mode === "learn" && (
            <div className="task-location-line">
              <span>Location</span>
              <p>{task.location}</p>
            </div>
          )}
          <button
            type="button"
            className="task-why-link"
            onClick={(event) => openExplanation(event.currentTarget, index === 0 ? "Till explains why this comes first" : "Till explains why this matters", displayTitle, task.purpose, currentInstruction)}
          >
            {whyLabel}<span aria-hidden="true">→</span>
          </button>
        </div>
        {atIntro && tillStage}
      </div>
      {atIntro && tillReply}
    </div>
  );

  return (
    <section className="task-focus">
      <article className="task-card" ref={taskScroll} data-mode={mode}>
        <section className="task-intro">
          <div className="task-intro__copy" data-advanced={Boolean(completion) || undefined}>
            <div className="task-intro__index">
              <span>Task {String(index + 1).padStart(2, "0")} <span className="task-intro__total">/ {total}</span></span>
              <div className="task-progress" aria-hidden="true"><span style={{ "--task-position": taskPercent / 100 }} /></div>
              <StationLabel department={department} signal={needsAttention ? "attention" : "ready"} />
              {disposition && <span className="task-state" data-disposition={disposition}>{disposition}</span>}
              {reference && <span className="task-state task-state--reviewed">Reviewed</span>}
            </div>
            <h1 ref={heading} tabIndex={-1}>{displayTitle.replace(/\bRegister 2\b/g, "Register\u00a02")}</h1>
            {mode === "learn" && <p className="task-intro__summary">{task.short}</p>}
            {reference && <p className="task-intro__summary">Reference view · Your active step is held.</p>}
          </div>
          {completion && (
            <SignatureNotice key={completion.id} className="task-handoff" tone="completion" emblem="seal"
              label="Guide check-off saved" title={completion.title} headingAs="h2" />
          )}

          {supportBeforeSteps && taskSupport}
        </section>

        {!reference && disposition === "Unresolved" && (
          <SignatureNotice tone="exception" className="task-unresolved" title="Unresolved in this guide" headingAs="h2">
            <p>{isMismatchHandoff ? "The mismatch check is available below."
              : "This task stays open on your device until you check it off."}</p>
          </SignatureNotice>
        )}

        <div className="steps-heading" ref={stepsHeading}>
          <h2>{mode === "learn" ? "Do these in order" : "Quick checklist"}</h2>
          <span>{mode === "learn" ? `Step ${activeStep + 1} of ${steps.length}` : thingsLabel}</span>
        </div>

        <ol className={`steps ${mode === "learn" ? "steps--detailed" : "steps--quick"}`}>
          {steps.map((step, stepIndex) => {
            const isDecisionStep = step.decisionAction === "open";
            const hasDecisionResult = isDecisionStep && resultIndex === -1 && Boolean(branchSteps);
            const isCurrent = activeStep === stepIndex;
            const isExpanded = isCurrent && detailOpen;
            const detailsId = `step-${task.id}-${stepIndex}`;
            return (
              <li key={`${task.id}-${stepIndex}`} className={isExpanded ? "is-expanded" : ""}>
                <button
                  type="button"
                  className={mode === "learn" ? "step-toggle" : "quick-step-row"}
                  data-guide-step={stepIndex}
                  aria-haspopup={isDecisionStep && !decisionAnswer ? "dialog" : undefined}
                  aria-current={isCurrent ? "step" : undefined}
                  aria-expanded={isExpanded}
                  aria-controls={isExpanded ? detailsId : undefined}
                  onClick={(event) => selectStep(stepIndex, event.currentTarget, !isExpanded)}
                >
                  <b>{stepIndex + 1}</b>
                  <strong>{step.title}</strong>
                  <i aria-hidden="true">{isDecisionStep && !decisionAnswer ? "↗" : isExpanded ? "−" : "+"}</i>
                </button>
                {isExpanded && (
                  <div className="step-detail" id={detailsId}>
                    {hasDecisionResult ? (
                      <SignatureNotice tone={branchException ? "exception" : "transition"}
                        emblem={modal.emblem} title={task.decision[`${decisionAnswer}Title`]}>
                        {branchException && <p>{task.decision[`${decisionAnswer}Text`]}</p>}
                        <ol>{branchSteps.map(instruction => <li key={instruction}>{instruction}</li>)}</ol>
                      </SignatureNotice>
                    ) : step.decisionAction === "finish" && branchSteps ? (
                      <ol className="inspection-finish">{branchSteps.slice(1).map(instruction => <li key={instruction}>{instruction}</li>)}</ol>
                    ) : step.notice ? (
                      <SignatureNotice {...step.notice}><p>{step.detail}</p></SignatureNotice>
                    ) : <p>{step.detail}</p>}
                    {step.decisionAction === "result" && branchSteps && (
                      <p className="inspection-result"><strong>{branchSteps[0]}</strong></p>
                    )}
                    {step.more && (step.requiredContext
                      ? <p className="quick-step-context">{step.more}</p>
                      : mode === "learn" && <FieldNote category={task.category}>{step.more}</FieldNote>)}
                  </div>
                )}
                {isDecisionStep && decisionAnswer && (
                  <div className="inspection-choice">
                    <span>{modal[`${decisionAnswer}Label`]}</span>
                    <button type="button" aria-haspopup="dialog" onClick={event => openDecision(event.currentTarget)}>Change answer</button>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {!supportBeforeSteps && taskSupport}

        {task.decision && !modal && <Decision decision={task.decision} decisionRef={decisionRef} answer={decisionAnswer} onChange={onDecisionChange} />}

        {task.check && (
          <section className={`move-on-check${atCheck ? " move-on-check--with-till" : ""}`}>
            {atCheck ? (
              <>
                <div className="move-on-check__scene">
                  <div><small>Before you move on</small><p>{task.check}</p></div>
                  {tillStage}
                </div>
                {tillReply}
              </>
            ) : <><small>Before you move on</small><p>{task.check}</p></>}
          </section>
        )}

        {task.tip && mode === "learn" && <FieldNote category={task.category} title={task.category}>{task.tip}</FieldNote>}
        <Contacts ids={task.contacts} />

      </article>

      <footer className="guided-footer">
        {(canAdvance || (!reference && needsAnswer) || canMarkUnresolved) && (
          <div className="guided-tools">
            {canAdvance && (
              <button type="button" className="guide-next-step" onClick={() => advanceStep(activeStep)}>
                Next step <span aria-hidden="true">↓</span>
              </button>
            )}
            {!reference && needsAnswer && <button type="button" className="decision-jump" aria-haspopup={modal ? "dialog" : undefined} onClick={(event) => {
              if (modal) openDecision(event.currentTarget);
              else {
                decisionRef.current?.focus({ preventScroll: true });
                decisionRef.current?.scrollIntoView({ block: "start" });
              }
            }}>Answer Yes or No to continue <span aria-hidden="true">↗</span></button>}
            {canMarkUnresolved && (
              <button type="button" className="guide-unresolved" onClick={() => { onFlag(); heading.current?.focus(); }}>Keep unresolved</button>
            )}
          </div>
        )}
        {onBack && <button type="button" className="guided-back" onClick={onBack}>← Back</button>}
        <button type="button" className="guided-ask" aria-haspopup="dialog" onClick={onAskTill}>Ask Till</button>
        {reference ? (
          <button type="button" className="primary done-next" onClick={onBackToPlace}>Back to my place</button>
        ) : exception ? (
          <div className="guide-open-state">
            <strong>Unresolved</strong>
            <span>Change your answer if the result changes.</span>
          </div>
        ) : (
          <button type="button" className="primary done-next" disabled={!canComplete && !isMismatchHandoff} onClick={onDoneNext}>
            {reviewDrawer ? "Review mismatch check" : isMismatchHandoff ? "Open mismatch check" : "Check off in guide"}
          </button>
        )}
      </footer>

      {decisionOpen && modal && (
        <DecisionModal
          label={modal.label} question={task.decision.question} emblem={<OperationalEmblem kind={modal.emblem} />}
          options={[
            { value: "no", label: "No", description: modal.noDescription ?? "Choose Not Applicable", icon: <i className="decision-dash" />,
              guidance: { title: task.decision.noTitle, steps: task.decision.noSteps,
                text: task.decision.exceptionOn === "no" ? task.decision.noText : undefined } },
            { value: "yes", label: "Yes", description: modal.yesDescription, icon: <i className="decision-check" />,
              guidance: { title: task.decision.yesTitle, steps: task.decision.yesSteps } },
          ]}
          value={decisionAnswer} onContinue={continueDecision} onDismiss={() => setDecisionOpen(false)} returnFocus={decisionTrigger} />
      )}

      {explanation && (
        <Modal className="panel-zoom" label={explanation.label} returnFocus={explanationTrigger} onClose={() => setExplanation(null)}>
          {dismiss => (
            <article className="explanation-card" onClick={(event) => event.stopPropagation()}>
              <div className={`explanation-head ${till.preference === "off" ? "" : "explanation-head--with-till"}`}
                data-till-surface={till.preference !== "off" ? "help" : undefined}>
                <div><small>{explanation.label}</small><h2>{explanation.title}</h2></div>
                <TillStage {...till} anchor="help" work={work}
                  cue={{ kind: work === "critical" ? "seriousHelp" : "help", key: explanation.key }} />
              </div>
              <p>{explanation.body}</p>
              <HelpDetails task={task} decisionAnswer={decisionAnswer} step={explanation.step} />
              <button type="button" onClick={dismiss} autoFocus>Got it, Till</button>
            </article>
          )}
        </Modal>
      )}
    </section>
  );
}
