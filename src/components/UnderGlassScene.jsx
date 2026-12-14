import { useState } from "react";
import interior from "../till/art/phone-interior.webp";
import till from "../till/art/poster.webp";

export const stations = [
  { id: "desk", label: "Workstation" },
  { id: "dispatch", label: "Dispatch" },
  { id: "records", label: "Records" },
];

export function InsidePhone({ activity = "ready", light, animate, station }) {
  const [plateMissing, setPlateMissing] = useState(false);
  const [plateLoaded, setPlateLoaded] = useState(false);
  const [tillState, setTillState] = useState("loading");
  return (
    <div className="inside-phone" data-activity={activity} data-light={light}
      data-camera={station} data-animate={animate || undefined} aria-hidden="true">
      <div className="inside-phone__art" data-fallback={plateMissing || undefined} data-loaded={plateLoaded || undefined}
        data-resident={tillState === "ready" || undefined}>
        {!plateMissing && <img className="inside-phone__plate" src={interior} alt="" width="1000" height="1250" decoding="async" onLoad={() => setPlateLoaded(true)} onError={() => setPlateMissing(true)} />}
        {tillState !== "missing" && !plateMissing && <img className="inside-phone__till" src={till} alt="" width="240" height="650"
          decoding="async" onLoad={() => setTillState("ready")} onError={() => setTillState("missing")} />}
        <i className="inside-phone__foreground inside-phone__foreground--desk" />
        <i className="inside-phone__lamp inside-phone__lamp--desk" />
        <i className="inside-phone__lamp inside-phone__lamp--dispatch" />
        <i className="inside-phone__lamp inside-phone__lamp--records" />
        <i className="inside-phone__lamp inside-phone__lamp--engine" />
        <i className="inside-phone__capsule" />
        <i className="inside-phone__file" />
        <i className="inside-phone__foreground inside-phone__foreground--glass" />
        <i className="inside-phone__junction inside-phone__junction--control" />
        <i className="inside-phone__junction inside-phone__junction--receiver" />
        <i className="inside-phone__junction inside-phone__junction--hub" />
      </div>
    </div>
  );
}

const activityLabels = {
  ready: "Workstation ready",
  decision: "Decision on the desk",
  attention: "Guide check unresolved",
  dispatch: "Ask Till line open",
  sending: "Tube in transit",
  received: "Tube note delivered",
  filed: "Filed in the guide",
  closed: "Guide complete",
};

export function DeviceStatus({ activity }) {
  return (
    <div className="device-status">
      <span>Inside your phone</span>
      <span className="device-status__activity" data-activity={activity} aria-live="polite">
        <i aria-hidden="true" />{activityLabels[activity]}
      </span>
    </div>
  );
}
