import { useId } from "react";
import Modal from "./Modal";
import workspaceStill from "../till/art/till-workspace.webp";
import "./till-world.css";

export function WorldSignal({ signal = "ready" }) {
  return <span className="world-signal" data-signal={signal} aria-hidden="true"><i /></span>;
}

export function DispatchLabel({ children, signal = "dispatch", className = "" }) {
  return (
    <p className={`world-dispatch ${className}`}><WorldSignal signal={signal} /><span>{children}</span></p>
  );
}

export function StationLabel({ department, signal }) {
  return (
    <span className="world-station" data-station={department.id}>
      <WorldSignal signal={signal} />
      {department.short}
    </span>
  );
}

export function DeskPeek({ desk, onOpen }) {
  return (
    <button type="button" className="desk-peek" data-desk-state={desk.state} onClick={onOpen} aria-haspopup="dialog">
      <span className="desk-peek__lens">
        <img src={workspaceStill} alt="" width="720" height="1280" decoding="async" />
      </span>
      <span className="desk-peek__label">
        <strong>Till’s desk</strong>
        <small><WorldSignal signal={desk.state} />{desk.status}</small>
      </span>
      <span className="desk-peek__arrow" aria-hidden="true">›</span>
    </button>
  );
}

export function DeskWindow({ desk, light, returnFocus, onClose, onResume }) {
  const titleId = useId();

  return (
    <Modal className="desk-window" labelledBy={titleId} returnFocus={returnFocus} onClose={onClose}>
      {dismiss => (
        <article className="desk-window__body" data-light={light} data-desk-state={desk.state}>
          <header className="desk-window__header">
            <DispatchLabel signal={desk.state}>{desk.status}</DispatchLabel>
            <h2 id={titleId}>Till’s desk</h2>
            <button type="button" aria-label="Close Till’s desk" className="desk-window__close" onClick={dismiss} autoFocus>×</button>
          </header>
          <div className="desk-window__scene" aria-hidden="true">
            <img src={workspaceStill} alt="" width="720" height="1280" decoding="async" />
            <div className="desk-window__frame" />
          </div>
          <div className="desk-window__ledger">
            <section className="desk-file" aria-label={desk.finished ? "Closed guide" : "Guide file"} data-filed={desk.finished || undefined}>
              <div className="desk-file__index">
                <span>{desk.finished ? "Opening guide" : desk.department.title}</span>
                <span>{desk.finished ? "Closed" : desk.step ? "Bookmarked" : "Queued"}</span>
              </div>
              <h3>{desk.finished ? "Morning guide complete" : desk.task.title}</h3>
              {desk.step && <p>{desk.step}</p>}
              {!desk.finished && <button type="button" className="desk-file__open" onClick={() => dismiss(onResume)}>
                {desk.step ? "Resume this step" : "Open in guide"} <span aria-hidden="true">→</span>
              </button>}
            </section>
            <section className="desk-records" aria-label="Guide records">
              <span className="desk-records__tray" aria-hidden="true">
                {Array.from({ length: Math.min(3, desk.checkedOff) }, (_, index) => (
                  <i key={index} style={{ "--file-offset": index }} />
                ))}
              </span>
              <div>
                <h3>{desk.checkedOff} checked off in the guide</h3>
                {desk.lastCheckedOff && <p>Last checked off · {desk.lastCheckedOff.title}</p>}
              </div>
            </section>
            <details className="desk-drawer">
              <summary>Desk drawer</summary>
              <p>{desk.department.drawerNote}</p>
            </details>
          </div>
        </article>
      )}
    </Modal>
  );
}
