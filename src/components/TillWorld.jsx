import { useId, useRef, useState } from "react";
import Modal from "./Modal";
import { InsidePhone, stations } from "./UnderGlassScene";
import { tubeNotes } from "../till/scenery";
import { workstationReply } from "../till/world";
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

function GuideFile({ desk, onResume }) {
  return (
    <section className="desk-file" aria-label={desk.finished ? "Closed guide" : "Guide file"} data-filed={desk.finished || undefined}>
      <div className="desk-file__index">
        <span>{desk.finished ? "Opening guide" : desk.department.title}</span>
        <span>{desk.finished ? "Closed" : desk.step ? `Step ${desk.stepIndex + 1} of ${desk.task.steps.length}` : "Queued"}</span>
      </div>
      <h3>{desk.finished ? "Morning guide complete" : desk.task.title}</h3>
      {desk.step && <p>{desk.step}</p>}
      {desk.needsAttention && <p className="desk-file__flag">Unresolved in the guide</p>}
      {!desk.finished && <button type="button" className="desk-file__open" onClick={onResume}>
        {desk.step ? "Resume this step" : "Open in guide"} <span aria-hidden="true">→</span>
      </button>}
    </section>
  );
}

function WorkstationLedger({ desk, variation }) {
  return (
    <>
      <RecordCount desk={desk} />
      <p className="desk-window__line"><b>Till</b> {workstationReply(desk, variation)}</p>
      <details className="desk-drawer">
        <summary>Desk drawer</summary>
        <p>{desk.department.drawerNote}</p>
      </details>
    </>
  );
}

function DispatchLine({ desk, onAsk, onResume }) {
  return (
    <section className="desk-dispatch" aria-label="Dispatch terminal">
      {desk.decisionWaiting && <>
        <p className="desk-dispatch__notice"><WorldSignal signal="attention" /> Decision waiting in {desk.task.title}.</p>
        <button type="button" className="desk-control desk-control--primary" onClick={onResume}>Resume decision step <span aria-hidden="true">→</span></button>
      </>}
      <button type="button" className="desk-control" onClick={onAsk}>Ask Till about this guide <span aria-hidden="true">→</span></button>
      {desk.decisions.length > 0 && (
        <details className="desk-drawer">
          <summary>Saved guide answers</summary>
          <ul className="desk-decision-list">
            {desk.decisions.map(entry => <li key={entry.title}>
              <span>{entry.title}</span><b>{entry.answer === "yes" ? "Yes" : "No"}{entry.exception && " · Unresolved"}</b>
            </li>)}
          </ul>
        </details>
      )}
    </section>
  );
}

const noteTime = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

function TubeNotes({ history }) {
  return (
    <section className="desk-messages" aria-label="Recent tube notes">
      <h3><WorldSignal signal={history.length ? "received" : "ready"} /> Tube notes today</h3>
      {history.length ? (
        <ul>
          {history.map(({ noteIndex, receivedAt }, position) => (
            <li key={`${receivedAt}-${position}`}>
              <time dateTime={new Date(receivedAt).toISOString()}>{noteTime.format(receivedAt)}</time>
              <p>{tubeNotes[noteIndex]}</p>
            </li>
          ))}
        </ul>
      ) : <p>Tube line idle. Delivered notes will appear here.</p>}
    </section>
  );
}

function FilingStatus({ desk, onReview }) {
  return (
    <section aria-label="Filing cabinet" className="desk-cabinet">
      <div className="desk-totals" role="group" aria-label="Guide outcomes">
        <span><b>{desk.checkedOff}</b> Checked off</span>
        <span><b>{desk.skippedTasks.length}</b> Skipped</span>
        <span data-attention={desk.unresolvedTasks.length > 0 || undefined}><b>{desk.unresolvedTasks.length}</b> Unresolved</span>
      </div>
      {desk.unresolvedTasks.length > 0 && <>
        <h3>Needs follow-up</h3>
        <ul className="desk-filing-list" aria-label="Unresolved guide checks">
          {desk.unresolvedTasks.map(task => <li key={task.id}>
            <button type="button" className="desk-record-link" onClick={() => onReview(task.id)}>{task.title} <span aria-hidden="true">→</span></button>
          </li>)}
        </ul>
      </>}
    </section>
  );
}

function FiledGuide({ desk }) {
  return (
    <section aria-label="Filed guide entries" className="desk-cabinet">
      {desk.skippedTasks.length > 0 && <>
        <h3>Skipped by a guide decision</h3>
        <ul className="desk-filing-list desk-filing-list--skipped" aria-label="Skipped guide tasks">
          {desk.skippedTasks.map(task => <li key={task.id}>{task.title}</li>)}
        </ul>
      </>}
      {desk.recentFiles.length > 0 ? <>
        <h3>Recent check-offs</h3>
        <ul className="desk-filing-list" aria-label="Recent guide check-offs">
          {desk.recentFiles.map(task => <li key={task.id}>{task.title}</li>)}
        </ul>
      </> : <p className="desk-window__line">No guide check-offs yet.</p>}
    </section>
  );
}

export function DeskWindow({ desk, light, activity, animate, variation, history, returnFocus, onClose, onResume, onAsk, onReview }) {
  const zoneId = useId();
  const scroller = useRef(null);
  const [station, setStation] = useState("desk");
  const activeStation = stations.find(item => item.id === station);
  const stationSignal = station === "dispatch" ? "dispatch" : station === "records" ? "filed" : desk.state;
  const stationStatus = station === "dispatch" ? "Pneumatic dispatch" : station === "records" ? "Guide filing cabinet" : desk.status;

  return (
    <Modal className="desk-window" label="Till’s desk" returnFocus={returnFocus} onClose={onClose}>
      {dismiss => (
        <article className="desk-window__body" data-light={light} data-desk-state={desk.state} data-station={station}>
          <header className="desk-window__header">
            <h2 aria-live="polite">{activeStation.label}</h2>
            <DispatchLabel signal={stationSignal}>{stationStatus}</DispatchLabel>
            <button type="button" aria-label="Close Till’s desk" className="desk-window__close" onClick={dismiss} autoFocus>×</button>
          </header>
          <nav className="desk-stations" aria-label="Inside the phone stations">
            {stations.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={id === station} aria-controls={zoneId} onClick={() => {
                setStation(id);
                scroller.current.scrollTop = 0;
              }}>
                <WorldSignal signal={id === station ? "received" : "ready"} /><span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="desk-window__scroller" id={zoneId} ref={scroller} role="region"
            aria-label={`${activeStation.label} details`}
            tabIndex={station === "records" && desk.unresolvedTasks.length === 0 ? 0 : undefined}>
            <div className="desk-window__ledger desk-window__ledger--controls">
              {station === "desk" && <GuideFile desk={desk} onResume={() => dismiss(onResume)} />}
              {station === "dispatch" && <DispatchLine desk={desk} onAsk={() => dismiss(onAsk)} onResume={() => dismiss(onResume)} />}
              {station === "records" && <FilingStatus desk={desk} onReview={id => dismiss(() => onReview(id))} />}
            </div>
            <div className="desk-window__scene" data-animate={animate || undefined}>
              <InsidePhone activity={activity} light={light} animate={animate} station={station} />
            </div>
            <div className="desk-window__ledger">
              {station === "desk" && <WorkstationLedger desk={desk} variation={variation} />}
              {station === "dispatch" && <TubeNotes history={history} />}
              {station === "records" && <FiledGuide desk={desk} />}
            </div>
          </div>
        </article>
      )}
    </Modal>
  );
}
