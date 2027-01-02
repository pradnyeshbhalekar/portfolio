import React, { useEffect, useRef } from "react";
import { Images, Play } from "lucide-react";
import Linkify from "./Linkify";
import { KIND_LABEL, countView, timeAgo } from "./feed";

// A reel in the list: plays without sound while it is properly on screen.
function ReelPreview({ media }) {
  const ref = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const video = ref.current;
    const observer = new IntersectionObserver(
      ([entry]) => (entry.intersectionRatio >= 0.6 ? video.play().catch(() => {}) : video.pause()),
      { threshold: [0, 0.6] }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);
  return <video ref={ref} src={media.src} poster={media.still} muted loop playsInline preload="none" />;
}

// A note has nothing to open, so having it on screen for a moment is what counts as a view.
function ReadNote({ id, className, children }) {
  const ref = useRef(null);
  useEffect(() => {
    let timer;
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        if (entry.isIntersecting) timer = setTimeout(() => countView(id), 1500);
      },
      { threshold: 0.6 }
    );
    observer.observe(ref.current);
    return () => { clearTimeout(timer); observer.disconnect(); };
  }, [id]);
  return <article ref={ref} className={className}>{children}</article>;
}

/* One post in the list. They are all the same size, so the rows stay even; a note is all words, on amber. */
export default function PostCard({ post, onOpen }) {
  const { kind, media } = post;
  const [first] = media;
  const opens = kind === "blog" || media.length > 0;

  const inside = (
    <>
      {first && (
        <span className="pc-media">
          {kind === "reel" ? <ReelPreview media={first} /> : <img src={first.still} alt="" loading="lazy" draggable={false} />}
          {(kind === "video" || kind === "reel") && <span className="pc-badge"><Play size={16} fill="currentColor" /></span>}
          {media.length > 1 && <span className="pc-badge font-minecraft"><Images size={16} /> {media.length}</span>}
        </span>
      )}
      <span className="pc-body">
        <span className="pc-meta font-minecraft">
          <span>{kind === "note" && post.done ? "COOKED" : KIND_LABEL[kind]}</span>
          <span>{timeAgo(post.created_at)}</span>
        </span>
        {post.title && <span className="pc-title">{post.title}</span>}
        {post.caption && <span className="pc-text">{opens ? post.caption : <Linkify>{post.caption}</Linkify>}</span>}
        {kind === "blog" && <span className="pc-foot font-minecraft">{post.minutes} MIN READ</span>}
      </span>
    </>
  );

  const className = `pc pc-${kind}${post.done ? " pc-done" : ""}`;
  if (!opens) return <ReadNote id={post.id} className={className}>{inside}</ReadNote>;
  return (
    <a
      href={`?post=${post.id}`}
      className={className}
      aria-label={`${KIND_LABEL[kind].toLowerCase()}, ${timeAgo(post.created_at)}: ${(post.title || post.caption || "open").slice(0, 100)}`}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // new tabs still work
        e.preventDefault();
        onOpen(post.id);
      }}
    >
      {inside}
    </a>
  );
}
