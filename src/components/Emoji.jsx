import React, { useId } from "react";

/* Emojis that look the same everywhere. Apple devices show their own; Android, Windows and the rest would each swap
   in their own style, so they get these drawings instead. Only the faces below exist: add a drawing before using
   another one. */
const onApple = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
const INK = "#5b3210"; // the warm brown of the eyes and brows
const line = (width, stroke = INK) => ({ fill: "none", stroke, strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round" });

const FACES = {
  "😄": () => (
    <>
      <path d="M23 42Q31 27 39 42M61 42Q69 27 77 42" {...line(5.5)} />
      <path d="M20 54Q50 60 80 54Q78 86 50 86Q22 86 20 54Z" fill="#6b2310" />
      <path d="M31 77Q50 60 69 77Q61 86 50 86Q39 86 31 77Z" fill="#f2566a" />
      <path d="M23 55.2Q50 60.5 77 55.2Q77 62 74 65Q50 69 26 65Q23 62 23 55.2Z" fill="#fff" />
    </>
  ),
  "😢": () => (
    <>
      <path d="M20 34Q27 25 37 25M80 34Q73 25 63 25" {...line(4)} />
      <ellipse cx="33" cy="46" rx="6" ry="8.5" fill={INK} /><ellipse cx="67" cy="46" rx="6" ry="8.5" fill={INK} />
      <circle cx="35" cy="42.5" r="2.2" fill="#fff" opacity="0.85" /><circle cx="69" cy="42.5" r="2.2" fill="#fff" opacity="0.85" />
      <path d="M36 76Q50 62 64 76" {...line(5)} />
      <path d="M27 56C33 66 38 72 38 80A11 11 0 0 1 16 80C16 72 22 66 27 56Z" fill="#4db4f5" />
      <path d="M21 80Q21 86 27 87" {...line(2.6, "#d8f1ff")} />
    </>
  ),
  "😡": () => (
    <>
      <path d="M17 35Q28 46 43 47M83 35Q72 46 57 47" {...line(5.5, "#5a1a08")} />
      <ellipse cx="33" cy="54" rx="5.5" ry="7" fill="#5a1a08" /><ellipse cx="67" cy="54" rx="5.5" ry="7" fill="#5a1a08" />
      <path d="M33 78Q50 65 67 78" {...line(5.5, "#5a1a08")} />
    </>
  ),
  "😌": () => (
    <>
      <path d="M19 33Q27 26 37 30M81 33Q73 26 63 30" {...line(4)} />
      <path d="M22 46Q31 56 40 46M60 46Q69 56 78 46" {...line(5)} />
      <path d="M31 67Q50 82 69 67" {...line(5)} />
    </>
  ),
  "😎": () => (
    <>
      <path d="M30 70Q52 84 71 66" {...line(5)} />
      <path d="M3 32Q50 27 97 32L96 39Q91 40 90 46Q87 61 72 61Q57 61 54 45Q50 41 46 45Q43 61 28 61Q13 61 10 46Q9 40 4 39Z" fill="#17171b" />
      <path d="M15 38Q28 35 41 38Q40 44 37 48Q24 42 15 44ZM59 38Q72 35 85 38Q84 44 81 48Q68 42 59 44Z" fill="#fff" opacity="0.3" />
    </>
  ),
};

/* As big as the text around it. `drawn` shows the drawing on Apple devices too, for checking it. */
export default function Emoji({ children, drawn = !onApple, className = "", style }) {
  const id = useId(), Face = FACES[children], angry = children === "😡";
  if (!drawn || !Face) {
    return <span aria-hidden="true" className={className} style={{ fontFamily: '"Apple Color Emoji", sans-serif', ...style }}>{children}</span>;
  }
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} style={{ display: "inline-block", width: "1em", height: "1em", verticalAlign: "-0.13em", ...style }}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          {(angry ? ["#fb9a3e", "#f8702a", "#ee4417"] : ["#fff06a", "#ffd935", "#fdab1f"]).map((c, i) => <stop key={c} offset={[0, 0.5, 1][i]} stopColor={c} />)}
        </linearGradient>
        <radialGradient id={`${id}e`} cx="0.5" cy="0.46" r="0.54">
          <stop offset="0.72" stopColor={angry ? "#d92f0c" : "#ef8a00"} stopOpacity="0" /><stop offset="1" stopColor={angry ? "#d92f0c" : "#ef8a00"} stopOpacity="0.7" />
        </radialGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff" stopOpacity={angry ? 0.28 : 0.6} /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <circle cx="50" cy="50" r="48" fill={`url(#${id}f)`} />
      <circle cx="50" cy="50" r="48" fill={`url(#${id}e)`} />
      <ellipse cx="50" cy="22" rx="34" ry="17" fill={`url(#${id}g)`} />
      <Face />
    </svg>
  );
}
