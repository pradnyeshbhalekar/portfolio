import React, { useEffect, useRef } from "react";
import { CITY_H, CITY_W, beaconOn, buildCity, guestStep, isLit, paintClock, paintCranes, paintDeck, paintParty, paintPartyGlow, paintPeople, paintPhase, paintSnow, paintWindow, partiesAt, rollDay } from "./skylineCity";
import { CYCLE_MS, SEED, motionTime, skyDate, skyTime, weatherAt } from "./skyClock";

const PHASES = ["night", "evening", "afternoon", "morning"];

export default function CitySkyline({ zoom = 1, shift = 0 }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const city = buildCity();
    const [night, evening, afternoon, morning, snow, lights, people] = root.querySelectorAll("canvas");
    [night, evening, afternoon, morning].forEach((el, i) => paintPhase(city, PHASES[i], el.getContext("2d")));

    paintSnow(city, snow.getContext("2d"));

    const ctx = lights.getContext("2d");
    ctx.clearRect(0, 0, CITY_W, CITY_H);
    const windows = city.windows.filter((w) => w && w.pixels.length);
    const state = new Array(windows.length).fill(-1); // -1 dark, otherwise where the person inside stands
    const peopleCtx = people.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let beat = 0, today = null;
    const tick = () => {
      const time = skyTime(), motion = motionTime(), weather = weatherAt(time);
      const p = (time % CYCLE_MS) / CYCLE_MS, day = Math.floor(time / CYCLE_MS);
      if (day !== today) rollDay(city, (today = day), SEED);
      const parties = partiesAt(city, day, p);
      windows.forEach((w, i) => {
        if (parties.has(w)) { paintParty(city, w, ctx, still ? 0 : motion, parties.get(w)); state[i] = null; return; } // null: repaint once it is over
        const dark = (!isLit(w, p) && weather.gloom < w.gloom) || (w.kind === "beacon" && !still && !beaconOn(w, motion));
        const next = dark ? -1 : w.guest ? guestStep(w, motion) : 0;
        if (next === state[i]) return;
        if (state[i] === null) paintWindow(city, w, false, ctx); // clear the disco colours first
        paintWindow(city, w, (state[i] = next) >= 0, ctx, next);
      });
      if (beat++ % 2 === 0) {
        paintPeople(city, p, motion, peopleCtx, Math.max(weather.rain, weather.snow * 0.2));
        paintPartyGlow(city, parties, peopleCtx, still ? 0 : motion);
        paintClock(city, skyDate(), peopleCtx);
        if (!still && (isLit(city.deck, p) || weather.gloom >= city.deck.gloom)) paintDeck(city, motion, peopleCtx);
        paintCranes(city, p, still ? 0 : motion, peopleCtx);
      }
      snow.style.opacity = weather.settled;
    };
    tick();

    // runs while the skyline, or a window that looks out on it, is on screen
    let timer = null;
    const inView = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      clearInterval(timer);
      timer = inView.size ? setInterval(tick, 80) : null;
    });
    [root, ...document.querySelectorAll("[data-city-view]")].forEach((el) => observer.observe(el));
    return () => { observer.disconnect(); clearInterval(timer); };
  }, []);

  return (
    <div ref={rootRef} className="absolute z-50 pointer-events-none" style={{ left: "-20px", bottom: 0, width: "1440px", height: "660px", transform: `translateX(${shift}px) scale(${zoom})`, transformOrigin: "50% calc(100% - 160px)" }}>
      {[...PHASES, "snow", "lights", "people"].map((name) => (
        <canvas key={name} width={CITY_W} height={CITY_H} className={`city-layer city-${name} pixel-perfect`} />
      ))}
    </div>
  );
}
