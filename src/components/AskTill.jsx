import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import Modal from "./Modal";
import StoreContacts from "./StoreContacts";
import { SignatureNotice } from "./SignatureInteraction";
import { DispatchLabel } from "./TillWorld";
import { departmentForTask } from "../till/world";
import { findHelp, getAdvice, getDiagnosticAdvice, problems, stepText } from "../data/till-help";
import tillAtDesk from "../till/art/peep-work.webp";
import "./ask-till.css";

function Advice({ task, title, action, stepIndex, guidance, warning, mode, onOpenTask, exception }) {
  const emblem = task.category === "Lottery" ? "ticket" : task.category === "Cash / Safe" ? "safe" : "clipboard";
  return (
    <SignatureNotice className="ask-till__advice" tone={exception ? "exception" : "recovery"}
      emblem={emblem} title={title}>
      {warning && <strong>{warning}</strong>}
      <p>{guidance}</p>
      {mode === "learn" && task.location && <dl><div><dt>Where</dt><dd>{task.location}</dd></div></dl>}
      <button type="button" className="ask-till__action" onClick={() => onOpenTask(task.id, stepIndex)}>
        {action}<span aria-hidden="true">→</span>
      </button>
    </SignatureNotice>
  );
}

const urgentProblems = new Set(["drawer-mismatch", "lottery-variance", "eod-status", "tender-totals", "finalize-eod"]);

function Diagnostic({ problem, mode, onOpenTask }) {
  const [selection, setSelection] = useState(null);
  const advice = getDiagnosticAdvice(problem, selection);
  return (
    <div className="ask-till__diagnostic">
      {problem.question && <>
        <h4>{problem.question}</h4>
        <div className="ask-till__choices" role="group" aria-label={problem.question}>
          {problem.options.map(option => (
            <button type="button" key={option.label} aria-pressed={selection === option} onClick={() => setSelection(option)}>
              {option.label}
            </button>
          ))}
        </div>
      </>}
      <div aria-live="polite">
        <Advice {...advice} title={selection ? stepText(advice.task.steps[advice.stepIndex]) : problem.title}
          action={selection ? "Read this step" : problem.action} mode={mode}
          onOpenTask={onOpenTask} exception={urgentProblems.has(problem.taskId)} />
      </div>
    </div>
  );
}

function HelpResult({ result, onOpenTask, onTroubleshoot }) {
  const id = useId();
  return (
    <li>
      <p className="ask-till__source">{result.kind}{result.subtitle && ` · ${result.subtitle}`}</p>
      <button type="button" aria-describedby={result.excerpt ? `${id}-excerpt` : undefined}
        onClick={() => onOpenTask(result.taskId, result.stepIndex)}>
        <strong>{result.title}</strong><span aria-hidden="true">→</span>
      </button>
      {result.excerpt && <p className="ask-till__excerpt" id={`${id}-excerpt`}>{result.excerpt}</p>}
      {onTroubleshoot && result.problem && (
        <button type="button" className="ask-till__result-detail"
          aria-label={`Check what you’re seeing · ${result.title}`} onClick={() => onTroubleshoot(result.problem)}>
          Check what you’re seeing <span aria-hidden="true">→</span>
        </button>
      )}
    </li>
  );
}

function HelpResults({ results, onOpenTask, onTroubleshoot }) {
  if (!results.length) return null;
  return (
    <ul className="ask-till__results">
      {results.map(result => <HelpResult key={result.taskId} result={result} onOpenTask={onOpenTask} onTroubleshoot={onTroubleshoot} />)}
    </ul>
  );
}

export default function AskTill({ mode, task, answer, stepIndex, resumeTask, resumeStep, allDone, showTill,
  initialPanel = "menu", returnFocus, onClose, onResume, onOpenTask }) {
  const [panel, setPanel] = useState(initialPanel);
  const [query, setQuery] = useState("");
  const [description, setDescription] = useState("");
  const [selectedProblem, setSelectedProblem] = useState(null);
  const search = useRef(null);
  const menu = useRef(null);
  const panelHeading = useRef(null);
  const trouble = panel === "trouble";
  const searchText = trouble ? description : query;
  const results = useMemo(() => findHelp(searchText, { intent: trouble ? "trouble" : "lookup", taskId: task.id }),
    [searchText, trouble, task.id]);
  const isMismatchTask = task.id === "safe-deposit" || task.id === "drawer-mismatch";
  const taskProblems = problems.filter(problem => problem.taskId === task.id
    || (isMismatchTask && problem.taskId === "drawer-mismatch"));

  useLayoutEffect(() => {
    if (panel === "search") search.current?.focus();
    if (panel === "trouble" || panel === "contacts") panelHeading.current?.focus();
  }, [panel, selectedProblem]);

  const togglePanel = next => {
    setSelectedProblem(null);
    if (panel === next) {
      setPanel("menu");
      menu.current?.focus();
    } else setPanel(next);
  };
  const readCurrent = () => onOpenTask(task.id, stepIndex ?? 0);
  const fallback = searchText.trim() && !results.length && (
    <div className="ask-till__fallback">
      <button type="button" onClick={readCurrent}>Read the current instruction</button>
      <button type="button" onClick={() => togglePanel("contacts")}>Find who to call</button>
    </div>
  );
  const describeResult = () => results.length ? `${results.length} ${results.length === 1 ? "match" : "matches"}`
    : "No matches. Try a task name or a few words.";
  const defaultAdvice = (
    <Advice task={task} title="Next check" action="Open instructions" stepIndex={stepIndex ?? 0}
      guidance={getAdvice(task, stepIndex ?? 0, answer)} mode={mode} onOpenTask={onOpenTask} />
  );

  return (
    <Modal className="ask-till-overlay" labelledBy="ask-till-title" returnFocus={returnFocus} onClose={onClose}
      initialFocus={initialPanel === "trouble" ? panelHeading : undefined}>
      {dismiss => (
        <article className="ask-till">
          <header className="ask-till__header" data-till={showTill || undefined}>
            <div>
              <h2 id="ask-till-title">Ask Till</h2>
              <DispatchLabel className="ask-till__origin">{departmentForTask(task).short} guide help</DispatchLabel>
            </div>
            {showTill && <img src={tillAtDesk} alt="" width="425" height="510" />}
            <button type="button" className="ask-till__close" aria-label="Close Ask Till" onClick={dismiss} autoFocus={initialPanel === "menu"}>×</button>
          </header>
          <div className="ask-till__menu" role="group" aria-label="How can Till help?">
            <button type="button" className="ask-till__resume" ref={menu} onClick={onResume}>
              <strong>{allDone ? "Review the opening guide" : "Where was I?"}</strong>
              <small>{stepText(resumeTask.steps[resumeStep]) ?? resumeTask.title}</small>
              <span aria-hidden="true">→</span>
            </button>
            <button type="button" aria-pressed={panel === "trouble"} onClick={() => togglePanel("trouble")}>I’m stuck</button>
            <button type="button" aria-pressed={panel === "search"} onClick={() => togglePanel("search")}>Find a task</button>
            <button type="button" className="ask-till__contacts" aria-pressed={panel === "contacts"}
              onClick={() => togglePanel("contacts")}>Store contacts</button>
          </div>

          {panel === "menu" && (
            <section className="ask-till__section" aria-label="Current guide help">
              <p className="ask-till__intro">{isMismatchTask
                ? "Start with the comparison that failed."
                : "Pick up where you left off, find a guide instruction, or tell me what’s in your way."}</p>
              {isMismatchTask && taskProblems.map(problem => (
                <Advice key={problem.title} {...getDiagnosticAdvice(problem)} title={problem.title} action={problem.action}
                  mode="quick" onOpenTask={onOpenTask} exception />
              ))}
            </section>
          )}

          {trouble && (
            <section className="ask-till__section">
              <h3 ref={panelHeading} tabIndex={-1}>{selectedProblem ? selectedProblem.title : `Help with ${task.title}`}</h3>
              <label htmlFor="ask-till-problem">What are you seeing?</label>
              <input id="ask-till-problem" type="search" maxLength={160} value={description}
                placeholder="e.g. yesterday says Closed" onChange={event => { setDescription(event.target.value); setSelectedProblem(null); }} />
              {description.trim() && !selectedProblem && <>
                <p className="ask-till__status" role="status">{describeResult()}</p>
                <HelpResults results={results} onOpenTask={onOpenTask} onTroubleshoot={setSelectedProblem} />
                {fallback}
              </>}
              {selectedProblem && <Diagnostic key={selectedProblem.title} problem={selectedProblem} mode={mode} onOpenTask={onOpenTask} />}
              {!description.trim() && !selectedProblem && (
                taskProblems.length ? taskProblems.map(problem => (
                  <Diagnostic key={problem.title} problem={problem} mode={mode} onOpenTask={onOpenTask} />
                )) : defaultAdvice
              )}
            </section>
          )}

          {panel === "contacts" && (
            <section className="ask-till__section">
              <h3 ref={panelHeading} tabIndex={-1}>Store 2593 coverage</h3>
              <StoreContacts />
            </section>
          )}

          {panel === "search" && (
            <section className="ask-till__section">
              <label htmlFor="ask-till-query">Search the opening guide</label>
              <input id="ask-till-query" ref={search} type="search" maxLength={160} value={query}
                placeholder="e.g. reprint a Safe Report" onChange={event => setQuery(event.target.value)} />
              {query.trim() && <>
                <p className="ask-till__status" role="status">{describeResult()}</p>
                <HelpResults results={results} onOpenTask={onOpenTask} />
                {fallback}
              </>}
            </section>
          )}
        </article>
      )}
    </Modal>
  );
}
