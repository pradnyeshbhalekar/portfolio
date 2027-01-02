import { useSyncExternalStore } from "react";

/* The posts feed. This site only ever reads it; posting happens in the studio (src/studio).
   The last feed is kept in localStorage, so returning visitors see posts straight away while the
   free backend wakes up. */
const API = import.meta.env.VITE_API_BASE_URL;
const DUMMY = import.meta.env.DEV && import.meta.env.VITE_DUMMY_POSTS === "true"; // made-up posts, see ./dummy
const CACHE_KEY = "posts-feed";
const SEEN_KEY = "posts-seen";
const NEW_FOR_DAYS = 14; // after this a post is no longer announced, even to somebody who missed it

const storage = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: do without */ }
  },
};

// `kinds` are the kinds of post there are, `stove` the notes on what is being worked on now.
let state = { posts: [], next: null, stove: [], kinds: [], ...storage.get(CACHE_KEY), status: "loading", seen: storage.get(SEEN_KEY) ?? "" };
const listeners = new Set();
let started = false;

function set(patch) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

async function get(path) {
  if (DUMMY) return (await import("./dummy")).dummyPosts(path);
  const res = await fetch(`${API}/api/posts${path}`);
  if (!res.ok) throw Object.assign(new Error(`Posts: ${res.status}`), { missing: res.status === 404 });
  return res.json();
}

export const fetchPosts = ({ kinds = [], before = "" }) => get(`?${new URLSearchParams({ kind: kinds.join(","), before })}`);
export const fetchPost = (id) => get(`/${encodeURIComponent(id)}`);

async function load() {
  try {
    const feed = await get("");
    if (!DUMMY) storage.set(CACHE_KEY, feed);
    set({ ...feed, status: "ready" });
  } catch (err) {
    console.warn("Could not load posts", err);
    set({ status: "failed" });
  }
}

function subscribe(listener) {
  listeners.add(listener);
  if (!started) {
    started = true;
    load();
  }
  return () => listeners.delete(listener);
}

export const usePosts = () => useSyncExternalStore(subscribe, () => state);

// Post ids start with the time they were made, so a later post always has a bigger id.
export function markSeen() {
  const newest = state.posts[0]?.id;
  if (!newest || newest <= state.seen) return;
  storage.set(SEEN_KEY, newest);
  set({ seen: newest });
}

// Coming back with the back button can restore the home page as it was left, notification and all.
window.addEventListener("pageshow", (e) => {
  if (e.persisted) set({ seen: storage.get(SEEN_KEY) ?? "" });
});

// Tells the backend a post was looked at: once a day per post from this browser.
const VIEWED_KEY = "posts-viewed";
export function countView(id) {
  if (DUMMY) return;
  const today = new Date().toISOString().slice(0, 10);
  const saved = storage.get(VIEWED_KEY);
  const viewed = saved?.day === today ? saved.ids : [];
  if (viewed.includes(id)) return;
  storage.set(VIEWED_KEY, { day: today, ids: [...viewed, id] });
  fetch(`${API}/api/posts/${id}/view`, { method: "POST", keepalive: true }).catch(() => {}); // a missed view is no loss
}

export function unseenPosts({ posts, seen }) {
  const cutoff = Date.now() - NEW_FOR_DAYS * 86400000;
  return posts.filter((p) => p.id > seen && Date.parse(p.created_at) > cutoff);
}

export const KIND_LABEL = { reel: "REEL", carousel: "CAROUSEL", photo: "PHOTO", video: "VIDEO", blog: "BLOG", note: "WORKING ON" };

export function timeAgo(iso) {
  const minutes = Math.max(0, (Date.now() - Date.parse(iso)) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${Math.floor(minutes)}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  if (minutes < 10080) return `${Math.floor(minutes / 1440)}d ago`;
  return new Date(iso).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
}
