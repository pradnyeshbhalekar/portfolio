import React from "react";
import "./DeskCorner.css";

// x, y, width, height, colour — one unit is one pixel of the drawing
const LAMP = [
  [-20, 88, 13, 1, "#565c72"], [-19, 87, 11, 1, "#8b90a8"],
  [-14, 24, 1, 63, "#a9b0c9"], [-13, 24, 1, 63, "#4a4f64"],
  [-18, 10, 10, 1, "#b58a58"], [-19, 11, 12, 3, "#ab8152"], [-20, 14, 14, 4, "#b58a58"], [-21, 18, 16, 4, "#be935f"],
  [-22, 22, 18, 1, "#cda673"], [-16, 14, 6, 8, "#c69c68"], [-14, 8, 2, 2, "#6b7189"],
  [-9, 23, 1, 7, "#8b90a8"], [-9, 30, 1, 1, "#cda673"],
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
  return (
    <div className="no-select relative">
      <div aria-hidden="true">
        <svg className="dc-art" viewBox="-26 0 146 100" shapeRendering="crispEdges">
          {draw(PLANT)}
          {draw(LAMP)}
        </svg>
      </div>
      <div className="relative">{children}</div>
      <div aria-hidden="true" className="dc-warm" />
    </div>
  );
}
