import React, { useState } from "react";
import { api } from "./api";

const SHOWN = 3; // how many the cooking page shows (see listPosts in worker/posts.js)

/* What is being worked on: the "Working on" posts that aren't done. `children` are their rows. */
export default function Stove({ count, onAdd, onError, children }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const add = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      onAdd(await api("", { method: "POST", body: { kind: "note", caption: text, media: [] } }));
      setText("");
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mb-10" aria-label="On the stove">
      <h2 className="font-minecraft text-indigo-300 mb-4">On the stove</h2>
      {count > 0 && <ul className="grid gap-3 mb-3">{children}</ul>}
      {count > SHOWN && <p className="mb-3 text-gray-300">Your cooking page shows the newest {SHOWN}.</p>}
      <form className="flex flex-wrap gap-3" onSubmit={add}>
        <div className="flex-1 basis-60">
          <input type="text" aria-label="What are you working on?" placeholder="What are you working on?" maxLength={2200} value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <button type="submit" className="st-button" disabled={!text.trim() || busy}>{busy ? "Adding…" : "Put on the stove"}</button>
      </form>
    </section>
  );
}
