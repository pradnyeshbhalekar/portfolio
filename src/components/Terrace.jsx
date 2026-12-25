import React from "react";
import "./Terrace.css";

/* Glass railing and floor. The city shows through the panels. */
export default function Terrace() {
  return (
    <div className="terrace" aria-hidden="true">
      <div className="terrace-glass" />
      <div className="terrace-rail" />
      <div className="terrace-shoe" />
      <div className="terrace-deck" />
    </div>
  );
}

/* Loaf's perch, with a cubby below and a ball to bat at. Drawn on a 46-wide grid, 2 units to a pixel. */
export function CatTree() {
  return (
    <div className="cat-tree" aria-hidden="true">
      <div className="cat-tree-post" style={{ left: "12px" }} />
      <div className="cat-tree-post" style={{ left: "70px" }} />
      <svg style={{ bottom: 0, height: "36px" }} viewBox="0 0 46 18" shapeRendering="crispEdges">
        <path fill="#3b2a1a" d="M0 14h46v4H0zM11 0h25v15H11z" />
        <path fill="#8d93b8" d="M1 15h44v2H1z" /><path fill="#b3b8d6" d="M1 15h44v1H1z" />
        <path fill="#8d93b8" d="M12 1h23v13H12z" /><path fill="#b3b8d6" d="M12 1h23v2H12z" /><path fill="#737aa3" d="M33 3h2v11h-2z" />
        <path fill="#3b2a1a" d="M19 5h9v1h1v1h1v7H17V7h1V6h1z" /><path fill="#20182a" d="M19 6h9v1h1v7H18V7h1z" />
      </svg>
      <svg style={{ top: 0, height: "24px" }} viewBox="0 0 46 12" shapeRendering="crispEdges">
        <path fill="#e8eaf6" d="M41 4h1v4h-1z" /><path fill="#3b2a1a" d="M39 8h5v4h-5z" /><path fill="#e8705a" d="M40 8h3v3h-3z" /><path fill="#ffb09c" d="M40 8h1v1h-1z" />
        <path fill="#3b2a1a" d="M1 0h44v1h1v3h-1v1H1V4H0V1h1z" /><path fill="#8d93b8" d="M1 1h44v3H1z" /><path fill="#b3b8d6" d="M1 1h44v1H1z" />
      </svg>
    </div>
  );
}
