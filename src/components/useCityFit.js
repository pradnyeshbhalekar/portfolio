import { useEffect, useState } from "react";

export const DESIGN_WIDTH = 1400, DESIGN_HEIGHT = 640; // the size the city scene is drawn at

/* How big to draw the scene in this window, and how far to zoom and slide the city within it. */
export default function useCityFit() {
  const [scale, setScale] = useState(1);
  const [vw, setVw] = useState(typeof window !== "undefined" ? window.innerWidth : DESIGN_WIDTH);
  const [vh, setVh] = useState(typeof window !== "undefined" ? window.innerHeight : DESIGN_HEIGHT);

  useEffect(() => {
    function update() {
      const W = window.innerWidth;
      const H = window.innerHeight;
      setVw(W);
      setVh(H);

      const scaleByWidth = W / DESIGN_WIDTH;
      let targetPortion = 0.25;
      if (W < 640) targetPortion = 0.36;
      const scaleByHeightTarget = (H * targetPortion) / DESIGN_HEIGHT;
      const finalScale = Math.max(scaleByWidth, scaleByHeightTarget);
      const clamped = Math.max(0.3, Math.min(finalScale, 3));
      setScale(clamped);
    }

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // On tall, narrow screens the whole city would be a thin strip under an empty sky, so zoom
  // it in (from the ledge up) until the tallest tower reaches about 45% of the screen height.
  const TOWER_ABOVE_LEDGE = 427;
  // But keep enough of it in view for the best stretch, from the clock tower to the tallest tower, and
  // slide the city over so that stretch is what a phone shows. Wide screens show it all, centred.
  const STRETCH = [68, 376], CITY_MIDDLE = 360; // in the drawing's own pixels, each 2 design pixels wide
  const widestZoom = vw / (2 * scale * (STRETCH[1] - STRETCH[0]));
  const cityZoom = Math.min(2.4, Math.max(1, Math.min(widestZoom, (vh * 0.45) / (TOWER_ABOVE_LEDGE * scale))));
  const halfView = vw / (4 * scale * cityZoom);
  const cityShift = Math.max(0, CITY_MIDDLE - halfView - STRETCH[0]) * 2 * cityZoom;

  return { scale, vw, cityZoom, cityShift };
}
