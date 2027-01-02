import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Volume2, X } from "lucide-react";
import Linkify from "./Linkify";
import { KIND_LABEL, countView, timeAgo } from "./feed";

/* The full post. Next and previous go through its slides, then on to the neighbouring post. */
export default function PostViewer({ posts, start, onClose }) {
  const [at, setAt] = useState({ post: start, slide: 0 });
  const [quiet, setQuiet] = useState(true); // videos start without sound; one tap turns it on for the rest too
  const dialogRef = useRef(null);
  const touch = useRef(null);

  const post = posts[at.post];
  const media = post.media[at.slide];
  const isFirst = at.post === 0 && at.slide === 0;
  const isLast = at.post === posts.length - 1 && at.slide === post.media.length - 1;

  useEffect(() => countView(post.id), [post.id]);

  const step = useCallback((by) => {
    setAt((now) => {
      const slide = now.slide + by;
      if (slide >= 0 && slide < posts[now.post].media.length) return { ...now, slide };
      const target = posts[now.post + by];
      return target ? { post: now.post + by, slide: by > 0 ? 0 : target.media.length - 1 } : now;
    });
  }, [posts]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    dialog.focus(); // not the video, or the arrow keys would wind it instead of changing post
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, []);

  const onKeyDown = (e) => {
    if (e.target.tagName === "VIDEO") return; // there the arrows wind the video
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };

  const onTouchStart = (e) => {
    const { clientX: x, clientY: y } = e.touches[0];
    const box = e.target.getBoundingClientRect();
    const onScrubber = e.target.tagName === "VIDEO" && y > box.bottom - 72;
    touch.current = e.touches.length > 1 || onScrubber ? null : { x, y };
  };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x, dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  };

  return (
    <dialog
      ref={dialogRef}
      className="pv"
      tabIndex={-1}
      aria-label={`${KIND_LABEL[post.kind].toLowerCase()} from ${timeAgo(post.created_at)}`}
      data-lenis-prevent
      onClose={onClose}
      onKeyDown={onKeyDown}
    >
      <div className="pv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onClick={(e) => { if (e.target === e.currentTarget) dialogRef.current.close(); }}>
        {media.type === "youtube" && (
          <iframe key={media.src} src={`${media.src}?rel=0`} title={post.caption.slice(0, 100) || "Video"} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        )}
        {media.type === "video" && (
          <video key={media.src} src={media.src} poster={media.still} muted={quiet} onVolumeChange={(e) => setQuiet(e.currentTarget.muted)} autoPlay controls loop={post.kind !== "video"} playsInline />
        )}
        {media.type === "image" && <img key={media.src} src={media.src} alt={post.caption.slice(0, 120) || "Photo"} draggable={false} />}
        {media.type === "video" && quiet && (
          <button type="button" className="pv-sound font-minecraft" onClick={() => setQuiet(false)}><Volume2 size={18} /> TAP FOR SOUND</button>
        )}
        {!isFirst && <button type="button" className="pv-arrow left-3" onClick={() => step(-1)} aria-label="Previous"><ChevronLeft size={22} /></button>}
        {!isLast && <button type="button" className="pv-arrow right-3" onClick={() => step(1)} aria-label="Next"><ChevronRight size={22} /></button>}
      </div>

      <div className="pv-side">
        <div className="font-minecraft text-sm text-[#ffd48a] pr-12">
          {KIND_LABEL[post.kind]} <span className="text-indigo-300">{timeAgo(post.created_at)}</span>
          {post.media.length > 1 && <span className="text-gray-400"> {at.slide + 1}/{post.media.length}</span>}
        </div>
        {post.caption && <p className="mt-3 text-gray-200 leading-relaxed whitespace-pre-line break-words"><Linkify>{post.caption}</Linkify></p>}
      </div>

      <button type="button" className="pv-close" onClick={() => dialogRef.current.close()} aria-label="Close"><X size={20} /></button>
    </dialog>
  );
}
