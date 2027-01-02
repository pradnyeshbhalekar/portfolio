import React from "react";

const Duration = ({ children }) => (
  <span className="inline-block shrink-0 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-mono text-[11px] md:text-xs px-2 py-0.5 rounded-md whitespace-nowrap">{children}</span>
);

const Type = ({ children }) => (
  <span className="inline-block align-middle bg-emerald-500/10 border border-emerald-400/40 text-emerald-200 text-[11px] md:text-xs font-medium px-2 py-0.5 rounded-md whitespace-nowrap">{children}</span>
);

/* Several roles at one company, the current one on top, joined by a line. */
function Progression({ roles }) {
  return (
    <ol className="mt-3">
      {roles.map((step, i) => (
        <li key={i} className="relative pl-6 pb-4 last:pb-0">
          {i < roles.length - 1 && <span className="absolute left-[5px] top-3 -bottom-2 w-0.5 bg-indigo-500/40" aria-hidden="true" />}
          <span className={`absolute left-0 top-[7px] md:top-2 w-3 h-3 rounded-full border-2 border-indigo-400 ${i === 0 ? "bg-indigo-400" : "bg-gray-800"}`} aria-hidden="true" />
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-1 md:gap-4">
            <span className="flex flex-wrap items-center gap-2">
              {i === 0
                ? <h2 className="font-bold text-base sm:text-lg md:text-xl leading-snug text-indigo-300">{step.role}</h2>
                : <span className="text-sm md:text-base text-gray-300">{step.role}</span>}
              {step.type && <Type>{step.type}</Type>}
            </span>
            <span><Duration>{step.duration}</Duration></span>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* One company in the experience section. With `earlier` roles it shows how the job grew, say from intern to full-time. */
export default function ExperienceCard({ exp }) {
  const grew = exp.earlier?.length > 0;
  return (
    <div className="bg-gray-800/60 backdrop-blur-sm rounded-xl p-4 md:p-6 border border-gray-600/50 shadow-xl transition-all duration-300 hover:border-indigo-400/50 hover:bg-gray-800/90 hover:shadow-indigo-500/10">
      {grew ? (
        <div className="mb-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="text-base md:text-lg text-gray-100 font-semibold">{exp.company}</h3>
            {exp.location && <span className="text-gray-400 text-xs uppercase tracking-widest">{exp.location}</span>}
          </div>
          <Progression roles={[exp, ...exp.earlier]} />
        </div>
      ) : (
        <div className="flex flex-col-reverse md:flex-row md:items-start justify-between gap-2 md:gap-4 mb-3">
          <div>
            <span className="flex flex-wrap items-center gap-2">
              <h2 className="font-bold text-base sm:text-lg md:text-xl leading-snug text-indigo-300">{exp.role}</h2>
              {exp.type && <Type>{exp.type}</Type>}
            </span>
            <h3 className="text-sm sm:text-base md:text-lg text-gray-300 font-medium">{exp.company}</h3>
          </div>
          <div className="flex flex-col items-start md:items-end shrink-0">
            <Duration>{exp.duration}</Duration>
            {exp.location && <span className="mt-1 text-gray-400 text-xs uppercase tracking-widest">{exp.location}</span>}
          </div>
        </div>
      )}

      {exp.description && <p className="text-gray-300 text-[13px] md:text-sm leading-relaxed mb-3 md:mb-4 last:mb-0">{exp.description}</p>}

      {exp.highlights?.length > 0 && (
        <ul className="space-y-2 mb-4">
          {exp.highlights.map((highlight, i) => (
            <li key={i} className="text-gray-400 text-[13px] md:text-sm leading-relaxed flex items-start gap-2.5">
              <span className="mt-[0.55em] w-1.5 h-1.5 shrink-0 bg-indigo-400" />
              <span>{highlight}</span>
            </li>
          ))}
        </ul>
      )}

      {exp.techstack?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-3 border-t border-gray-700">
          {exp.techstack.map((tech, i) => (
            <span key={i} className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-md text-[11px] md:text-xs font-medium">{tech}</span>
          ))}
        </div>
      )}
    </div>
  );
}
