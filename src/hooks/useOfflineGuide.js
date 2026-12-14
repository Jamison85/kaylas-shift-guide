import { useCallback, useEffect, useState } from "react";

const workerPath = `${import.meta.env.BASE_URL}sw.js`;

export function useOfflineGuide() {
  const supported = import.meta.env.PROD && "serviceWorker" in navigator;
  const [status, setStatus] = useState(supported ? "preparing" : null);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt(value => value + 1), []);

  useEffect(() => {
    if (!supported) return;
    let disposed = false;
    let registration;
    let worker;
    const serviceWorker = navigator.serviceWorker;
    const update = () => {
      if (disposed) return;
      if (registration?.active?.state === "activated" || serviceWorker.controller) setStatus("ready");
      else if (worker?.state === "redundant") setStatus("failed");
    };
    const watchInstall = () => {
      worker?.removeEventListener("statechange", update);
      worker = registration.installing || registration.waiting || registration.active;
      worker?.addEventListener("statechange", update);
      update();
    };

    setStatus("preparing");
    serviceWorker.addEventListener("controllerchange", update);
    (async () => {
      try {
        registration = await serviceWorker.register(workerPath, { scope: import.meta.env.BASE_URL });
        if (disposed) return;
        registration.addEventListener("updatefound", watchInstall);
        watchInstall();
        if (attempt && !registration.active && !registration.installing) {
          await registration.update();
          if (!registration.active && !registration.installing && !disposed) setStatus("failed");
        }
      } catch {
        if (!disposed) setStatus(serviceWorker.controller ? "ready" : "failed");
      }
    })();
    return () => {
      disposed = true;
      serviceWorker.removeEventListener("controllerchange", update);
      registration?.removeEventListener("updatefound", watchInstall);
      worker?.removeEventListener("statechange", update);
    };
  }, [attempt, supported]);
  return { status, retry };
}
