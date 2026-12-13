import { useLayoutEffect, useRef, useState } from "react";
import Modal from "./Modal";
import StoreContacts from "./StoreContacts";
import { SignatureNotice } from "./SignatureInteraction";
import { DispatchLabel } from "./TillWorld";
import { departmentForTask } from "../till/world";
import { guideTasks } from "../data/guide";
import { findHelp, getAdvice, problems, stepText } from "../data/till-help";
import tillAtDesk from "../till/art/peep-work.webp";
import "./ask-till.css";

function Advice({ task, title, action, stepIndex, answer, mode, onOpenTask, exception }) {
  const emblem = task.category === "Lottery" ? "ticket" : task.category === "Cash / Safe" ? "safe" : "clipboard";
  return (
    <SignatureNotice className="ask-till__advice" tone={exception ? "exception" : "recovery"}
      emblem={emblem} title={title}>
      <p>{getAdvice(task, stepIndex, answer)}</p>
      {mode === "learn" && (
        <dl>
          {task.location && <div><dt>Where</dt><dd>{task.location}</dd></div>}
          <div><dt>Why</dt><dd>{task.purpose}</dd></div>
        </dl>
      )}
      <button type="button" className="ask-till__action" onClick={() => onOpenTask(task.id, stepIndex)}>
        {action}<span aria-hidden="true">→</span>
      </button>
    </SignatureNotice>
  );
}

export default function AskTill({ mode, task, answer, stepIndex, resumeTask, resumeStep, allDone, showTill,
  returnFocus, onClose, onResume, onOpenTask }) {
  const [panel, setPanel] = useState("menu");
  const [query, setQuery] = useState("");
  const search = useRef(null);
  const menu = useRef(null);
  const panelHeading = useRef(null);
  const results = panel === "search" ? findHelp(query) : [];
  const isMismatchTask = task.id === "safe-deposit" || task.id === "drawer-mismatch";
  const taskProblems = problems.filter(problem => problem.taskId === task.id
    || (isMismatchTask && problem.taskId === "drawer-mismatch"));

  useLayoutEffect(() => {
    if (panel === "search") search.current?.focus();
    if (panel === "trouble" || panel === "contacts") panelHeading.current?.focus();
  }, [panel]);

  const showMenu = () => {
    setPanel("menu");
    menu.current?.focus();
  };
  const renderProblem = (problem) => (
    <Advice key={problem.taskId} task={guideTasks.find(item => item.id === problem.taskId)}
      title={problem.title} action={problem.action} stepIndex={problem.stepIndex} answer={problem.decision}
      mode={panel === "menu" ? "quick" : mode} onOpenTask={onOpenTask} exception={problem.taskId !== "register-two"} />
  );

  return (
    <Modal className="ask-till-overlay" labelledBy="ask-till-title" returnFocus={returnFocus} onClose={onClose}>
      {dismiss => (
        <article className="ask-till">
          <header className="ask-till__header" data-till={showTill || undefined}>
            <div>
              <DispatchLabel className="ask-till__origin">Dispatch · {departmentForTask(task).short}</DispatchLabel>
              <h2 id="ask-till-title">Ask Till</h2>
            </div>
            {showTill && <img src={tillAtDesk} alt="" width="425" height="510" />}
            <button type="button" className="ask-till__close" aria-label="Close Ask Till" onClick={dismiss} autoFocus>×</button>
          </header>
          <div className="ask-till__menu" role="group" aria-label="How can Till help?">
            <button type="button" className="ask-till__resume" ref={menu} onClick={onResume}>
              <strong>{allDone ? "Review the opening guide" : "Where was I?"}</strong>
              <small>{stepText(resumeTask.steps[resumeStep]) ?? resumeTask.title}</small>
              <span aria-hidden="true">→</span>
            </button>
            <button type="button" aria-pressed={panel === "trouble"}
              onClick={panel === "trouble" ? showMenu : () => setPanel("trouble")}>I’m stuck</button>
            <button type="button" aria-pressed={panel === "search"}
              onClick={panel === "search" ? showMenu : () => setPanel("search")}>Find a task</button>
            <button type="button" className="ask-till__contacts" aria-pressed={panel === "contacts"}
              onClick={panel === "contacts" ? showMenu : () => setPanel("contacts")}>Store contacts</button>
          </div>
          {panel === "menu" && isMismatchTask && taskProblems.map(renderProblem)}
          {panel === "trouble" && (
            <section className="ask-till__section">
              <h3 ref={panelHeading} tabIndex={-1}>Help with {task.title}</h3>
              {taskProblems.length ? taskProblems.map(renderProblem) : (
                <Advice task={task} title="Next check" action="Open instructions" stepIndex={stepIndex ?? 0}
                  answer={answer} mode={mode} onOpenTask={onOpenTask} />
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
              <input id="ask-till-query" ref={search} type="search" value={query}
                placeholder="e.g. missing safe report" onChange={event => setQuery(event.target.value)} />
              {query.trim() && (
                <>
                  <p className="ask-till__status" role="status">
                    {results.length ? `${results.length} ${results.length === 1 ? "match" : "matches"}` : "No matches. Try a task name or a few words."}
                  </p>
                  <ul className="ask-till__results">
                    {results.map(result => (
                      <li key={`${result.taskId}-${result.title}`}>
                        <button type="button" onClick={() => onOpenTask(result.taskId, result.stepIndex)}>
                          <strong>{result.title}</strong>
                          {result.subtitle && <small>{result.subtitle}</small>}
                          <span aria-hidden="true">→</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          )}
        </article>
      )}
    </Modal>
  );
}
