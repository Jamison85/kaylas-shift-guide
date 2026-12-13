import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import atriumStill from "../till/art/till-atrium.webp";
import tubeClip from "../till/art/till-tube-note.mp4";
import noteArrival from "../till/art/till-note-arrival.webp";
import welcomeClip from "../till/art/till-welcome.mp4";
import workspaceStill from "../till/art/till-workspace.webp";
import { DeskWindow, WorldSignal } from "./TillWorld";
import { DeviceStatus, InsidePhone } from "./UnderGlassScene";

const welcomeKey = "before-rush-workspace-welcome";
const reduceMotion = "(prefers-reduced-motion: reduce)";
const scenes = {
  welcome: { src: welcomeClip },
  tube: { src: tubeClip, replyTime: 9.04 },
};
let welcomedInPage = false;

function canPlayClip() {
  return !document.hidden && navigator.onLine && !window.matchMedia(reduceMotion).matches;
}

function canPlayWelcome() {
  if (welcomedInPage || !canPlayClip()) return false;
  try { return sessionStorage.getItem(welcomeKey) !== "seen"; }
  catch { return true; }
}

function TypedNote({ text }) {
  const letters = Array.from(text);
  return (
    <p aria-label={text}>
      {letters.map((letter, index) => (
        <span className="atrium-delivery__letter" aria-hidden="true" key={index}
          style={{ "--letter-delay": `${1260 + 1580 * index / letters.length}ms` }}>
          {letter}
        </span>
      ))}
    </p>
  );
}

function AtriumKey({ engaged, buttonRef, children, ...props }) {
  const [pressing, setPressing] = useState(false);
  const releaseTimer = useRef(null);
  useEffect(() => () => window.clearTimeout(releaseTimer.current), []);

  const release = () => {
    window.clearTimeout(releaseTimer.current);
    releaseTimer.current = window.setTimeout(() => setPressing(false), 85);
  };
  const cancel = () => {
    window.clearTimeout(releaseTimer.current);
    setPressing(false);
  };

  return (
    <button type="button" className="atrium-key" ref={buttonRef}
      data-pressing={pressing || undefined} data-engaged={engaged || undefined}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        window.clearTimeout(releaseTimer.current);
        setPressing(true);
      }} onPointerUp={release} onPointerCancel={cancel}
      onPointerLeave={event => { if (event.pointerType === "mouse") cancel(); }} {...props}>
      <span className="atrium-key__face">{children}</span>
    </button>
  );
}

export default function HomeAtrium({ showTill, animate, welcome, paused, helpOpen, tubeNote, desk, onResume,
  dispatchHistory, onDeskHelp, onOpenReference,
  onAskTill, onReceiveTubeNote, onClearTubeNote, filing, onFilingShown, taskCard, progress, progressDetail, queue, children }) {
  const [phase, setPhase] = useState(() => animate && welcome && !paused && canPlayWelcome() ? "loading" : "still");
  const [clip, setClip] = useState("welcome");
  const [workspaceReached, setWorkspaceReached] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [animateArrival, setAnimateArrival] = useState(false);
  const [viewDesk, setViewDesk] = useState(false);
  const [deskVisits, setDeskVisits] = useState(0);
  const videoRef = useRef(null);
  const deskTrigger = useRef(null);
  const tubeTrigger = useRef(null);
  const pendingNote = useRef(false);
  const active = phase === "loading" || phase === "playing";
  const busy = clip !== "welcome" && (phase !== "still" || animateArrival);
  const { src, replyTime } = scenes[clip];

  const deliverReply = useCallback((arriving = false) => {
    if (!pendingNote.current) return;
    pendingNote.current = false;
    setWaiting(false);
    setAnimateArrival(arriving);
    onReceiveTubeNote();
  }, [onReceiveTubeNote]);

  const finishClip = useCallback(() => {
    videoRef.current?.pause();
    if (clip === "welcome") setWorkspaceReached(true);
    deliverReply();
    setPhase(current => current === "playing" ? "fading" : current === "loading" ? "still" : current);
  }, [clip, deliverReply]);

  const sendNote = () => {
    if (busy || pendingNote.current) return;
    if (!animate || paused || viewDesk || !canPlayClip()) {
      setAnimateArrival(false);
      onReceiveTubeNote();
      return;
    }
    videoRef.current?.pause();
    // Mount and play from the tap so mobile browsers can allow the sound.
    flushSync(() => {
      pendingNote.current = true;
      setWaiting(true);
      setClip("tube");
      setPhase("loading");
    });
    const video = videoRef.current;
    video?.play().catch(() => {
      if (videoRef.current !== video) return;
      video.muted = true;
      video.play().catch(() => {
        if (videoRef.current === video) finishClip();
      });
    });
  };

  useEffect(() => {
    if (!active && !animateArrival) return;
    if (active && clip === "welcome") {
      welcomedInPage = true;
      try { sessionStorage.setItem(welcomeKey, "seen"); } catch { /* Keep the in-page fallback. */ }
      const still = new Image();
      still.src = workspaceStill;
    }
    const motion = window.matchMedia(reduceMotion);
    const checkVisibility = () => {
      if (document.hidden || motion.matches || paused || viewDesk || !animate) {
        if (active) finishClip();
        if (animateArrival) setAnimateArrival(false);
      }
    };
    checkVisibility();
    motion.addEventListener("change", checkVisibility);
    document.addEventListener("visibilitychange", checkVisibility);
    return () => {
      motion.removeEventListener("change", checkVisibility);
      document.removeEventListener("visibilitychange", checkVisibility);
    };
  }, [active, animate, animateArrival, clip, paused, viewDesk, finishClip]);

  useEffect(() => {
    if (phase === "loading") {
      const timeout = window.setTimeout(finishClip, 4500);
      return () => window.clearTimeout(timeout);
    }
    if (phase === "fading") {
      const timeout = window.setTimeout(() => setPhase("still"), 440);
      return () => window.clearTimeout(timeout);
    }
  }, [clip, phase, finishClip]);

  const hour = new Date().getHours();
  const light = hour < 8 ? "dawn" : hour < 16 ? "day" : "evening";
  const line = helpOpen ? "dispatch" : busy ? "sending" : tubeNote ? "received" : "ready";
  const hallVisible = clip === "welcome" && active;
  const activity = line !== "ready" ? line
    : filing ? "filed" : desk.decisionWaiting ? "decision" : desk.needsAttention ? "attention" : desk.finished ? "closed" : "ready";

  useEffect(() => {
    if (!filing || line !== "ready" || hallVisible || !showTill) return;
    const timer = window.setTimeout(onFilingShown, 1650);
    return () => window.clearTimeout(timer);
  }, [filing, line, hallVisible, showTill, onFilingShown]);

  const work = (
    <div className="atrium-work">
      {showTill && children}
      {progress}
      <p className="guide-progress-detail">{progressDetail}</p>
      {taskCard}
      <AtriumKey onClick={onAskTill} engaged={helpOpen} aria-haspopup="dialog" aria-expanded={helpOpen}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 3v-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
          <path d="M8 9h8m-8 4h5" />
        </svg>
        Ask Till
      </AtriumKey>
    </div>
  );

  return (
    <section className={`home ${showTill ? "home--atrium home--cutaway" : "home--plain"}`} data-line={line}
      data-desk-state={desk.state} data-arrival={clip === "welcome" && workspaceReached && phase === "fading" ? "handoff" : undefined}>
      {showTill && work}
      <div className="atrium-window" data-welcome={clip === "welcome" ? phase : "still"}
        data-arrived={workspaceReached || undefined}
        data-light={light}
        data-readout={tubeNote && !waiting ? "on" : undefined}
        data-idle-light={animate && !paused && !viewDesk && phase === "still" && !tubeNote ? light : undefined}
        data-clip={phase !== "still" ? clip : undefined} data-clip-phase={phase}>
        {showTill && (
          <div className="atrium-media">
            <img className={`atrium-media__still${hallVisible ? "" : " atrium-media__still--workspace"}`}
              src={hallVisible ? atriumStill : workspaceStill}
              width="720" height="1280" alt="" fetchPriority="high" />
            {!hallVisible && <InsidePhone activity={activity} light={light} animate={animate} />}
            <div className="atrium-delivery" data-open={Boolean(tubeNote) || undefined}
              data-waiting={waiting || undefined}
              data-arriving={animateArrival && !waiting || undefined}>
              <div className="atrium-delivery__frame">
                <img src={noteArrival} width="612" height="1088" alt="" decoding="async" />
              </div>
              {animateArrival && (
                <div className="atrium-delivery__mechanism" aria-hidden="true">
                  <span className="atrium-delivery__piston atrium-delivery__piston--left" />
                  <span className="atrium-delivery__piston atrium-delivery__piston--right" />
                  <span className="atrium-delivery__gear atrium-delivery__gear--large" />
                  <span className="atrium-delivery__gear atrium-delivery__gear--small" />
                </div>
              )}
              {tubeNote && (
                <div className="atrium-delivery__screen" key={tubeNote} onAnimationEnd={event => {
                  if (event.target === event.currentTarget) setAnimateArrival(false);
                }}>
                  {!waiting && (
                    <div className="atrium-delivery__readout" id="home-till-reply" role="status">
                      <span><WorldSignal signal="received" /> Tube received · Till</span>
                      {animateArrival ? <TypedNote text={tubeNote} /> : <p>{tubeNote}</p>}
                    </div>
                  )}
                </div>
              )}
            </div>
            {phase !== "still" && (
              <video key={clip} ref={videoRef} src={src} aria-hidden="true" autoPlay muted={clip !== "tube"} playsInline disablePictureInPicture
                onPlaying={() => setPhase(current => current === "loading" ? "playing" : current)}
                onTimeUpdate={replyTime ? event => {
                  if (event.currentTarget.currentTime >= replyTime) deliverReply(true);
                } : undefined}
                onEnded={finishClip} onError={finishClip} />
            )}
          </div>
        )}
        {!showTill && children}
        {showTill && <DeviceStatus activity={activity} />}
        {showTill && (!tubeNote || waiting) && (
          <div className={waiting ? "atrium-transmission" : "visually-hidden"} id="home-till-reply" role="status">
            {waiting && <><WorldSignal signal="sending" /> Sending your note…</>}
          </div>
        )}
        {animateArrival ? (
          <button type="button" className="atrium-skip atrium-skip--delivery" onClick={() => {
            setAnimateArrival(false);
            finishClip();
          }}>Skip delivery</button>
        ) : phase === "playing" ? (
          <button type="button" className="atrium-skip" onClick={() => finishClip()}>Skip video</button>
        ) : tubeNote && !busy && (
          <button type="button" className="atrium-skip" aria-controls="home-till-reply" onClick={() => {
            onClearTubeNote();
            tubeTrigger.current?.focus();
          }}>Close tube note</button>
        )}
      </div>
      {!showTill && work}
      {showTill && (
        <div className="atrium-controls" role="group" aria-label="Till controls" data-line={line}>
          <AtriumKey buttonRef={deskTrigger} onClick={() => { setDeskVisits(count => count + 1); setViewDesk(true); }} aria-haspopup="dialog" aria-expanded={viewDesk}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 19h16M6 19v-5a6 6 0 0 1 12 0v5M3 8h3m12 0h3M12 3v3M5.6 4.6l2 2m10.8-2-2 2" />
            </svg>
            Visit Till
          </AtriumKey>
          <AtriumKey buttonRef={tubeTrigger} onClick={sendNote} disabled={busy} engaged={busy && clip === "tube"} aria-controls="home-till-reply">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <rect x="5" y="8" width="14" height="8" rx="4" transform="rotate(-35 12 12)" />
              <path d="m9 9 4.6 6.5M4 8l3-2m10 13 3-2" />
            </svg>
            Tube note
          </AtriumKey>
        </div>
      )}
      {queue}
      {viewDesk && showTill && <DeskWindow desk={desk} light={light} activity={activity} animate={animate}
        variation={deskVisits - 1} history={dispatchHistory} returnFocus={deskTrigger}
        onClose={() => setViewDesk(false)} onResume={() => { setViewDesk(false); onResume(); }}
        onAsk={() => { setViewDesk(false); onDeskHelp(deskTrigger.current, "trouble"); }}
        onReview={id => { setViewDesk(false); onOpenReference(id); }} />}
    </section>
  );
}
