import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import CitySkyline from "../components/CitySkyline";
import Emoji from "../components/Emoji";
import Sky from "../components/Sky";
import SkyControls from "../components/SkyControls";
import { Fog, WeatherFront } from "../components/Weather";
import useCityFit, { DESIGN_HEIGHT, DESIGN_WIDTH } from "../components/useCityFit";
import Chef from "./Chef";
import Linkify from "./Linkify";
import PostViewer from "./PostViewer";
import PostCard from "./PostCard";
import { fetchPost, fetchPosts, markSeen, timeAgo, usePosts } from "./feed";
import "./CookingPage.css";

const BlogPost = lazy(() => import("./BlogPost")); // brings the Markdown renderer along

const FILTERS = [
  { label: "WORKING ON", kinds: ["note"] },
  { label: "BLOGS", kinds: ["blog"] },
  { label: "POSTS", kinds: ["photo", "carousel"] },
  { label: "REELS", kinds: ["reel"] },
  { label: "VIDEOS", kinds: ["video"] },
];

const EMPTY = {
  loading: "Heating the pan. The first visit of the day can take a minute.",
  ready: "No orders up yet. Come back soon.",
  failed: "The kitchen isn't answering. Try again in a few minutes.",
};

const postInUrl = () => new URLSearchParams(window.location.search).get("post");

// The open post lives in the address, so it can be shared and the back button closes it.
function useOpenPost() {
  const [id, setId] = useState(postInUrl);
  useEffect(() => {
    const onPop = () => setId(postInUrl());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const open = useCallback((next) => {
    window.history.pushState({ opened: true, y: window.scrollY }, "", `?post=${next}`);
    setId(next);
  }, []);
  const close = useCallback(() => {
    if (window.history.state?.opened) return window.history.back();
    window.history.replaceState(null, "", window.location.pathname);
    setId(null);
  }, []);
  return [id, open, close];
}

/* What's Cooking: everything Pradnyesh posts, on a page of its own at /cooking/. */
export default function CookingPage() {
  const feed = usePosts();
  const [filter, setFilter] = useState(null); // one of FILTERS, or null for everything
  const [filtered, setFiltered] = useState(null); // the first page of a filter
  const [older, setOlder] = useState([]); // pages after the first
  const [cursor, setCursor] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [trouble, setTrouble] = useState("");
  const [openId, open, close] = useOpenPost();
  const request = useRef(0);

  const first = filter ? filtered : feed;
  const posts = first ? [...first.posts, ...older] : [];
  const next = cursor === undefined ? first?.next : cursor;

  useEffect(() => {
    if (!feed.posts.length) return;
    const timer = setTimeout(markSeen, 1200);
    return () => clearTimeout(timer);
  }, [feed.posts]);

  // Only the latest request counts, so quick taps on the filters can't mix up their answers.
  const ask = async (question, onAnswer) => {
    const ticket = ++request.current;
    setBusy(true);
    setTrouble("");
    try {
      const answer = await fetchPosts(question);
      if (ticket === request.current) onAnswer(answer);
    } catch {
      if (ticket === request.current) setTrouble("Couldn't load those. Try again.");
    } finally {
      if (ticket === request.current) setBusy(false);
    }
  };

  const choose = (choice) => {
    setFilter(choice);
    setFiltered(null);
    setOlder([]);
    setCursor(undefined);
    request.current++;
    setBusy(false);
    setTrouble("");
    if (choice) ask({ kinds: choice.kinds }, setFiltered);
  };

  const more = () => ask({ kinds: filter?.kinds, before: next }, (page) => {
    setOlder((all) => [...all, ...page.posts]);
    setCursor(page.next);
  });

  const filters = FILTERS.filter((f) => f.kinds.some((k) => feed.kinds.includes(k)));

  return (
    <OpenPost id={openId} posts={posts} onClose={close}>
      <main>
        <Kitchen stove={feed.stove} message={feed.posts.length ? "" : EMPTY[feed.status]} />

        {feed.posts.length > 0 && (
          <section className="pass" aria-label="Posts">
            {filters.length > 1 && (
              <div className="pass-filters font-minecraft" role="group" aria-label="Show">
                {[null, ...filters].map((f) => (
                  <button key={f?.label ?? "ALL"} type="button" className="ck-button" aria-pressed={filter === f} onClick={() => choose(f)}>{f?.label ?? "ALL"}</button>
                ))}
              </div>
            )}
            <div className="pass-grid">
              {posts.map((post) => <PostCard key={post.id} post={post} onOpen={open} />)}
            </div>
            <div className="pass-more" role="status">
              {trouble && <p>{trouble}</p>}
              {trouble && !first
                ? <button type="button" className="ck-button font-minecraft" onClick={() => choose(filter)}>TRY AGAIN</button>
                : next && <button type="button" className="ck-button font-minecraft" disabled={busy} onClick={more}>{busy ? "COMING UP" : "OLDER POSTS"}</button>}
              {!first && busy && <p>Coming up…</p>}
            </div>
          </section>
        )}
      </main>
    </OpenPost>
  );
}

function Header() {
  return (
    <header className="ck-header">
      <a href="/" className="font-arcade text-2xl text-indigo-300 tracking-wider select-none">PRADNYESH</a>
      <a href="/" className="font-arcade text-md text-gray-300 hover:text-indigo-300 select-none py-2">HOME</a>
    </header>
  );
}

/* The home page's city, seen from the kitchen. */
function City() {
  const { scale, cityZoom, cityShift } = useCityFit();
  return (
    <div className="kitchen-city" style={{ width: DESIGN_WIDTH, height: DESIGN_HEIGHT, "--scale": scale }} aria-hidden="true">
      <CitySkyline zoom={cityZoom} shift={cityShift} />
      <Fog />
    </div>
  );
}

function Kitchen({ stove, message }) {
  return (
    <div className="kitchen-page">
      <section className="kitchen" aria-label="The kitchen">
        <Sky />
        <City />
        <StringLights />
        <Header />
        <div className="kitchen-layout"><Chef /></div>
        <WeatherFront />
        <div className="counter" aria-hidden="true" />
        <SkyControls />
      </section>
      <div className="kitchen-board">
        <div className="kitchen-words">
          <h1 className="font-arcade text-[min(11.4cqw,3rem)] whitespace-nowrap leading-tight text-indigo-300 [word-spacing:0.15em]">
            {/* this font floats its apostrophe too high and too far right */}
            WHAT<span className="relative top-[0.1em] -ml-[0.2em]">'</span>S COOKING<Emoji className="text-[0.85em] ml-[0.2em]">😎</Emoji>
          </h1>
          {message && <p className="mt-6 text-lg text-gray-200" role="status">{message}</p>}
          {stove.length > 0 && (
            <div className="stove">
              <h2 className="font-minecraft text-sm text-[#ffd48a]">ON THE STOVE</h2>
              <ul>
                {stove.map((note) => (
                  <li key={note.id}>
                    <p className="line-clamp-3 whitespace-pre-line break-words"><Linkify>{note.caption}</Linkify></p>
                    <span className="font-minecraft text-xs text-indigo-300">{timeAgo(note.created_at)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const BULBS = Array.from({ length: 23 }, (_, i) => i);
function StringLights() {
  // three swags of wire; each bulb hangs from its point on the curve
  const wire = (x) => 6 + 26 * (1 - Math.pow(((x % 40) - 20) / 20, 2));
  return (
    <div className="lights" aria-hidden="true">
      <svg viewBox="0 0 120 40" preserveAspectRatio="none"><path d="M0 6Q20 58 40 6Q60 58 80 6Q100 58 120 6" fill="none" stroke="#0d0d26" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
      {BULBS.map((i) => { const x = 2.6 + i * 5.2; return <i key={i} style={{ left: `${(x / 120) * 100}%`, top: `${(wire(x) / 40) * 100}%`, "--n": i % 5 }} />; })}
    </div>
  );
}

/* The opened post: a blog takes over the page, anything else opens on top of it. */
function OpenPost({ id, posts, onClose, children }) {
  const [fetched, setFetched] = useState({}); // id → post, or "missing" / "failed"
  const listed = posts.find((p) => p.id === id);
  const wanted = id && !fetched[id] && (!listed || listed.kind === "blog") ? id : null; // the list has no blog texts

  useEffect(() => {
    if (!wanted) return;
    let live = true;
    fetchPost(wanted)
      .catch((err) => (err.missing ? "missing" : "failed"))
      .then((post) => { if (live) setFetched((all) => ({ ...all, [wanted]: post })); });
    return () => { live = false; };
  }, [wanted]);

  const post = id ? fetched[id] ?? (listed?.kind === "blog" ? null : listed) : null;
  const reading = id && (!post || typeof post === "string" || post.kind === "blog");

  // Leaving a blog puts the page back where it was.
  const scroll = useRef(0);
  useEffect(() => {
    if (!reading) { window.scrollTo(0, scroll.current); return; }
    scroll.current = window.history.state?.y ?? 0;
  }, [reading]);

  if (reading) {
    const waiting = <p className="blog text-gray-300" role="status">Plating up…</p>;
    return (
      <div className="cooking pt-20 relative">
        <Header />
        {!post ? waiting : typeof post === "string" ? (
          <div className="blog">
            <p className="text-lg mb-6">{post === "missing" ? "That post isn't here any more." : "The kitchen isn't answering. Try again in a few minutes."}</p>
            <button type="button" className="ck-button font-minecraft" onClick={onClose}>BACK TO THE KITCHEN</button>
          </div>
        ) : <Suspense fallback={waiting}><BlogPost post={post} onClose={onClose} /></Suspense>}
      </div>
    );
  }

  const viewable = posts.filter((p) => p.kind !== "blog" && p.media.length);
  const at = viewable.findIndex((p) => p.id === id);
  return (
    <div className="cooking">
      {children}
      {post && <PostViewer posts={at === -1 ? [post] : viewable} start={Math.max(at, 0)} onClose={onClose} />}
    </div>
  );
}
