import React from "react";
import { X } from "lucide-react";
import { KIND_LABEL, markSeen, timeAgo, unseenPosts, usePosts } from "./feed";
import "./NewPostNotice.css";

/* The notification on the home screen: there until the visitor closes it or has seen the posts page. */
export default function NewPostNotice() {
  const fresh = unseenPosts(usePosts());
  if (!fresh.length) return null;
  const [post] = fresh;
  const still = post.media[0]?.still;

  return (
    <div className="np-wrap" role="status">
      <div className="np">
        <a href="/cooking/" className="np-open">
          {still && <img src={still} alt="" draggable={false} />}
          <span className="min-w-0">
            <span className="np-title font-minecraft">
              {fresh.length > 1 ? `${fresh.length} FRESH POSTS` : post.kind === "note" ? "NOW COOKING" : `FRESH ${KIND_LABEL[post.kind]}`}
              <span className="text-indigo-300"> {timeAgo(post.created_at)}</span>
            </span>
            <span className="np-text">{post.title || post.caption || "See what's cooking"}</span>
          </span>
        </a>
        <button type="button" className="np-close" onClick={markSeen} aria-label="Dismiss"><X size={16} /></button>
      </div>
    </div>
  );
}
