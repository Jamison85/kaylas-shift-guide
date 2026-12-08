import { useId } from "react";
import Modal from "./Modal";
import workspaceStill from "../till/art/till-workspace.webp";
import conduit from "../till/art/desk-conduit.webp";
import fittings from "../till/art/workstation-fittings.webp";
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

export function DeskConduit() {
  return (
    <div className="desk-conduit" aria-hidden="true">
      <img src={conduit} alt="" width="850" height="78" decoding="async" />
      <span />
    </div>
  );
}

export function WorkstationFittings() {
  return <img className="workstation-fittings" src={fittings} alt="" width="900" height="527" decoding="async" />;
}

export function DeskWindow({ desk, light, reply, returnFocus, onClose, onResume }) {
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
            <img className="desk-window__still" src={workspaceStill} alt="" width="720" height="1280" decoding="async" />
            <WorkstationFittings />
            <div className="desk-window__frame" />
          </div>
          <div className="desk-window__ledger">
            <DeskConduit />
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
            <p className="desk-window__line"><b>Till</b> {reply}</p>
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
