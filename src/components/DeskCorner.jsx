import React, { useState } from "react";
import "./DeskCorner.css";

// x, y, width, height, colour — one unit is one pixel of the drawing
// tripod floor lamp: each splayed leg is a staircase of short, straight pieces
const LEG = Array.from({ length: 8 }, (_, i) => [i, 32 + i * 7]);
const LAMP = [
  [-15, 32, 1, 52, "#5e3a24"], [-14, 32, 1, 52, "#4a2d1c"],
  ...LEG.flatMap(([i, y]) => [
    [-17 - i, y, 1, 7, "#c07a42"], [-16 - i, y, 1, 7, "#8f5429"],
    [-13 + i, y, 1, 7, "#a9652f"], [-12 + i, y, 1, 7, "#7a4522"],
  ]),
  [-25, 88, 3, 1, "#3a2417"], [-7, 88, 3, 1, "#3a2417"],
  [-15, 25, 2, 4, "#8f7440"], [-17, 29, 6, 3, "#c9a45c"], [-17, 29, 6, 1, "#ecd08c"], [-15, 7, 2, 2, "#c9a45c"],
];
// drum shade, once unlit and once glowing; the glowing one fades in on top
const shade = ([trim, edge, side, middle, hem]) => [
  [-23, 9, 18, 1, trim], [-24, 10, 20, 14, edge], [-25, 17, 22, 7, edge],
  [-22, 10, 16, 14, side], [-19, 10, 10, 14, middle], [-25, 24, 22, 1, hem],
];
const SHADE_OFF = shade(["#5d5a66", "#5f5a5e", "#746d6c", "#837b77", "#4d4a55"]);
const SHADE_LIT = [
  ...shade(["#d99a55", "#dc9f5c", "#f2c27c", "#ffdc9c", "#c98545"]),
  [-17, 15, 6, 9, "#fff0c4"], [-18, 25, 8, 1, "#fff0c4"],
];
const CORD = [
  [-8, 25, 1, 8, "#a9b0c9"], [-8, 33, 1, 2, "#ecd08c"],
];
const LEAVES = [ // each leaf: left edge, top, facing (-1 left, 1 right)
  [97, 57, -1], [106, 51, 1], [96, 44, -1], [106, 37, 1], [98, 31, -1], [105, 64, 1],
];
const leaf = ([x, y, facing]) => {
  const flip = (dx, w) => (facing === 1 ? x + dx : x + 9 - dx - w);
  return [
    [flip(1, 5), y + 1, 5, 6, "#2c7a5a"], [flip(3, 5), y, 5, 5, "#2c7a5a"], [flip(0, 3), y + 5, 3, 3, "#1f5c46"],
    [flip(3, 4), y + 1, 4, 1, "#5dba8a"], [flip(2, 1), y + 3, 1, 3, "#5dba8a"], [flip(6, 3), y - 1, 3, 2, "#3f9a70"],
  ];
};
const PLANT = [
  [105, 34, 1, 42, "#6e4a35"], [104, 56, 1, 20, "#4c3226"], [103, 26, 4, 9, "#3f9a70"], [104, 24, 2, 3, "#5dba8a"], [103, 27, 1, 7, "#a9d98c"],
  ...LEAVES.flatMap(leaf),
  [99, 75, 13, 2, "#e6e9f5"], [100, 77, 11, 9, "#c3c9e0"], [100, 77, 2, 9, "#d6d9e8"], [109, 77, 2, 9, "#8f96b5"], [101, 86, 1, 3, "#8a5a3c"], [109, 86, 1, 3, "#6e432c"],
];
const draw = (cells) => cells.map(([x, y, w, h, fill], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />);

/* Dresses the empty space around the desk; the scene itself goes in as children. */
export default function DeskCorner({ children }) {
  const [lit, setLit] = useState(true);
  return (
    <div className={`no-select relative ${lit ? "" : "dc-off"}`}>
      <div aria-hidden="true">
        <svg className="dc-art" viewBox="-26 0 146 100" shapeRendering="crispEdges">
          {draw(PLANT)}
          {draw(LAMP)}
          {draw(SHADE_OFF)}
          <g className="dc-lit">{draw(SHADE_LIT)}</g>
          <g className="dc-cord">{draw(CORD)}</g>
        </svg>
      </div>
      <div className="relative">{children}</div>
      <div aria-hidden="true" className="dc-warm" />
      <button type="button" className="dc-switch" aria-pressed={lit} aria-label="Floor lamp" onClick={() => setLit(!lit)} />
    </div>
  );
}
