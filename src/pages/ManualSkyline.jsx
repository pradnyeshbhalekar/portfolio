// src/components/ManualSkyline.jsx
import React, { useEffect, useState } from "react";
import CatIdle from "../components/CatIdle";
import HumanIdle from "../components/HumanIdle";
import Navbar from "../components/navbar"; 

// stars
import star1 from "../assets/stars/star1.png";
import star2 from "../assets/stars/star2.png";
import star3 from "../assets/stars/star3.png";


import Terrace, { CatTree } from "../components/Terrace";
import sun from "../assets/sky/sun.png";
import sunset from "../assets/sky/sunset.png";
import cloud from "../assets/sky/cloud.png";
import CitySkyline from "../components/CitySkyline";
import Fireworks from "../components/Fireworks";
import SkyControls from "../components/SkyControls";
import Moon from "../components/Moon";
import { Fog, WeatherBack, WeatherFront } from "../components/Weather";
import "../components/DaySky.css";

const CLOUDS = [
  { top: "14%", width: "15vw", duration: 150, delay: -40 },
  { top: "27%", width: "9vw", duration: 190, delay: -120 },
  { top: "9%", width: "11vw", duration: 170, delay: -95 },
  { top: "36%", width: "12vw", duration: 210, delay: -30 },
  { top: "20%", width: "10vw", duration: 180, delay: -65 },
  { top: "31%", width: "13vw", duration: 200, delay: -160 },
];

export default function ManualSkyline() {
  const DESIGN_WIDTH = 1400;
  const DESIGN_HEIGHT = 640;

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

const stars = [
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



  // same proportions as the drawing (317 x 532), so he is never squashed
  const humanDesignWidthPx = 244;
  const humanDesignHeightPx = Math.round((humanDesignWidthPx * 532) / 317);
  const catDesignWidthPx = Math.round(0.14 * DESIGN_WIDTH);
  const catDesignHeightPx = Math.round(0.375 * DESIGN_HEIGHT);
  const liftPct = vw < 420 ? -8 : vw < 640 ? -6 : vw < 768 ? -5 : vw < 1024 ? -3 : -1;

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

  const innerStyle = {
    width: `${DESIGN_WIDTH}px`,
    height: `${DESIGN_HEIGHT}px`,
    transform: `translate(-50%, ${liftPct}%) scale(${scale})`,
    transformOrigin: "center bottom"
  };

  return (
    <>
    <Navbar /> 
<div className="no-select w-full h-screen overflow-hidden relative pt-20" style={{ background: "linear-gradient(#13132e, #13132e) bottom / 100% 3rem no-repeat, linear-gradient(to bottom, #13133a, #1a1a4e 50%, #26266c)" }}>


{/* stars */}
<div
  className="sky-night absolute top-0 left-0 right-0 h-[100%] sm:h-[100%] lg:h-[80%] z-1 pointer-events-none"
  style={{
    maskImage: "linear-gradient(to bottom, black 70%, transparent 100%)",
    WebkitMaskImage: "linear-gradient(to bottom, black 70%, transparent 100%)",
  }}
>
  {stars.map((star, i) => (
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

        {/* inner design container */}
        <div className="absolute bottom-8 left-1/2 pointer-events-none" style={innerStyle} aria-hidden="true">
          {/* buildings */}
          <CitySkyline zoom={cityZoom} shift={cityShift} />
          <Fog />

          <Terrace />

          {/* Human - responsive with Tailwind scale */}
          <div
            className="
              absolute left-[31.3%] bottom-[-14%] sm:bottom-[-4.84%] z-[60]
              scale-[1.25]
              sm:scale-1
              md:scale-[1]
              lg:scale-[0.8]
            "
            style={{
              width: `${humanDesignWidthPx}px`,
              height: `${humanDesignHeightPx}px`,
              transformOrigin: "center bottom",
            }}
          >
            <HumanIdle fps={8} loop width={humanDesignWidthPx} height={humanDesignHeightPx} />
          </div>


          <div
            className="absolute left-[60%] bottom-[-38%] sm:bottom-[-45%] md:bottom-[-35%]  md:left-[55%] z-[60] scale-[2.5] sm:scale-[2.5] md:scale-[2] lg:scale-[1.8] lg:bottom-[-28%] lg:left-[52%]"
            style={{
              width: `${0.14 * DESIGN_WIDTH}px`,
              height: `${0.375 * DESIGN_HEIGHT}px`,
              transformOrigin: "center bottom"
            }}
          >
            {/* smaller on laptops and up, shrunk towards the foot of the tree so it stays on the floor */}
            <div className="origin-[4px_146px] lg:scale-[0.72]">
              <CatTree />
              <CatIdle fps={8} loop width={catDesignWidthPx} height={catDesignHeightPx} />
            </div>
          </div>
        </div>

        <WeatherFront />
        <SkyControls />
      </div>
    </>
  );
}