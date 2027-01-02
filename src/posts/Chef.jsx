import React, { useCallback, useEffect, useRef, useState } from "react";
import { DUCKED, loafReady } from "./loafArt";
import { FPS, HEIGHT, PLACES, WORLD, drawKitchen } from "./chefArt";

// on phones the view is narrower and follows him, with the other cooker always peeking in at the side
const NARROW = 118, NARROW_START = 6;
const SPEED = 0.7, STRIDE = 0.36; // at full stride, 24 times a second: pixels along, and radians through the step
const STILL = { stove: 30, grill: 15 }; // mid-toss and mid-flip, for people who prefer no motion
const NAMES = { stove: "STOVE", grill: "BARBECUE" };
const wide = window.matchMedia("(min-width: 900px)");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

/* The chef and his two cookers. Tap the one he isn't at and he walks over; tap the one he is at for a bigger flame,
   and tap Loaf to pet him. */
export default function Chef() {
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const chef = useRef({ at: "stove", x: PLACES.stove.stand, right: false, frame: 0, burst: 0, stride: 0, hint: true });
  const loaf = useRef({ x: PLACES.stove.cat, right: false, ducked: 0, frame: 0, cool: 0, petted: 0 });
  const beat = useRef(0);
  const camera = useRef(0);
  const [goal, setGoal] = useState("stove");
  const goalRef = useRef(goal);

  const paint = useCallback(() => {
    const canvas = canvasRef.current, box = boxRef.current, me = chef.current;
    const width = wide.matches ? WORLD : NARROW;
    if (canvas.width !== width) canvas.width = width;
    const along = (me.x - PLACES.stove.stand) / (PLACES.grill.stand - PLACES.stove.stand);
    const start = width === WORLD ? 0 : NARROW_START;
    camera.current = start + along * (WORLD - width - start);
    const heat = drawKitchen(canvas.getContext("2d"), me, loaf.current, camera.current);
    const middle = PLACES[me.at ?? goalRef.current].middle;
    box.style.setProperty("--fire", heat.toFixed(2));
    box.style.setProperty("--fire-x", `${(((middle - camera.current) / width) * 100).toFixed(1)}%`);
  }, []);

  // runs twice for every drawn frame of the cooking, so that the walking is smooth
  const tick = useCallback(() => {
    const me = chef.current, cat = loaf.current, place = PLACES[goalRef.current];
    if (me.x !== place.stand) {
      const right = place.stand > me.x;
      if (me.at) Object.assign(me, { at: null, burst: 0, pace: 0, stride: Math.PI / 2 }); // sets off with his legs together
      if (me.right !== right) Object.assign(me, { right, pace: 0 });
      // gathers pace over the first steps and slows into the last ones
      const left = Math.abs(place.stand - me.x);
      me.pace = Math.min(SPEED, me.pace + 0.07, 0.2 + left * 0.1);
      me.x = left <= me.pace ? place.stand : me.x + (right ? me.pace : -me.pace);
      me.stride += STRIDE * (0.5 + (0.5 * me.pace) / SPEED);
    } else if (!me.at) {
      Object.assign(me, { at: goalRef.current, right: goalRef.current === "grill", frame: 0 });
    }

    // Loaf goes the other way: ducks behind the counter, sneaks along and pops up again
    if (cat.x !== place.cat) {
      Object.assign(cat, { cool: 0, petted: 0 });
      if (cat.ducked < DUCKED) cat.ducked = Math.min(DUCKED, cat.ducked + 2);
      else {
        cat.x += Math.max(-1, Math.min(1, place.cat - cat.x));
        cat.right = goalRef.current === "grill"; // to come up facing the cooking
        if (cat.x === place.cat) cat.frame = 3;
      }
    } else if (cat.ducked) cat.ducked = Math.max(0, cat.ducked - 2);

    beat.current ^= 1;
    if (beat.current) {
      me.frame++;
      cat.frame++;
      me.burst = me.burst > 0.08 ? me.burst * 0.88 : 0;
      cat.cool = Math.max(0, cat.cool - 0.02);
      cat.petted = Math.max(0, cat.petted - 0.035);
    }
    paint();
  }, [paint]);

  useEffect(() => {
    let timer;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting && !calm.matches) timer = setInterval(tick, 500 / FPS);
    });
    if (calm.matches) chef.current.frame = STILL.stove;
    paint();
    loafReady.then(paint);
    observer.observe(boxRef.current);
    wide.addEventListener("change", paint);
    return () => { clearInterval(timer); observer.disconnect(); wide.removeEventListener("change", paint); };
  }, [paint, tick]);

  const go = (place) => {
    const me = chef.current;
    if (place === goalRef.current) {
      if (me.at) { me.burst = 1; loaf.current.cool = 1; } // and Loaf puts his shades on
      return;
    }
    goalRef.current = place;
    me.hint = false; // they have found it
    setGoal(place);
    if (calm.matches) { // no walking: he is simply there
      Object.assign(me, { at: place, x: PLACES[place].stand, right: place === "grill", frame: STILL[place] });
      Object.assign(loaf.current, { x: PLACES[place].cat, right: place === "grill" });
      paint();
    }
  };

  const pet = () => { loaf.current.petted = 1; };

  const onClick = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * canvasRef.current.width + camera.current;
    const y = ((e.clientY - box.top) / box.height) * HEIGHT;
    if (y > 34 && Math.abs(x - loaf.current.x) < 12) return pet();
    go(x < 54 ? "stove" : x > 108 ? "grill" : goalRef.current);
  };

  const other = goal === "stove" ? "grill" : "stove";
  return (
    <div ref={boxRef} className="chef">
      <canvas ref={canvasRef} width={WORLD} height={HEIGHT} onClick={onClick} role="img" aria-label={`Pradnyesh in black shades and an apron, cooking at the ${NAMES[goal].toLowerCase()}, with Loaf the cat helping in a chef's hat`} />
      {/* the cookers themselves are what you tap; this one is for keyboards and screen readers */}
      <button type="button" className="ck-button chef-go sr-only focus:not-sr-only font-minecraft" onClick={() => go(other)}>WALK TO THE {NAMES[other]}</button>
      <button type="button" className="ck-button chef-go sr-only focus:not-sr-only font-minecraft" onClick={pet}>PET LOAF</button>
    </div>
  );
}
