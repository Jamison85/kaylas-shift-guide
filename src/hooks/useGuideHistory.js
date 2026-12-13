import { useEffect, useRef, useState } from "react";

const historyKey = "beforeRushGuide";
const homeRoute = { screen: "home", depth: 0 };

export function useGuideHistory(day) {
  const [route, setRoute] = useState(homeRoute);
  const marker = useRef(null);
  useEffect(() => {
    // A reload starts at Home. History created by this mounted guide is still traversable.
    const session = `${day}-${Date.now()}-${Math.random()}`;
    marker.current = session;
    window.history.replaceState({ ...window.history.state, [historyKey]: { session, ...homeRoute } }, "");
    const update = (event) => {
      const entry = event.state?.[historyKey];
      setRoute(entry?.session === session ? entry : homeRoute);
    };
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, [day]);

  const navigate = (next, { replace = false } = {}) => {
    const entry = { ...next, session: marker.current, depth: replace ? route.depth : route.depth + 1 };
    const update = replace ? "replaceState" : "pushState";
    window.history[update]({ ...window.history.state, [historyKey]: entry }, "");
    setRoute(entry);
  };
  const goHome = () => {
    if (route.depth) window.history.go(-route.depth);
  };
  return { route, navigate, goHome };
}
