import React from "react";
import star1 from "../assets/stars/star1.png";
import star2 from "../assets/stars/star2.png";
import star3 from "../assets/stars/star3.png";
import sun from "../assets/sky/sun.png";
import sunset from "../assets/sky/sunset.png";
import cloud from "../assets/sky/cloud.png";
import Fireworks from "./Fireworks";
import Moon from "./Moon";
import { WeatherBack } from "./Weather";
import "./DaySky.css";

const CLOUDS = [
  { top: "14%", width: "15vw", duration: 150, delay: -40 },
  { top: "27%", width: "9vw", duration: 190, delay: -120 },
  { top: "9%", width: "11vw", duration: 170, delay: -95 },
  { top: "36%", width: "12vw", duration: 210, delay: -30 },
  { top: "20%", width: "10vw", duration: 180, delay: -65 },
  { top: "31%", width: "13vw", duration: 200, delay: -160 },
];

const STARS = [
  // near navbar
  { img: star2, left: "6%",  top: "4%",  size: 4 },
  { img: star3, left: "18%", top: "6%",  size: 4 },
  { img: star1, left: "34%", top: "3%",  size: 5 },
  { img: star2, left: "52%", top: "5%",  size: 4 },
  { img: star3, left: "74%", top: "4%",  size: 4 },
  { img: star1, left: "88%", top: "6%",  size: 5 },

  // upper sky
  { img: star1, left: "9%",  top: "14%", size: 6 },
  { img: star2, left: "21%", top: "18%", size: 4 },
  { img: star3, left: "29%", top: "11%", size: 4 },
  { img: star1, left: "41%", top: "16%", size: 6 },
  { img: star2, left: "57%", top: "19%", size: 4 },
  { img: star3, left: "69%", top: "12%", size: 4 },
  { img: star1, left: "82%", top: "17%", size: 6 },

  // mid sky
  { img: star2, left: "5%",  top: "30%", size: 4 },
  { img: star3, left: "14%", top: "26%", size: 4 },
  { img: star1, left: "26%", top: "34%", size: 6 },
  { img: star2, left: "38%", top: "28%", size: 4 },
  { img: star3, left: "47%", top: "35%", size: 4 },
  { img: star1, left: "60%", top: "29%", size: 6 },
  { img: star2, left: "71%", top: "33%", size: 4 },
  { img: star3, left: "84%", top: "27%", size: 4 },

  // near buildings (still sky)
  { img: star1, left: "8%",  top: "46%", size: 6 },
  { img: star2, left: "19%", top: "52%", size: 4 },
  { img: star3, left: "33%", top: "48%", size: 4 },
  { img: star1, left: "46%", top: "54%", size: 6 },
  { img: star2, left: "59%", top: "49%", size: 4 },
  { img: star3, left: "72%", top: "53%", size: 4 },
  { img: star1, left: "86%", top: "47%", size: 6 },

  // extra fill — between existing clusters
  { img: star3, left: "2%",   top: "9%",  size: 3 },
  { img: star2, left: "12%",  top: "2%",  size: 3 },
  { img: star1, left: "25%",  top: "7%",  size: 3 },
  { img: star3, left: "44%",  top: "2%",  size: 3 },
  { img: star2, left: "63%",  top: "7%",  size: 3 },
  { img: star1, left: "79%",  top: "3%",  size: 3 },
  { img: star3, left: "93%",  top: "5%",  size: 3 },
  { img: star2, left: "96%",  top: "14%", size: 3 },

  { img: star1, left: "15%",  top: "22%", size: 3 },
  { img: star3, left: "35%",  top: "20%", size: 3 },
  { img: star2, left: "49%",  top: "24%", size: 3 },
  { img: star1, left: "63%",  top: "22%", size: 4 },
  { img: star3, left: "77%",  top: "25%", size: 3 },
  { img: star2, left: "91%",  top: "20%", size: 3 },

  { img: star3, left: "3%",   top: "38%", size: 3 },
  { img: star1, left: "20%",  top: "40%", size: 4 },
  { img: star2, left: "43%",  top: "38%", size: 3 },
  { img: star3, left: "55%",  top: "42%", size: 3 },
  { img: star1, left: "78%",  top: "39%", size: 4 },
  { img: star2, left: "92%",  top: "36%", size: 3 },

  { img: star3, left: "25%",  top: "57%", size: 3 },
  { img: star1, left: "40%",  top: "60%", size: 3 },
  { img: star2, left: "66%",  top: "56%", size: 3 },
  { img: star3, left: "80%",  top: "58%", size: 3 },
  { img: star1, left: "95%",  top: "55%", size: 3 },
];

/* Everything behind the city: stars, the day's skies, sun, moon, clouds, fireworks and weather. Shared by the
   home page and What's Cooking. It must sit directly inside the scene, next to SkyControls: both set
   variables on that element. */
export default function Sky() {
  return (
    <>
{/* stars */}
<div
  className="sky-night absolute top-0 left-0 right-0 h-[100%] sm:h-[100%] lg:h-[80%] z-1 pointer-events-none"
  style={{
    maskImage: "linear-gradient(to bottom, black 70%, transparent 100%)",
    WebkitMaskImage: "linear-gradient(to bottom, black 70%, transparent 100%)",
  }}
>
  {STARS.map((star, i) => (
    <img
      key={i}
      src={star.img}
      alt=""
      draggable={false}
      className="absolute pixel-perfect select-none"
      style={{
        left: star.left,
        top: star.top,
        width: `${star.size}px`,
        height: `${star.size}px`,
        animation: i % 3 === 0
          ? `twinkle ${2.2 + (i % 7) * 0.4}s ease-in-out ${(i * 0.37) % 3}s infinite`
          : i % 3 === 1
          ? `twinkle-slow ${3 + (i % 5) * 0.5}s ease-in-out ${(i * 0.53) % 4}s infinite`
          : `twinkle ${1.8 + (i % 4) * 0.6}s ease-in-out ${(i * 0.29) % 2.5}s infinite`,
      }}
    />
  ))}

  {/* shooting stars — wrapper is rotated so translateX moves diagonally */}
  <div
    className="absolute pointer-events-none overflow-visible"
    style={{ left: "10%", top: "12%", transform: "rotate(22deg)", transformOrigin: "left center" }}
  >
    <div
      className="shooting-star-1 pointer-events-none"
      style={{
        width: "130px",
        height: "2px",
        background: "linear-gradient(to left, #ffffff 0 12%, #b9c8f5 12% 45%, #6f7fc0 45% 75%, #3f4788 75%)",
      }}
    />
  </div>
  <div
    className="absolute pointer-events-none overflow-visible"
    style={{ left: "48%", top: "7%", transform: "rotate(18deg)", transformOrigin: "left center" }}
  >
    <div
      className="shooting-star-2 pointer-events-none"
      style={{
        width: "100px",
        height: "2px",
        background: "linear-gradient(to left, #ffffff 0 12%, #b9c8f5 12% 45%, #6f7fc0 45% 75%, #3f4788 75%)",
      }}
    />
  </div>
</div>



        <style>{`
          @keyframes twinkle {
            0%, 100% { opacity: 0.9; transform: scale(1); }
            50% { opacity: 0.3; transform: scale(0.7); }
          }
          @keyframes twinkle-slow {
            0%, 100% { opacity: 0.8; transform: scale(1); }
            50% { opacity: 0.2; transform: scale(0.6); }
          }
          @keyframes shoot-across {
            0%     { transform: translateX(-180px); opacity: 0; }
            3%     { opacity: 1; }
            13%    { transform: translateX(900px); opacity: 0; }
            13.5%  { transform: translateX(-180px); opacity: 0; }
            100%   { transform: translateX(-180px); opacity: 0; }
          }
          @keyframes shoot-across-2 {
            0%     { transform: translateX(-140px); opacity: 0; }
            3%     { opacity: 0.9; }
            12%    { transform: translateX(700px); opacity: 0; }
            12.5%  { transform: translateX(-140px); opacity: 0; }
            100%   { transform: translateX(-140px); opacity: 0; }
          }
          .shooting-star-1 {
            animation: shoot-across 9s linear 2s infinite both;
            will-change: transform, opacity;
          }
          .shooting-star-2 {
            animation: shoot-across-2 9s linear 7s infinite both;
            will-change: transform, opacity;
          }
          .pixel-perfect {
            image-rendering: pixelated;
            image-rendering: -moz-crisp-edges;
            image-rendering: crisp-edges;
          }
        `}</style>

{/* day cycle: skies stacked over the night background */}
<div aria-hidden="true">
  <div className="sky-layer sky-evening" />
  <div className="sky-layer sky-afternoon" />
  <div className="sky-layer sky-morning" />
  <div className="sky-bodies">
  <div className="sky-sun">
    <img src={sun} alt="" draggable={false} className="pixel-perfect" />
    <img src={sunset} alt="" draggable={false} className="pixel-perfect sky-sunset" />
  </div>
  <Moon />
  <div className="sky-clouds absolute inset-0 overflow-hidden">
    {CLOUDS.map((c, i) => (
      <img
        key={i}
        src={cloud}
        alt=""
        draggable={false}
        className="sky-cloud pixel-perfect"
        style={{ top: c.top, width: c.width, minWidth: "110px", animationDuration: `${c.duration}s`, animationDelay: `${c.delay}s` }}
      />
    ))}
  </div>
  </div>
</div>

<Fireworks />
<WeatherBack />
    </>
  );
}
