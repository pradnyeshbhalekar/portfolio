import { requireAdmin } from "./auth.js";
import { database, tableMaker } from "./db.js";
import { HttpError } from "./http.js";

/* The home page's projects, skills and experience, and the order those three come in, edited in the studio. Each is one list, in the order it is
   shown. A section that was never saved is null, and the site then shows what it was built with (src/assets/info). */
const table = tableMaker("content (section TEXT PRIMARY KEY, items JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())");

const bad = (message) => new HttpError(400, message);

const text = (longest, required = false) => (value, name) => {
  if (value != null && typeof value !== "string") throw bad(`The ${name} has to be text.`);
  const trimmed = (value ?? "").trim();
  if (required && !trimmed) throw bad(`The ${name} is missing.`);
  if (trimmed.length > longest) throw bad(`The ${name} can be ${longest} characters at most.`);
  return trimmed || undefined;
};
const link = (value, name) => {
  const address = text(1000)(value, name);
  if (address && (!URL.canParse(address) || new URL(address).protocol !== "https:")) throw bad(`The ${name} has to start with https://`);
  return address;
};
// one of the site's own pictures, or an uploaded one
const picture = (value, name) => (typeof value === "string" && /^\/projects\/[\w-]+\.(png|jpe?g|webp)$/.test(value) ? value : link(text(1000, true)(value, name), name));
const list = (most, check) => (value, name) => {
  if (value == null) return undefined;
  if (!Array.isArray(value) || value.length > most) throw bad(`The ${name} can have ${most} entries at most.`);
  const items = value.map((item) => check(item, name)).filter((item) => item !== undefined);
  return items.length ? items : undefined;
};
const shape = (fields) => (value) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw bad("One of the entries can't be read.");
  return Object.fromEntries(Object.entries(fields).map(([name, check]) => [name, check(value[name], name)]).filter(([, v]) => v !== undefined));
};
const milliseconds = (value) => (Number.isInteger(value) && value >= 1000 && value <= 60000 ? value : undefined);

const MOVABLE = ["projects", "experience", "skills"];

const SECTIONS = {
  order: (name) => { if (!MOVABLE.includes(name)) throw bad("Unknown section."); return name; },
  projects: shape({
    title: text(80, true), description: text(600, true), img: picture, cover: text(40), duration: milliseconds,
    live: link, github: link, github2: link, pypi: link, techstack: list(20, text(40)),
  }),
  skills: shape({ category: text(60, true), skills: list(60, text(60)) }),
  experience: shape({
    company: text(80, true), role: text(120, true), type: text(30), duration: text(60, true), location: text(80), description: text(1000),
    highlights: list(20, text(600)), techstack: list(30, text(40)),
    earlier: list(10, shape({ role: text(120, true), type: text(30), duration: text(60, true) })), // roles before this one at the same company, newest first
  }),
};

/* `section` is what comes after /api/content/ */
export async function content(request, env, section) {
  if (request.method === "GET" && !section) {
    const query = database(env);
    await table(query);
    const saved = Object.fromEntries((await query("SELECT section, items FROM content")).map((row) => [row.section, row.items]));
    return Response.json(Object.fromEntries(Object.keys(SECTIONS).map((name) => [name, saved[name] ?? null])));
  }
  if (!Object.hasOwn(SECTIONS, section)) throw new HttpError(404, "Not found.");
  if (request.method !== "PUT") throw new HttpError(405, "That can't be done here.");
  await requireAdmin(request, env);
  const sent = (await request.json().catch(() => null))?.items;
  if (!Array.isArray(sent)) throw bad("The list is missing.");
  const items = list(60, SECTIONS[section])(sent, section) ?? [];
  if (section === "order" && (items.length !== MOVABLE.length || new Set(items).size !== MOVABLE.length)) throw bad("The order needs every section once.");
  const query = database(env);
  await table(query);
  await query("INSERT INTO content (section, items) VALUES ($1, $2) ON CONFLICT (section) DO UPDATE SET items = EXCLUDED.items, updated_at = now()", [section, JSON.stringify(items)]);
  return Response.json({ items });
}
