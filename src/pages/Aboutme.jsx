import React from "react";
import PS5 from "../components/PS5";
import NowPlayingVinyl from "../components/NowPlayingVinyl";
import { Mail, CalendarDays, FileText, Github, Linkedin, Instagram } from "lucide-react";
import NowPlayingWidget from "../components/NowPlayingWidget";
import CatIdle from "../components/CatIdle";
import CityWindow from "../components/CityWindow";
import { useInView } from "../hooks/useInView";
import contactData from "../assets/info/contact.json";

const XIcon = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const CONTACT_ICONS = {
  Email: Mail,
  "Book a call": CalendarDays,
  Resume: FileText,
  Instagram: Instagram,
  GitHub: Github,
  LinkedIn: Linkedin,
  X: XIcon,
};

const CONTACT_LINKS = contactData.map((link) => ({ ...link, Icon: CONTACT_ICONS[link.label] }));

const AboutMe = () => {
  const [sectionRef, sectionInView] = useInView({ threshold: 0.1 });
  const v = sectionInView ? "anim-visible" : "";

  return (
    <section
      id="about"
      ref={sectionRef}
      className="w-full min-h-screen bg-gray-900 text-white flex items-center justify-center px-6 py-16 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-black/30" />

      <div className="w-full max-w-7xl flex flex-col md:flex-row items-start md:items-center justify-between gap-12 relative z-10">

        {/* LEFT */}
        <div className="w-full md:w-1/2 flex flex-col items-center md:items-start">

          {/* The PS5 corner, in front of a full window onto the same city as the terrace, a floor or so below */}
          <div className={`cw-room no-select anim-fade-up delay-200 ${v}`}>
            <CityWindow />
            <div className="cw-scene flex items-end">
              <div className="scale-[2.5] lg:scale-[3.4] xl:scale-[4]">
                <PS5 />
              </div>
              <div className="absolute translate-y-[4rem] lg:translate-y-[6.8rem] xl:translate-y-[8rem] scale-[1.2] lg:scale-[1.36] xl:scale-[1.6]">
                <CatIdle />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="w-full md:w-1/2 flex flex-col justify-center">
          {/* Heading slides from left */}
          <div className={`flex items-center gap-4 mt-4 anim-fade-left delay-200 ${v}`}>
            <h1 className="font-arcade text-4xl md:text-5xl leading-none">
              ABOUT ME
            </h1>
          </div>

          {/* Bio fades in */}
          <p className={`text-base md:text-lg leading-relaxed mb-8 mt-6 anim-fade-in delay-300 ${v}`}>
            Hi, I'm <span className="font-bold">Pradnyesh Bhalekar</span>, a developer who enjoys
            building things from zero to a usable product.
            <br />
            I spend most of my time experimenting with ideas, developing apps, and
            refining them through constant iteration.
            <br />
            I'm interested in creating practical tools and platforms that
            solve real problems rather than just showcasing technology.
          </p>

          {/* Contact icons stagger in */}
          <div className="flex flex-wrap gap-4 sm:gap-6 mt-2">
            {CONTACT_LINKS.map(({ href, label, Icon }, i) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`relative group text-indigo-300 hover:text-indigo-200 transition anim-fade-up delay-${(i + 3) * 100} ${v}`}
              >
                <Icon size={28} />
                <span className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black text-white text-xs px-2 py-1 rounded-md pointer-events-none transition-all duration-200 whitespace-nowrap">
                  {label}
                </span>
              </a>
            ))}
          </div>

          {/* Now Playing fades in */}
          <div className={`mt-6 flex justify-center opacity-90 anim-fade-in delay-700 ${v}`}>
            <div className="scale-75 origin-center">
              <NowPlayingWidget />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutMe;
