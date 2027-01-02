import React from "react";
import Laptop from "../components/Laptop";
import CatSleep from "../components/CatSleep";
import ExperienceCard from "../components/ExperienceCard";
import { useContent } from "../content";
import { useInView } from "../hooks/useInView";

const Experience = () => {
  const experiences = useContent("experience");
  const [sectionRef, sectionInView] = useInView({ threshold: 0.02 });
  const v = sectionInView ? "anim-visible" : "";

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="w-full min-h-screen bg-gray-900 text-white px-4 md:px-6 py-10 md:py-16 relative overflow-hidden"
    >
      {/* subtle top separator */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
      {/* Floor - Fixed at the bottom of the section (desktop only, it cuts through the cards on phones) */}
      <div className="hidden lg:block absolute bottom-0 left-0 right-0 h-24 bg-black/40 z-0"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col lg:flex-row items-start gap-4 md:gap-12">

          {/* LEFT — Sticky & Vertically Centered Character Scene */}
          <div className={`w-full lg:w-2/5 xl:w-1/3 lg:h-screen lg:sticky lg:top-20 flex items-center justify-center pt-16 pb-14 sm:pt-20 sm:pb-6 lg:py-0 anim-fade-left delay-100 ${v}`}>
            <div className="relative flex items-end">
              {/* Laptop */}
              <div className="relative transform scale-[2] sm:scale-[2.2] md:scale-[2.8] lg:scale-[3]">
                <Laptop />

                {/* Cat on the desk — inside the scaled scene so it keeps the same size and spot at every breakpoint */}
                <div className="absolute left-[56px] top-[38px] w-max origin-top-left scale-[0.3]">
                  <CatSleep />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — Experience Content */}
          <div className="w-full lg:w-3/5 xl:w-2/3 lg:py-24">
            <h1 className={`font-arcade text-3xl md:text-5xl lg:text-6xl mb-6 md:mb-16 text-center lg:text-left anim-fade-left delay-200 ${v}`}>
              EXPERIENCE
            </h1>

            {experiences.length > 0 && (
              <div className="relative border-l-2 border-indigo-500/30 ml-2 md:ml-6 pl-5 md:pl-10 space-y-5 md:space-y-8 pb-2 md:pb-20">
                {experiences.map((exp, index) => (
                  <div
                    key={index}
                    className={`relative anim-fade-right ${v}`}
                    style={{ transitionDelay: `${(index + 2) * 150}ms` }}
                  >
                    {/* Timeline Dot — centered on the 2px line: -(padding-left + 7px) */}
                    <div className="absolute -left-[27px] md:-left-[47px] top-5 md:top-8 w-3 h-3 rounded-full bg-indigo-500 shadow-[0_0_10px_#6366f1]" />

                    <ExperienceCard exp={exp} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;