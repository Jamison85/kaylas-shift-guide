import { useId, useState } from "react";
import Modal from "./Modal";
import { InsidePhone, stations } from "./UnderGlassScene";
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

function RecordCount({ desk }) {
  return (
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
  );
}

export function DeskWindow({ desk, light, activity, animate, reply, tubeNote, returnFocus, onClose, onResume }) {
  const titleId = useId();
  const zoneId = useId();
  const [station, setStation] = useState("desk");

  return (
    <Modal className="desk-window" labelledBy={titleId} returnFocus={returnFocus} onClose={onClose}>
      {dismiss => (
        <article className="desk-window__body" data-light={light} data-desk-state={desk.state}>
          <header className="desk-window__header">
            <DispatchLabel signal={desk.state}>{desk.status}</DispatchLabel>
            <h2 id={titleId}>Till’s desk</h2>
            <button type="button" aria-label="Close Till’s desk" className="desk-window__close" onClick={dismiss} autoFocus>×</button>
          </header>
          <div className="desk-window__scene" data-animate={animate || undefined}>
            <InsidePhone activity={activity} light={light} animate={animate} station={station} />
          </div>
          <nav className="desk-stations" aria-label="Inside the phone stations">
            {stations.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={id === station} aria-controls={zoneId} onClick={() => setStation(id)}>
                <WorldSignal signal={id === station ? "received" : "ready"} />{label}
              </button>
            ))}
          </nav>
          <div className="desk-window__ledger" id={zoneId}>
            {station === "desk" && <>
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
              <RecordCount desk={desk} />
              <p className="desk-window__line"><b>Till</b> {reply}</p>
              <details className="desk-drawer">
                <summary>Desk drawer</summary>
                <p>{desk.department.drawerNote}</p>
              </details>
            </>}
            {station === "dispatch" && (
              <section className="desk-dispatch" aria-label="Dispatch terminal">
                <DispatchLabel signal={tubeNote ? "received" : "ready"}>{tubeNote ? "Last tube note" : "Tube line idle"}</DispatchLabel>
                {tubeNote && <p>{tubeNote}</p>}
                {desk.decisionWaiting && <p>Decision waiting in {desk.task.title}.</p>}
              </section>
            )}
            {station === "records" && (
              <section aria-label="Filing cabinet">
                <RecordCount desk={desk} />
                {desk.recentFiles.length > 0 ? (
                  <ul className="desk-filing-list" aria-label="Recent guide check-offs">
                    {desk.recentFiles.map(task => <li key={task.id}>{task.title}</li>)}
                  </ul>
                ) : <p className="desk-window__line">No guide check-offs yet.</p>}
              </section>
            )}
          </div>
        </article>
      )}
    </Modal>
  );
}
