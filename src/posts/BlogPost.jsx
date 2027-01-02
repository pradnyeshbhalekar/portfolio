import React, { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import Markdown from "./Markdown";
import { countView } from "./feed";

/* A blog, on its own reading page (/cooking/?post=…, so it can be shared). */
export default function BlogPost({ post, onClose }) {
  useEffect(() => {
    const before = document.title;
    document.title = `${post.title} - Pradnyesh`;
    window.scrollTo(0, 0);
    return () => { document.title = before; };
  }, [post.title]);

  useEffect(() => countView(post.id), [post.id]);

  const date = new Date(post.created_at).toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" });

  return (
    <article className="blog">
      <button type="button" className="ck-button font-minecraft" onClick={onClose}><ArrowLeft size={16} /> KITCHEN</button>
      <h1>{post.title}</h1>
      <div className="font-minecraft text-sm text-[#ffd48a]">{date} <span className="text-indigo-300 ml-2">{post.minutes} min read</span></div>
      {post.media[0] && <img src={post.media[0].src} alt="" className="blog-cover" />}
      <Markdown>{post.body}</Markdown>
      <button type="button" className="ck-button font-minecraft mt-14" onClick={onClose}><ArrowLeft size={16} /> BACK TO THE KITCHEN</button>
    </article>
  );
}
