import { useEffect, useState } from "react";
import "./ProjectCovers.css";

// Animated covers for the project cards. Each one shows the product doing its job, drawn after its real screens.
const late = (seconds) => ({ "--d": `${seconds}s` });
const cq = (n) => `${n}cqw`;
const typed = (text, delay, seconds = text.length * 0.045) => ({ "--n": text.length, "--t": `${seconds}s`, ...late(delay) });

// Counts up on a timer, for covers that keep changing. Stays at 0 when the visitor prefers less motion.
function useTicks(ms) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setTick((t) => t + 1), ms);
    return () => clearInterval(timer);
  }, [ms]);
  return tick;
}

function Cover({ name, background, color, logo, logoStyle, logoClass = "", tagline, tagColor, backdrop, children }) {
  return (
    <div role="img" aria-label={name} className="pc" style={{ background, color }}>
      {backdrop}
      <div className="pc-left">
        <div className={`pc-logo ${logoClass}`} style={logoStyle}>{logo}</div>
        <p className="pc-tag" style={{ color: tagColor }}>{tagline}</p>
      </div>
      <div className="pc-art">{children}</div>
    </div>
  );
}

/* ───────── Finlyt: the app's home screen. A UPI payment turns up on its own, amount and all, and one tap logs it ─────────
   Laid out and coloured as in the app, on a Google Pixel. FinlytCover.jsx draws the rest of the cover. */
const FIN = { paper: "#fafaf9", card: "#f0f0ec", ink: "#111412", muted: "#6b716d", line: "#e2e2dd", brand: "#3355ff" };
// Material icons, as a Pixel draws them
const FOOD = "M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z";
const CAR = "M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z";
const CUP = "M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.11 0 2-.9 2-2V5c0-1.11-.89-2-2-2zm0 5h-2V5h2v3zM4 19h16v2H4z";
const WIFI = "M12 21 .5 6.8C3.7 4.3 7.7 3 12 3s8.3 1.3 11.5 3.8L12 21z", SIGNAL = "M2 21 21 2v19z";
const Glyph = ({ d, size }) => <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: cq(size), height: cq(size), flex: "none" }}><path d={d} /></svg>;
const TODAY = [["Zomato", "6:02 PM · UPI", "₹250", FOOD], ["Metro", "9:40 AM · UPI", "₹30", CAR], ["Chai", "9:10 AM · Cash", "₹40", CUP]];
const finLabel = { fontSize: cq(1.25), fontWeight: 600, letterSpacing: "0.1em", color: FIN.muted };
const Swap = ({ before, after }) => (
  <span className="relative inline-block">
    <span className="pc-out absolute left-0 top-0 whitespace-nowrap" style={late(4.6)}>{before}</span>
    <span className="pc-in inline-block" style={late(4.6)}>{after}</span>
  </span>
);
export function FinlytPhone() {
  return (
    <div className="fin-phone absolute" style={{ right: cq(8), top: cq(3.5), width: cq(33), height: cq(76) }}>
      {/* Pixel: flat metal sides, power above volume, an even black bezel */}
      {[[14, 4], [20.5, 8.6]].map(([top, height]) => <span key={top} className="absolute" style={{ right: cq(-0.4), top: cq(top), width: cq(0.6), height: cq(height), borderRadius: cq(0.25), background: "#8d929a" }} />)}
      <div className="relative h-full" style={{ padding: cq(0.5), borderRadius: cq(5.8), background: "#c3c7ce", boxShadow: "inset 0 0 0 0.12cqw #8d929a" }}>
        <div className="h-full" style={{ padding: cq(0.9), borderRadius: cq(5.3), background: "#000" }}>
          <div className="relative h-full overflow-hidden" style={{ borderRadius: cq(4.4), background: FIN.paper, color: FIN.ink }}>
            <div className="flex items-center justify-between" style={{ height: cq(3.8), padding: `${cq(0.4)} ${cq(2.6)} 0`, fontSize: cq(1.35), fontWeight: 600 }}>
              6:02
              <span className="flex items-center" style={{ gap: cq(0.45) }}>
                <Glyph d={WIFI} size={1.55} /><Glyph d={SIGNAL} size={1.4} />
                <svg viewBox="0 0 27 14" style={{ width: cq(2.6) }}>
                  <rect width="24" height="14" rx="4.5" fill="currentColor" /><rect x="25" y="4.5" width="2" height="5" rx="1" fill="currentColor" />
                  <text x="12" y="10.8" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#fff">82</text>
                </svg>
              </span>
            </div>
            <span className="absolute left-1/2 -translate-x-1/2 rounded-full" style={{ top: cq(1.15), width: cq(1.8), height: cq(1.8), background: "#000" }} />

            <div style={{ padding: `${cq(0.6)} ${cq(1.9)}` }}>
              <div style={{ padding: `${cq(1.5)} ${cq(1.7)}`, borderRadius: cq(2.4), background: FIN.card }}>
                <p style={{ fontSize: cq(1.4), lineHeight: 1.3, color: FIN.muted }}>You can still spend today</p>
                <p style={{ fontSize: cq(4.7), lineHeight: 1.15, fontWeight: 600, letterSpacing: "-0.03em" }}><Swap before="₹580" after="₹330" /></p>
                <div className="overflow-hidden rounded-full" style={{ height: cq(0.8), marginTop: cq(0.8), background: FIN.line }}>
                  <div className="fin-bar h-full rounded-full" style={{ width: "49.2%", background: FIN.brand }} />
                </div>
                <p style={{ marginTop: cq(0.7), fontSize: cq(1.4), lineHeight: 1.3, color: FIN.muted }}><Swap before="Spent ₹70 of ₹650" after="Spent ₹320 of ₹650" /></p>
              </div>

              <div className="fin-found">
                <p style={{ ...finLabel, paddingTop: cq(1.7) }}>TO LOG · 1</p>
                <div className="flex items-center" style={{ gap: cq(1), marginTop: cq(0.7) }}>
                  <span className="flex-1">
                    <span className="block" style={{ fontSize: cq(1.85), lineHeight: 1.3, fontWeight: 600 }}>Zomato</span>
                    <span className="block" style={{ fontSize: cq(1.3), lineHeight: 1.3, color: FIN.muted }}>6:02 PM · UPI · Kotak</span>
                  </span>
                  <span style={{ fontSize: cq(1.95), fontWeight: 600 }}>₹250</span>
                  <span className="fin-add relative rounded-full" style={{ padding: `${cq(0.7)} ${cq(1.4)}`, background: "#e3e8ff", color: FIN.brand, fontSize: cq(1.5), lineHeight: 1.3, fontWeight: 600 }}>
                    Add
                    <span className="fin-tap absolute rounded-full" />
                  </span>
                </div>
              </div>

              <p style={{ ...finLabel, paddingTop: cq(1.7), marginBottom: cq(0.3) }}>TODAY</p>
              {TODAY.map(([what, detail, amount, icon], i) => (
                <div key={what} className={`flex items-center overflow-hidden ${i ? "" : "fin-new"}`} style={{ gap: cq(1.1), height: cq(4.9) }}>
                  <span className="flex items-center justify-center rounded-full" style={{ width: cq(3.3), height: cq(3.3), background: FIN.card, color: FIN.muted, flex: "none" }}><Glyph d={icon} size={1.8} /></span>
                  <span className="flex-1">
                    <span className="block" style={{ fontSize: cq(1.75), lineHeight: 1.3, fontWeight: 500 }}>{what}</span>
                    <span className="block" style={{ fontSize: cq(1.3), lineHeight: 1.3, color: FIN.muted }}>{detail}</span>
                  </span>
                  <span style={{ fontSize: cq(1.75), fontWeight: 600 }}>{amount}</span>
                </div>
              ))}

              <p style={{ ...finLabel, paddingTop: cq(1.7), marginBottom: cq(0.9) }}>THIS MONTH</p>
              <div className="flex items-center justify-between" style={{ padding: `${cq(1.4)} ${cq(1.6)}`, borderRadius: cq(2.2), background: FIN.card, fontSize: cq(1.6) }}>
                Spent in December <span style={{ fontWeight: 600 }}><Swap before="₹8,340" after="₹8,590" /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────── Reachr: a domain, the people it leads to, and the message to one of them ───────── */
const LEADS = [["northwind.io", "Maya Rao, Founder"], ["lumenpay.com", "Arjun Mehta, CEO"], ["tideworks.co", "Sara Lund, Founder"]];
const MESSAGE = ["Hi Maya, I saw Northwind is hiring its", "first engineers. I build AI tools end to", "end and would love to help."];
export function ReachrCover() {
  return (
    <Cover
      name="Reachr" background="#0a0a0a" color="#f5f5f5" logoClass="rc-reveal" tagColor="#a3a3a3" tagline={<span className="rc-reveal inline-block">Turn a domain into a warm lead.</span>}
      logo={<>
        <svg viewBox="0 0 24 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: cq(8) }}>
          <circle cx="3" cy="7" r="2.5" fill="currentColor" stroke="none" /><path d="M6 7H20M15 2.5 21 7l-6 4.5" />
        </svg>
        reachr
      </>}
      backdrop={<div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
        <svg viewBox="0 0 28 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rc-shoot absolute" style={{ width: cq(10.4) }}>
          <circle cx="3" cy="7" r="2.5" fill="currentColor" stroke="none" /><path d="M6 7H20M15 2.5 21 7l-6 4.5" />
        </svg>
        <span className="rc-trail absolute" />
      </div>}
    >
      <div className="rc-reveal flex items-center justify-between" style={{ height: cq(6), padding: `0 ${cq(1.8)}`, borderRadius: cq(1), background: "#f5f5f5", color: "#0a0a0a", fontSize: cq(2.3), fontWeight: 600 }}>
        <span className="pc-type" style={typed("acme.com", 1.8, 0.6)}>acme.com</span><span>→</span>
      </div>
      <p className="pc-small pc-in" style={{ margin: `${cq(1.8)} 0 ${cq(0.4)}`, color: "#737373", ...late(2.5) }}>Similar companies</p>
      {LEADS.map(([domain, person], i) => (
        <div key={domain} className="pc-in flex items-center justify-between" style={{ padding: `${cq(1.15)} 0`, borderBottom: "1px solid #262626", fontSize: cq(1.95), ...late(2.6 + i * 0.3) }}>
          <span style={{ fontWeight: 600 }}>{domain}</span>
          <span className="pc-in" style={{ color: "#a3a3a3", ...late(2.9 + i * 0.3) }}>{person}</span>
        </div>
      ))}
      <div className="pc-in" style={{ marginTop: cq(2.2), padding: cq(1.8), borderRadius: cq(1), background: "#171717", border: "1px solid #333", fontSize: cq(1.95), lineHeight: 1.5, ...late(4) }}>
        {MESSAGE.map((line, i) => <span key={line} className="pc-type" style={{ display: "table", ...typed(line, 4.2 + i * 0.8, 0.8) }}>{line}</span>)}
      </div>
    </Cover>
  );
}

/* ───────── LoopLearn: today's lesson, with its diagram and narration ───────── */
const LOOP = "M20 7C16 1 12 1 9 1C5 1 2 3.5 2 7S5 13 9 13C12 13 16 13 20 7S28 1 31 1C35 1 38 3.5 38 7S35 13 31 13C28 13 24 13 20 7Z";
export function LoopLearnCover() {
  return (
    <Cover
      name="LoopLearn" background="linear-gradient(180deg, #ffffff 45%, #2563eb 105%)" color="#0f172a" tagColor="#334155"
      tagline={<>One topic a day. <span style={{ color: "#155dfc" }}>Mastered.</span></>}
      logo={<span className="inline-flex items-center">
        L
        <svg viewBox="0 0 40 14" fill="none" strokeWidth="3.4" strokeLinecap="round" className="overflow-visible" style={{ width: cq(7.4), margin: `${cq(1)} ${cq(0.5)} 0` }}>
          <path d={LOOP} stroke="#155dfc" /><path d={LOOP} pathLength="1" stroke="#93c5fd" className="ll-run" />
        </svg>
        plearn
      </span>}
    >
      <div className="pc-card pc-in" style={{ inset: `0 0 ${cq(4)} 0`, padding: cq(2.4), borderRadius: cq(2), background: "#fff", border: "1px solid #e2e8f0", boxShadow: "0 1.5cqw 5cqw rgba(15, 23, 42, 0.18)", ...late(0.3) }}>
        <p className="pc-small" style={{ color: "#155dfc" }}>Today · System design</p>
        <p className="whitespace-nowrap" style={{ fontSize: cq(2.8), lineHeight: 1.2, fontWeight: 600, marginTop: cq(0.6) }}>How load balancers work</p>
        <svg viewBox="0 0 70 34" fill="none" className="w-full" style={{ marginTop: cq(1.4) }}>
          {[5, 17, 29].map((y, i) => (
            <g key={y}>
              <path d={`M41 17 L54 ${y}`} pathLength="1" stroke="#94a3b8" strokeWidth="0.7" className="pc-draw" style={late(1 + i * 0.15)} />
              <circle r="1.1" fill="#155dfc" className="ll-dot" style={{ offsetPath: `path("M12 17H34L54 ${y}")`, ...late(1.6 + i * 0.8) }} />
              <rect x="54" y={y - 4} width="15" height="8" rx="2" fill="#eff6ff" stroke="#93c5fd" strokeWidth="0.6" className="pc-in" style={late(1.2 + i * 0.15)} />
              <path d={`M57.5 ${y}h8`} stroke="#93c5fd" strokeWidth="1.2" strokeLinecap="round" className="pc-in" style={late(1.2 + i * 0.15)} />
            </g>
          ))}
          <path d="M12 17H27" pathLength="1" stroke="#94a3b8" strokeWidth="0.7" className="pc-draw" style={late(0.7)} />
          <circle cx="7" cy="17" r="5" fill="#0f172a" /><rect x="27" y="11" width="14" height="12" rx="3" fill="#155dfc" />
          <path d="M31 17h6m-2-2 2 2-2 2" stroke="#fff" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="absolute flex items-center" style={{ left: cq(2.4), right: cq(2.4), bottom: cq(2), height: cq(4.6), gap: cq(0.55) }}>
          <span className="flex items-center justify-center rounded-full" style={{ width: cq(4), height: cq(4), marginRight: cq(0.8), background: "#0f172a", color: "#fff", flex: "none" }}>
            <svg viewBox="0 0 10 10" style={{ width: cq(1.7) }}><path d="M2.5 1 9 5 2.5 9Z" fill="currentColor" /></svg>
          </span>
          {Array.from({ length: 24 }, (_, i) => (
            <span key={i} className="pc-beat flex-1 rounded-full" style={{ height: `${30 + ((i * 37) % 70)}%`, background: i < 9 ? "#155dfc" : "#cbd5e1", ...late(-((i * 0.37) % 1.1)) }} />
          ))}
        </div>
      </div>
    </Cover>
  );
}

/* ───────── Passkey: the generator, making one password after another ───────── */
const SYMBOLS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*?";
const RULES = ["Uppercase", "Lowercase", "Numbers", "Symbols"];
function symbolAt(n) {
  let h = Math.imul(n + 11, 2654435761);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return SYMBOLS[((h ^ (h >>> 13)) >>> 0) % SYMBOLS.length];
}
export function PasskeyCover() {
  const tick = useTicks(70), round = Math.floor(tick / 36), step = tick % 36;
  // characters keep changing, then settle from left to right
  const password = Array.from({ length: 14 }, (_, i) => symbolAt(step < 4 + i ? tick * 31 + i * 7 : (round + 1) * 101 + i * 17)).join("");
  const settled = step >= 18 || tick === 0;
  // the wall of characters behind: a few of them change every moment
  const wall = Array.from({ length: 13 }, (_, row) => Array.from({ length: 25 }, (_, i) => symbolAt(row * 97 + i * 13 + Math.floor((tick + ((row * 53 + i * 29) % 40)) / 40) * 7)).join(""));
  return (
    <Cover
      name="Passkey" background="#2563eb" color="#fff" tagColor="#dbeafe" tagline="Strong passwords, locked away."
      backdrop={<div aria-hidden="true" className="absolute inset-0" style={{ fontFamily: "'Jersey 10', monospace", fontSize: cq(6.4), lineHeight: cq(6), color: "#316bed" }}>
        {wall.map((row, y) => <div key={y} className="flex">{[...row].map((char, x) => <span key={x} className="text-center" style={{ width: cq(4), flex: "none" }}>{char}</span>)}</div>)}
      </div>}
      logo="PASSKEY" logoStyle={{ fontFamily: "'Jersey 10', monospace", fontWeight: 400, fontSize: cq(10), letterSpacing: 0, lineHeight: 0.9 }}
    >
      <div className="pc-card" style={{ left: 0, right: 0, top: 0, padding: cq(2.6), background: "#fff", color: "#0f172a" }}>
        <p style={{ fontFamily: "'Jersey 10', monospace", fontSize: cq(4), lineHeight: 1, color: "#2563eb" }}>Password Generator</p>
        <div className="flex items-center font-mono" style={{ height: cq(6), marginTop: cq(1.8), padding: `0 ${cq(1.4)}`, borderRadius: cq(0.8), border: "1px solid #cbd5e1", fontSize: cq(2.7), fontWeight: 600, whiteSpace: "nowrap" }}>{password}</div>
        <div className="flex" style={{ gap: cq(0.6), marginTop: cq(1.2) }}>
          {[0, 1, 2, 3].map((i) => <span key={i} className="flex-1" style={{ height: cq(0.9), background: settled || step > 4 + i * 4 ? "#16a34a" : "#e2e8f0" }} />)}
        </div>
        <div className="pc-small flex justify-between" style={{ marginTop: cq(2) }}><span>Length</span><span>14</span></div>
        <div className="relative" style={{ height: cq(0.7), marginTop: cq(1), background: "#dbeafe" }}>
          <span className="absolute inset-y-0 left-0" style={{ width: "58%", background: "#2563eb" }} />
          <span className="absolute rounded-full" style={{ left: "56%", top: cq(-0.75), width: cq(2.2), height: cq(2.2), background: "#2563eb" }} />
        </div>
        <div className="grid grid-cols-2" style={{ gap: `${cq(1)} 0`, marginTop: cq(2.4) }}>
          {RULES.map((rule) => (
            <span key={rule} className="pc-small flex items-center" style={{ gap: cq(0.8) }}>
              <svg viewBox="0 0 12 12" fill="none" stroke="#fff" strokeWidth="1.8" style={{ width: cq(2), background: "#2563eb", borderRadius: cq(0.3) }}><path d="m3 6 2.2 2.2L9.2 4" /></svg>{rule}
            </span>
          ))}
        </div>
      </div>
    </Cover>
  );
}

/* ───────── Vibexx: its mood switcher; the sound changes with the mood ───────── */
const MOODS = [
  { name: "HAPPY", icon: "M1 9q2.5-8 5 0t5 0 5 0 5 0", color: "#FFD800", sound: ["Upbeat tempo", "Major keys"], speed: 0.45, level: (i) => 35 + 60 * Math.abs(Math.sin(i * 0.9)) },
  { name: "SAD", icon: "M1 6q5 0 7 3t6 1 7-1", color: "#4B90E2", sound: ["Slow tempo", "Minor keys"], speed: 1.6, level: (i) => 12 + 22 * Math.abs(Math.sin(i * 0.25)) },
  { name: "ANGRY", icon: "M1 9 4 2l3 9 3-10 3 10 3-9 3 8 2-4", color: "#EA4E77", sound: ["High intensity", "Hard drops"], speed: 0.22, level: (i) => (i % 3 ? 30 + ((i * 47) % 70) : 100) },
  { name: "CALM", icon: "M1 7q5-4 10 0t10 0", color: "#8583FF", sound: ["Balanced tempo", "Warm tones"], speed: 1.1, level: (i) => 30 + 25 * Math.sin(i * 0.42) },
];
// Sound waves behind the cover: each line is the same wave, a little higher and further along than the one before.
const WAVES = Array.from({ length: 9 }, (_, n) => `M0 ${wave(n, 0)}${Array.from({ length: 100 }, (_, i) => `L${(i + 1) * 2} ${wave(n, i + 1)}`).join("")}`);
function wave(n, i) {
  const at = (i / 50) * Math.PI * 2; // two full rounds, so sliding half the width loops cleanly
  return (30 + (n - 4) * 2.4 + (Math.sin(at * 2 + n * 0.35) * 6 + Math.sin(at * 3 + n * 0.5) * 4) * (1 - Math.abs(n - 4) * 0.12)).toFixed(1);
}
export function VibexxCover() {
  const mood = MOODS[useTicks(2200) % MOODS.length];
  return (
    <Cover
      name="Vibexx" background="#000" color="#fff" tagColor="#a1a1aa" tagline={<>Your mood.<br />Your sonic signature.</>}
      logoStyle={{ fontFamily: "Arial, sans-serif" }}
      backdrop={<svg viewBox="0 0 200 60" fill="none" className="vx-waves absolute left-0" style={{ top: cq(4), width: "200%", color: mood.color, opacity: 0.22, transition: "color 0.6s" }}>
        {WAVES.map((d) => <path key={d} d={d} stroke="currentColor" strokeWidth="0.35" />)}
      </svg>}
      logo={<>
        <span className="flex items-center justify-center rounded-full" style={{ width: cq(8), height: cq(8), background: "#000", boxShadow: "0 0.3cqw 0.7cqw rgba(124, 58, 237, 0.35), 0 0.7cqw 1.7cqw rgba(124, 58, 237, 0.25)" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: cq(6.9) }}>
            <path d="M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2" />
          </svg>
        </span>
        Vibexx
      </>}
    >
      <div className="grid grid-cols-4" style={{ gap: cq(1.2) }}>
        {MOODS.map(({ name, icon, color }) => {
          const on = name === mood.name;
          return (
            <span key={name} className="relative flex flex-col items-center justify-center overflow-hidden" style={{ height: cq(8.6), gap: cq(0.8), borderRadius: cq(1.4), border: `1px solid ${on ? color : "#34343a"}`, background: on ? color : "#101012", color: on ? "#000" : color, transform: on ? "translateY(-0.5cqw)" : "none", transition: "background 0.3s, color 0.3s, transform 0.3s" }}>
              {on && <span className="vx-timer absolute inset-x-0 bottom-0" />}
              <svg viewBox="0 0 22 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: cq(4.6) }}><path d={icon} /></svg>
              <span style={{ fontFamily: "Arial, sans-serif", fontSize: cq(1.6), lineHeight: 1, fontWeight: 700, letterSpacing: "0.08em", color: on ? "#000" : "#d4d4d8" }}>{name}</span>
            </span>
          );
        })}
      </div>
      <p key={mood.name} className="pc-in" style={{ marginTop: cq(2.6), fontFamily: "Arial, sans-serif", fontSize: cq(7.6), lineHeight: 1, fontWeight: 900, letterSpacing: "-0.04em", color: mood.color }}>{mood.name}</p>
      <div className="flex items-center" style={{ height: cq(12), marginTop: cq(1.4), gap: cq(0.55) }}>
        {Array.from({ length: 30 }, (_, i) => (
          <span key={i} className="flex flex-1 items-center" style={{ height: `${mood.level(i)}%`, transition: "height 0.6s ease" }}>
            <span className="pc-beat h-full w-full rounded-full" style={{ background: mood.color, transition: "background 0.6s", animationDuration: `${mood.speed}s`, ...late(-((i * 0.37) % 2)) }} />
          </span>
        ))}
      </div>
      <div className="flex" style={{ gap: cq(4), marginTop: cq(1.8) }}>
        {mood.sound.map((line) => <span key={line} className="pc-in" style={{ fontSize: cq(2.1), fontWeight: 600 }}>{line}</span>)}
      </div>
    </Cover>
  );
}

/* ───────── GameLobby: tonight's timetable fills up, then a console is booked for two hours ───────── */
// each setup: its colour, and the bookings it already has as [first hour, hours, game]
const SETUPS = [["PC", "#a855f7", [[0, 2, "Valorant"], [4, 1, "CS2"]]], ["PS5", "#ef4444", [[0, 1, "FIFA"]]], ["VR", "#0891b2", [[1, 2, "Beat Saber"]]], ["Racing", "#ea580c", [[0, 1, "F1"], [3, 2, "Forza"]]]];
const slot = { gridRow: 1, height: cq(5.4), marginRight: cq(0.6), paddingLeft: cq(1.1), borderRadius: cq(0.7), fontSize: cq(1.8), fontWeight: 600 };
// controller buttons, drifting behind everything
const BUTTONS = (
  <svg aria-hidden="true" className="gl-buttons absolute" style={{ left: cq(-24), top: cq(-24), width: cq(148), height: cq(124) }} fill="none" stroke="#60a5fa" strokeOpacity="0.16" strokeWidth="0.55" strokeLinejoin="round" strokeLinecap="round" viewBox="0 0 148 124">
    <defs>
      <pattern id="gl-buttons" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M6 3.2 9.2 8.6H2.8Z" /><circle cx="18" cy="6" r="2.9" /><path d="m3.5 15.5 5 5m0-5-5 5" /><rect x="15.3" y="15.3" width="5.4" height="5.4" />
      </pattern>
    </defs>
    <rect width="148" height="124" fill="url(#gl-buttons)" stroke="none" />
  </svg>
);
export function GameLobbyCover() {
  return (
    <Cover
      name="GameLobby" background="#111827" color="#60a5fa" tagColor="#e5e7eb" tagline={<>Find a setup.<br />Book your slot.</>}
      logo="GAMELOBBY" logoStyle={{ fontSize: cq(6.2) }} backdrop={BUTTONS}
    >
      <div className="grid" style={{ padding: `${cq(1.4)} ${cq(1)} ${cq(0.6)} ${cq(1.6)}`, borderRadius: cq(1.4), background: "#1f2937", gridTemplateColumns: `${cq(8.4)} repeat(5, 1fr)`, gridTemplateRows: `${cq(3.4)} repeat(4, ${cq(7.4)})`, color: "#f9fafb" }}>
        {["", "5 PM", "6 PM", "7 PM", "8 PM", "9 PM"].map((hour) => <span key={hour} className="pc-small" style={{ color: "#9ca3af" }}>{hour}</span>)}
        {SETUPS.map(([name, color, taken], row) => (
          <div key={name} className="relative col-span-6 grid items-center" style={{ gridTemplateColumns: "subgrid", borderTop: "1px solid #374151" }}>
            <span style={{ fontSize: cq(2.1), fontWeight: 600 }}>{name}</span>
            {taken.map(([from, hours, game], i) => (
              <span key={from} className="pc-in flex items-center overflow-hidden whitespace-nowrap" style={{ ...slot, gridColumn: `${from + 2} / span ${hours}`, background: color, ...late(0.3 + row * 0.2 + i * 0.4) }}>{game}</span>
            ))}
            {name === "PS5" && (
              <span className="gl-slot flex items-center overflow-hidden whitespace-nowrap" style={{ ...slot, gridColumn: "4 / span 2", background: "#22c55e", color: "#052e16" }}>
                <span className="pc-in" style={late(3.1)}>You</span>
              </span>
            )}
          </div>
        ))}
      </div>
      <svg viewBox="0 0 12 16" className="gl-pointer absolute" style={{ left: cq(31), top: cq(16), width: cq(2.8) }}><path d="M1 1v12l3.2-2.8L6.4 15l2-.9-2.1-4.6H11Z" fill="#fff" stroke="#111827" strokeWidth="1" strokeLinejoin="round" /></svg>
    </Cover>
  );
}

/* ───────── FormGen: the schema on the left becomes the form on the right ───────── */
const SCHEMA = [["{", "", 0], ['"name"', ': "text",', 1], ['"email"', ': "email",', 1], ['"role"', ': "select"', 1], ["}", "", 0]];
export function FormGenCover() {
  return (
    <Cover
      name="FormGen" background="linear-gradient(180deg, #f7f6f3 40%, #b45309 110%)" color="#1a1714" tagColor="#57534e"
      tagline={<>JSON in.<br /><span style={{ color: "#c2650a" }}>React form out.</span></>}
      logo={<>
        <svg viewBox="0 0 48 28" fill="none" stroke="#c2650a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" style={{ width: cq(9) }}>
          <path d="M13 4 3 14l10 10M20 24l8-20M35 4l10 10-10 10" />
        </svg>
        FormGen
      </>}
    >
      <div className="pc-card pc-in font-mono" style={{ left: 0, top: 0, width: cq(27), padding: cq(2), borderRadius: cq(2), background: "#1a1714", color: "#e7e5e4", fontSize: cq(1.8), lineHeight: 1.6, boxShadow: "0 1.5cqw 4cqw rgba(0, 0, 0, 0.28)", ...late(0.3) }}>
        {SCHEMA.map(([key, rest, indent], i) => (
          <div key={i} className="pc-in whitespace-pre" style={{ paddingLeft: cq(indent * 1.8), ...late(0.5 + i * 0.12) }}><span style={{ color: indent ? "#fbbf24" : undefined }}>{key}</span>{rest}</div>
        ))}
      </div>
      <div className="pc-card pc-in" style={{ right: 0, top: cq(13), width: cq(25), padding: cq(2.2), borderRadius: cq(2), background: "#fff", border: "1px solid #e7e5e4", boxShadow: "0 1.5cqw 4cqw rgba(0, 0, 0, 0.28)", ...late(1.1) }}>
        {["Name", "Email", "Role"].map((label, i) => (
          <div key={label} className="pc-in" style={{ marginBottom: cq(1.2), ...late(1.3 + i * 0.2) }}>
            <span className="pc-small block">{label}</span>
            <span className="flex items-center justify-end" style={{ height: cq(3.2), marginTop: cq(0.3), paddingRight: cq(1), borderRadius: cq(0.7), border: "1px solid #d6d3d1", background: "#fafaf9", fontSize: cq(1.6), color: "#78716c" }}>{label === "Role" && "▾"}</span>
          </div>
        ))}
        <span className="pc-in flex items-center justify-center" style={{ height: cq(3.8), marginTop: cq(1.8), borderRadius: cq(0.8), background: "#d97706", color: "#fff", fontSize: cq(1.9), fontWeight: 600, ...late(2) }}>Submit</span>
      </div>
    </Cover>
  );
}

/* ───────── Stratix: a backtest's results, growth above and drawdown below ───────── */
// Two made-up but repeatable price paths, monthly over ten years.
function walk(seed, drift, swing) {
  let n = seed, value = 100;
  return Array.from({ length: 120 }, () => {
    n = (n * 16807) % 2147483647;
    value *= 1 + drift + (n / 2147483647 - 0.5) * swing;
    return value;
  });
}
const STRATEGY = walk(4242, 0.011, 0.11), INDEX = walk(977, 0.006, 0.075);
const TOP = Math.max(...STRATEGY, ...INDEX);
const line = (values) => values.map((v, i) => `${i ? "L" : "M"}${((i / 119) * 82).toFixed(1)} ${(46 - ((v - 60) / (TOP - 60)) * 44).toFixed(1)}`).join("");
const DRAWDOWN = STRATEGY.map((v, i) => 1 - v / Math.max(...STRATEGY.slice(0, i + 1)));
const DEEPEST = Math.max(...DRAWDOWN);
const FALLS = `M0 0${DRAWDOWN.map((v, i) => `L${((i / 119) * 82).toFixed(1)} ${((v / DEEPEST) * 13).toFixed(1)}`).join("")}L82 0Z`;
export function StratixCover() {
  return (
    <Cover
      name="Stratix" background="#161616" color="#f9fafb" tagColor="#a1a1aa" tagline="Backtest before you invest."
      logo={<>
        <svg viewBox="3 2 30 28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ width: cq(7) }}>
          {[[7, 11, 12, 0.35], [18, 9, 13, 0.65], [29, 7, 14, 1]].map(([x, y, h, opacity]) => (
            <g key={x} opacity={opacity}><path d={`M${x} ${y - 4}v${h + 8}`} /><rect x={x - 3} y={y} width="6" height={h} rx="1.5" fill="currentColor" stroke="none" /></g>
          ))}
        </svg>
        Stratix
      </>}
    >
      <div className="pc-small flex" style={{ gap: cq(2.6), color: "#d4d4d8" }}>
        {[["Strategy", "#f9fafb"], ["Nifty 50", "#71717a"]].map(([label, color]) => (
          <span key={label} className="flex items-center" style={{ gap: cq(0.8) }}><span style={{ width: cq(2), height: cq(0.4), background: color }} />{label}</span>
        ))}
      </div>
      <svg viewBox="0 0 82 48" fill="none" className="w-full" style={{ marginTop: cq(1.2) }}>
        {[2, 13, 24, 35, 46].map((y) => <path key={y} d={`M0 ${y}H82`} stroke="#2b2b2e" strokeWidth="0.3" />)}
        <g className="pc-wipe" style={{ "--t": "3s", ...late(0.4) }}>
          <path d={line(INDEX)} stroke="#71717a" strokeWidth="0.7" strokeLinejoin="round" />
          <path d={line(STRATEGY)} stroke="#f9fafb" strokeWidth="0.9" strokeLinejoin="round" />
        </g>
      </svg>
      <p className="pc-small" style={{ margin: `${cq(1.2)} 0 ${cq(0.6)}`, color: "#a1a1aa" }}>Drawdown</p>
      <svg viewBox="0 0 82 14" className="w-full"><path d={FALLS} fill="#7f1d1d" stroke="#f87171" strokeWidth="0.5" className="pc-wipe" style={{ "--t": "3s", ...late(0.4) }} /></svg>
    </Cover>
  );
}
