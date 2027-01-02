import React, { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import ExperienceCard from "../components/ExperienceCard";
import { getContent, loadContent } from "../content";
import GamePicker from "./GamePicker";
import ListEditor from "./ListEditor";
import { LIMITS, call, uploadFile } from "./api";

const byComma = { show: (v) => (v ?? []).join(", "), read: (t) => t.split(",").map((x) => x.trim()).filter(Boolean) };
const byLine = { show: (v) => (v ?? []).join("\n"), read: (t) => t.split("\n").map((x) => x.trim()).filter(Boolean) };
const TYPES = ["", "Internship", "Full-time", "Part-time", "Contract", "Freelance"];
const thisMonth = () => new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="block mb-2 text-gray-300">{label}</span>
      {children}
      {hint && <span className="block mt-1 text-sm text-gray-400">{hint}</span>}
    </label>
  );
}

/* Keeps a list as the text being typed, so commas and new lines don't jump about. */
function ListField({ label, hint, value, as, rows, onChange }) {
  const [text, setText] = useState(() => as.show(value));
  const props = { value: text, onChange: (e) => { setText(e.target.value); onChange(as.read(e.target.value)); } };
  return <Field label={label} hint={hint}>{rows ? <textarea rows={rows} {...props} /> : <input type="text" {...props} />}</Field>;
}

const Type = ({ value, onChange }) => (
  <select value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
    {TYPES.map((t) => <option key={t} value={t}>{t || "Not shown"}</option>)}
  </select>
);

function useItem(item) {
  const [draft, setDraft] = useState(item);
  const set = (name) => (value) => setDraft((d) => ({ ...d, [name]: value }));
  const typed = (name) => ({ value: draft[name] ?? "", onChange: (e) => set(name)(e.target.value) });
  return { draft, set, typed };
}

function Buttons({ ready, busy, onSave, onCancel }) {
  return (
    <div className="flex gap-3">
      <button type="button" className="st-button st-primary" disabled={!ready || busy} onClick={onSave}>{busy ? "Saving…" : "Save"}</button>
      <button type="button" className="st-button" disabled={busy} onClick={onCancel}>Cancel</button>
    </div>
  );
}

const filled = (item, ...names) => names.every((name) => item[name]?.trim());

function ExperienceForm({ item, busy, onSave, onCancel }) {
  const { draft, set, typed } = useItem(item);
  const earlier = draft.earlier ?? [];
  const setEarlier = (at, patch) => set("earlier")(earlier.map((role, i) => (i === at ? { ...role, ...patch } : role)));
  return (
    <div className="st-form">
      <div>
        <p className="mb-2 text-gray-300">Preview</p>
        <div className="st-site"><ExperienceCard exp={{ ...draft, company: draft.company || "Company", role: draft.role || "Role", duration: draft.duration || "Dates" }} /></div>
      </div>
      <Field label="Company"><input type="text" maxLength={80} {...typed("company")} /></Field>
      <Field label="Role"><input type="text" maxLength={120} {...typed("role")} /></Field>
      <Field label="Kind of job"><Type value={draft.type} onChange={set("type")} /></Field>
      <Field label="Dates"><input type="text" maxLength={60} placeholder="Jan 2027 – Present" {...typed("duration")} /></Field>

      {earlier.map((role, i) => (
        <fieldset key={i} className="st-earlier">
          <legend className="px-2 text-[#ffd48a]">Before that</legend>
          <Field label="Role"><input type="text" maxLength={120} value={role.role} onChange={(e) => setEarlier(i, { role: e.target.value })} /></Field>
          <Field label="Kind of job"><Type value={role.type} onChange={(type) => setEarlier(i, { type })} /></Field>
          <Field label="Dates"><input type="text" maxLength={60} value={role.duration} onChange={(e) => setEarlier(i, { duration: e.target.value })} /></Field>
          <div><button type="button" className="st-quiet" onClick={() => set("earlier")(earlier.filter((_, n) => n !== i))}>Remove this role</button></div>
        </fieldset>
      ))}

      <Field label="Short description"><textarea rows={2} maxLength={1000} {...typed("description")} /></Field>
      <ListField label="Highlights" hint="One on each line." rows={8} as={byLine} value={item.highlights} onChange={set("highlights")} />
      <ListField label="Technologies" hint="Separated by commas." as={byComma} value={item.techstack} onChange={set("techstack")} />
      <Buttons ready={filled(draft, "company", "role", "duration") && earlier.every((role) => filled(role, "role", "duration"))} busy={busy} onSave={() => onSave(draft)} onCancel={onCancel} />
    </div>
  );
}

/* The same job after going full-time this month: today's role moves down a step. Only a start, to look over and save. */
function fullTime({ role, type, duration, earlier = [], ...rest }) {
  const month = thisMonth();
  return {
    ...rest,
    role: role.replace(/\s*\b(intern|internship|trainee)\b/gi, "").trim() || role,
    type: "Full-time",
    duration: `${month} – Present`,
    earlier: [{ role, type: type || "Internship", duration: duration.replace(/present/i, month) }, ...earlier],
  };
}
const isInternNow = (exp) => /present/i.test(exp.duration) && (exp.type === "Internship" || (!exp.type && /\bintern/i.test(exp.role)));

function ProjectForm({ item, busy, onSave, onCancel, onError }) {
  const { draft, set, typed } = useItem(item);
  const [uploading, setUploading] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > LIMITS.image) return onError(new Error("The picture has to be a photo or screenshot of up to 10 MB."));
    setUploading(true);
    try {
      const media = await uploadFile(file, { signal: new AbortController().signal, onProgress: () => {}, onProcessing: () => {} });
      set("img")(media.src);
      set("cover")(undefined); // the new picture takes the place of an animated cover
    } catch (err) {
      onError(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="st-form">
      <Field label="Name"><input type="text" maxLength={80} {...typed("title")} /></Field>
      <Field label="Description"><textarea rows={3} maxLength={600} {...typed("description")} /></Field>
      <Field label={uploading ? "Uploading picture…" : "Picture"} hint={draft.cover ? "This project has an animated cover. A new picture replaces it." : "A wide one, 16:9, looks best."}>
        {draft.img && <img src={draft.img} alt="" className="w-48 aspect-video object-cover mb-3" />}
        <input type="file" accept="image/*" disabled={uploading} onChange={(e) => upload(e.target.files[0])} />
      </Field>
      <Field label="Live link"><input type="url" placeholder="https://" {...typed("live")} /></Field>
      <Field label="Code link"><input type="url" placeholder="https://" {...typed("github")} /></Field>
      <ListField label="Technologies" hint="Separated by commas." as={byComma} value={item.techstack} onChange={set("techstack")} />
      <Buttons ready={filled(draft, "title", "description", "img") && !uploading} busy={busy} onSave={() => onSave(draft)} onCancel={onCancel} />
    </div>
  );
}

function SkillsForm({ item, busy, onSave, onCancel }) {
  const { draft, set, typed } = useItem(item);
  return (
    <div className="st-form">
      <Field label="Group"><input type="text" maxLength={60} {...typed("category")} /></Field>
      <ListField label="Skills" hint="Separated by commas, in the order they show." rows={4} as={byComma} value={item.skills} onChange={set("skills")} />
      <Buttons ready={filled(draft, "category") && draft.skills?.length > 0} busy={busy} onSave={() => onSave(draft)} onCancel={onCancel} />
    </div>
  );
}

const SECTION_NAMES = { projects: "Projects", experience: "Experience", skills: "Skills" };

/* The order of the sections, which the menu at the top of the site follows. */
function SectionOrder({ items, save, onError }) {
  const [busy, setBusy] = useState(false);
  const move = async (at, by) => {
    const next = [...items];
    [next[at], next[at + by]] = [next[at + by], next[at]];
    setBusy(true);
    try { await save(next); } catch (err) { onError(err); }
    setBusy(false);
  };
  return (
    <section className="mb-12" aria-label="Order of the sections">
      <h2 className="font-minecraft text-indigo-300 mb-4">Order of the sections</h2>
      <ol className="grid gap-2">
        {items.map((name, i) => (
          <li key={name} className="st-row items-center">
            <p className="flex-1 font-semibold">{SECTION_NAMES[name]}</p>
            <div className="flex gap-2">
              <button type="button" className="st-quiet" disabled={busy || i === 0} aria-label={`Move ${SECTION_NAMES[name]} up`} onClick={() => move(i, -1)}><ChevronUp size={18} /></button>
              <button type="button" className="st-quiet" disabled={busy || i === items.length - 1} aria-label={`Move ${SECTION_NAMES[name]} down`} onClick={() => move(i, 1)}><ChevronDown size={18} /></button>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* Everything on the home page that can be changed here. */
export default function HomeEditor({ onError }) {
  const [content, setContent] = useState(null);
  const [trouble, setTrouble] = useState("");

  // editing starts from what is really saved, so an old copy can't overwrite it
  useEffect(() => {
    loadContent().then(() => setContent(getContent())).catch(() => setTrouble("Couldn't load your projects, skills and experience. Reload the page to try again."));
  }, []);

  const section = (name) => ({
    items: content[name],
    onError,
    save: async (next) => {
      const { items } = await call(`/api/content/${name}`, { method: "PUT", body: { items: next } });
      setContent((all) => ({ ...all, [name]: items }));
    },
  });

  return (
    <>
      <GamePicker onError={onError} />
      {trouble && <p role="alert">{trouble}</p>}
      {!content && !trouble && <p className="text-gray-300">Loading…</p>}
      {content && (
        <>
          <SectionOrder {...section("order")} />
          <ListEditor
            {...section("experience")} title="Experience" one="job" editor={ExperienceForm}
            name={(exp) => exp.role} about={(exp) => `${exp.company}, ${exp.duration}`}
            extra={(exp, edit, disabled) => isInternNow(exp) && <button type="button" className="st-quiet" disabled={disabled} onClick={() => edit(fullTime(exp))}>I went full-time</button>}
          />
          <ListEditor {...section("projects")} title="Projects" one="project" editor={ProjectForm} name={(p) => p.title} about={(p) => p.description} picture={(p) => p.img} />
          <ListEditor {...section("skills")} title="Skills" one="group" editor={SkillsForm} name={(s) => s.category} about={(s) => (s.skills ?? []).join(", ")} />
        </>
      )}
    </>
  );
}
