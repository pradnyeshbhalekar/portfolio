import React from "react";
import FrameAnimator from "./FrameAnimator";

import ps5_0 from "../assets/ps5/ps5_0.png";
import ps5_1 from "../assets/ps5/ps5_1.png";
import ps5_2 from "../assets/ps5/ps5_2.png";

// import ps5_0 from "../assets/ps5_2/ps51.png";
// import ps5_1 from "../assets/ps5_2/ps52.png";
// import ps5_2 from "../assets/ps5_2/ps53.png";
// import ps5_3 from "../assets/ps5_2/ps54.png";

// ps5_<mood>_<pose>.png: the same three playing poses with a different face
const files = import.meta.glob("../assets/ps5/ps5_*_*.png", { eager: true, import: "default" });
const poses = (mood) => [0, 1, 2].map((pose) => files[`../assets/ps5/ps5_${mood}_${pose}.png`]);
const EVERYDAY = [[ps5_0, ps5_1, ps5_2], poses("focused"), poses("o"), poses("smile")];
const RARE = [poses("angry"), poses("exhausted")];

// A new face every round (about 5.6 seconds), never the same one twice in a row, in a different order each visit.
// Each rare face turns up once per session of 26 faces, so roughly every two and a half minutes.
function playSession(rounds = 6) {
  const order = [];
  for (let round = 0; round < rounds; round++) {
    const bag = [...EVERYDAY];
    while (bag.length) {
      const last = round === rounds - 1 && bag.length === 1 ? order[0] : null; // the loop point counts too
      const fresh = bag.filter((mood) => mood !== order[order.length - 1] && mood !== last);
      const mood = (fresh.length ? fresh : bag)[Math.floor(Math.random() * (fresh.length || bag.length))];
      order.push(...bag.splice(bag.indexOf(mood), 1));
    }
  }
  // one rare face somewhere in each half, never as the opening face
  const half = order.length / 2, spot = () => 2 + Math.floor(Math.random() * (half - 3));
  const [first, second] = Math.random() < 0.5 ? RARE : [...RARE].reverse();
  order.splice(half + spot(), 0, second);
  order.splice(spot(), 0, first);
  if (order[0] === order[order.length - 1]) order.push(EVERYDAY.find((mood) => mood !== order[0]));
  return order.flat();
}
const FRAMES = playSession();

export default function PS5() {
  return (
    <FrameAnimator
      frames={FRAMES}
      fps={8}
      loop={true}
      width={126} // the scene is 624 x 460, the big TV included
      height={100}
    />
  );
}
