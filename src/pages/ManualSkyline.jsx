// src/components/ManualSkyline.jsx
import React from "react";
import CatIdle from "../components/CatIdle";
import HumanIdle from "../components/HumanIdle";
import Navbar from "../components/navbar"; 

import Terrace, { CatTree } from "../components/Terrace";
import CitySkyline from "../components/CitySkyline";
import SkyControls from "../components/SkyControls";
import Sky from "../components/Sky";
import useCityFit, { DESIGN_HEIGHT, DESIGN_WIDTH } from "../components/useCityFit";
import { Fog, WeatherFront } from "../components/Weather";
import NewPostNotice from "../posts/NewPostNotice";

export default function ManualSkyline() {
  const { scale, vw, cityZoom, cityShift } = useCityFit();

  // same proportions as the drawing (317 x 532), so he is never squashed
  const humanDesignWidthPx = 244;
  const humanDesignHeightPx = Math.round((humanDesignWidthPx * 532) / 317);
  const catDesignWidthPx = Math.round(0.14 * DESIGN_WIDTH);
  const catDesignHeightPx = Math.round(0.375 * DESIGN_HEIGHT);
  const liftPct = vw < 420 ? -8 : vw < 640 ? -6 : vw < 768 ? -5 : vw < 1024 ? -3 : -1;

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


        <Sky />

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
        <NewPostNotice />
      </div>
    </>
  );
}