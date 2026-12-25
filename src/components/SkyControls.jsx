import React, { useLayoutEffect, useRef, useState } from "react";
import { CYCLE_MS, backToNow, fastForward, isShifted, onSkyChange, skyDate, skyTime } from "./skyClock";

const read = () => ({ label: skyDate().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }), away: isShifted() });

/* Keeps the sky on the visitor's own time, and lets them fast-forward through the day. */
export default function SkyControls() {
  const ref = useRef(null);
  const [now, setNow] = useState(read);

  useLayoutEffect(() => {
    const sky = ref.current.parentElement;
    const update = () => {
      sky.style.setProperty("--sky-at", ((skyTime() / CYCLE_MS) % 1).toFixed(5));
      setNow((old) => {
        const fresh = read();
        return fresh.label === old.label && fresh.away === old.away ? old : fresh;
      });
    };
    update();
    const timer = setInterval(update, 1000), stop = onSkyChange(update);
    return () => { clearInterval(timer); stop(); };
  }, []);

  return (
    <div ref={ref} className="sky-controls font-minecraft">
      {now.away && <button type="button" onClick={backToNow} aria-label="Back to the current time">NOW</button>}
      <time>{now.label}</time>
      <button type="button" onClick={fastForward} aria-label="Skip ahead 2 hours" title="Skip ahead 2 hours">
        <svg width="18" height="14" viewBox="0 0 9 7" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true">
          <path d="M0 0h1v1h1v1h1v1h1v1H3v1H2v1H1v1H0zM5 0h1v1h1v1h1v1h1v1H8v1H7v1H6v1H5z" />
        </svg>
      </button>
    </div>
  );
}
