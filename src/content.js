import { useSyncExternalStore } from "react";
import experience from "./assets/info/experience.json";
import projects from "./assets/info/project.json";
import skills from "./assets/info/skills.json";

/* Projects, skills and experience, and the order of those sections. They come from the backend, where the studio edits them. Until it has answered,
   and for anything never saved there, the site shows what the last visit got, or else the files it was built with. */
const API = import.meta.env.VITE_API_BASE_URL;
const CACHE_KEY = "site-content";
const BUILT_IN = { projects, skills, experience, order: ["projects", "experience", "skills"] };

function pick(saved) {
  return Object.fromEntries(Object.entries(BUILT_IN).map(([name, items]) => [name, Array.isArray(saved?.[name]) ? saved[name] : items]));
}
function cached() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY)); } catch { return null; }
}

let state = pick(cached());
const listeners = new Set();
let loading;

export function loadContent() {
  loading ??= (async () => {
    const res = await fetch(`${API}/api/content`);
    if (!res.ok) throw new Error(`Content: ${res.status}`);
    const saved = await res.json();
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(saved)); } catch { /* private mode: do without */ }
    state = pick(saved);
    listeners.forEach((listener) => listener());
    return state;
  })().catch((err) => { loading = undefined; throw err; });
  return loading;
}

function subscribe(listener) {
  listeners.add(listener);
  if (API && !loading) loadContent().catch((err) => console.warn("Could not load the latest content", err));
  return () => listeners.delete(listener);
}

export const getContent = () => state;
export const useContent = (section) => useSyncExternalStore(subscribe, () => state[section]);
