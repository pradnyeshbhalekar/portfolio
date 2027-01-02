import React, { Suspense, lazy, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, X } from "lucide-react";
import { KIND_LABEL, timeAgo } from "../posts/feed";
import HomeEditor from "./HomeEditor";
import Stove from "./Stove";
import { LIMITS, api, signIn, signOut, uploadFile } from "./api";
import "./studio.css";

const Markdown = lazy(() => import("../posts/Markdown"));

const MAX_CAPTION = 2200;
const MAX_TITLE = 140;

const TYPES = [
  { id: "media", tab: "Photos or video", files: 10, hint: "One upright video is a reel, a wide one is a video. Two or more files make a carousel.", caption: "Caption" },
  { id: "blog", tab: "Blog", files: 1, imagesOnly: true, hint: "Cover image (optional)", caption: "Short intro (optional)" },
  { id: "note", tab: "Working on", files: 1, hint: "Photo or video (optional)", caption: "What are you working on?" },
  { id: "youtube", tab: "Long video", files: 0, caption: "Caption" },
];

const NO_VIEWS = { total: 0, week: 0 };
const viewsText = ({ total, week }) => `${total.toLocaleString()} ${total === 1 ? "view" : "views"}${total ? `, ${week.toLocaleString()} in the last 7 days` : ""}`;

function youtubeId(link) {
  return link.trim().match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})(?![\w-])/)?.[1];
}

function loadGoogle() {
  if (window.google?.accounts) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.onload = resolve;
    script.onerror = () => reject(new Error("Couldn't load Google sign-in. An ad blocker may be stopping it."));
    document.head.append(script);
  });
}

function SignIn({ onToken }) {
  const buttonRef = useRef(null);
  const [status, setStatus] = useState("Loading sign-in…");

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const [{ google_client_id }] = await Promise.all([api("/studio"), loadGoogle()]);
        if (!live) return;
        if (!google_client_id) throw new Error("GOOGLE_CLIENT_ID isn't set on the backend yet.");
        window.google.accounts.id.initialize({ client_id: google_client_id, callback: ({ credential }) => onToken(credential) });
        window.google.accounts.id.renderButton(buttonRef.current, { theme: "filled_black", size: "large", shape: "rectangular" });
        setStatus("");
      } catch (err) {
        if (live) setStatus(err.message);
      }
    })();
    return () => { live = false; };
  }, [onToken]);

  return (
    <div className="st-signin">
      <div ref={buttonRef} />
      {status && <p className="text-gray-300">{status}</p>}
    </div>
  );
}

export default function Studio() {
  const [auth, setAuth] = useState("checking"); // out | checking | in
  const [entered, setEntered] = useState(false); // the backend has let this person in, so there may be a draft to keep
  const [error, setError] = useState("");
  const [posts, setPosts] = useState([]);
  const [notes, setNotes] = useState([]); // recent "Working on" posts, which may be further down than `posts` goes
  const [next, setNext] = useState(null);
  const [views, setViews] = useState({}); // post id → { total, week }
  const [page, setPage] = useState("cooking"); // which page of the site is being edited: cooking | home
  const [type, setType] = useState("media");
  const [drafts, setDrafts] = useState([]); // written by Claude, waiting to be looked over
  const forms = useRef({}); // type id → its Composer

  // Anything that fails lands here. A sign-in that has run out brings Google's button back, and the draft stays put.
  const fail = useCallback((err) => {
    setError(err.message);
    if (err.signedOut) setAuth("out");
  }, []);

  const enter = useCallback(
    () =>
      api("/me")
        .then(() => { setAuth("in"); setEntered(true); return Promise.all([api(), api("?kind=note"), api("/views"), api("/drafts").catch(() => ({ drafts: [] }))]); })
        .then(([feed, working, counts, waiting]) => { setPosts(feed.posts); setNotes([...feed.stove, ...working.posts]); setNext(feed.next); setViews(counts); setDrafts(waiting.drafts); }),
    []
  );

  const onToken = useCallback(async (token) => {
    setError("");
    setAuth("checking");
    try {
      await signIn(token);
      await enter();
    } catch (err) {
      setAuth("out");
      setError(err.message);
    }
  }, [enter]);

  // Somebody who signed in before is still signed in.
  const resumed = useRef(false);
  useEffect(() => {
    if (resumed.current) return;
    resumed.current = true;
    enter().catch((err) => {
      setAuth("out");
      if (!err.signedOut) setError(err.message); // not being signed in yet is nothing to report
    });
  }, [enter]);

  const older = async () => {
    try {
      const feed = await api(`?before=${next}`);
      setPosts((p) => [...p, ...feed.posts]);
      setNext(feed.next);
    } catch (err) { fail(err); }
  };

  const leave = async () => {
    try { await signOut(); } catch (err) { setError(`Couldn't sign out. ${err.message}`); return; }
    window.google?.accounts?.id.disableAutoSelect();
    setAuth("out"); setEntered(false); setPosts([]); setNotes([]); setNext(null); setDrafts([]);
  };

  const dropDraft = async (id) => {
    try {
      await api(`/drafts/${id}`, { method: "DELETE" });
      setDrafts((d) => d.filter((x) => x.id !== id));
    } catch (err) { fail(err); }
  };

  // Puts a draft in the form. Answers false if that would write over something, unless told to go ahead.
  const openDraft = (draft, anyway) => {
    const form = forms.current[draft.kind];
    setType(draft.kind);
    if (!anyway && !form.isEmpty()) return false;
    form.load(draft);
    window.scrollTo({ top: 0, behavior: "smooth" });
    return true;
  };

  const everywhere = (change) => { setPosts(change); setNotes(change); };
  const known = [...new Map([...notes, ...posts].map((p) => [p.id, p])).values()];
  const stove = known.filter((p) => p.kind === "note" && !p.done).sort((a, b) => (a.id < b.id ? 1 : -1));
  const listed = posts.filter((p) => !stove.includes(p));

  const row = (post) => (
    <PostRow
      key={post.id}
      post={post}
      views={views[post.id] ?? NO_VIEWS}
      onError={fail}
      onChange={(changed) => everywhere((p) => p.map((x) => (x.id === changed.id ? changed : x)))}
      onDelete={(id) => everywhere((p) => p.filter((x) => x.id !== id))}
    />
  );

  return (
    <main className="st">
      <header className="flex items-center justify-between gap-4 mb-8">
        <h1 className="font-arcade text-3xl text-indigo-400">STUDIO</h1>
        {auth === "in" && <button type="button" className="st-quiet" onClick={leave}>Sign out</button>}
      </header>

      {error && <p className="st-error" role="alert">{error}</p>}
      {auth === "out" && <SignIn onToken={onToken} />}
      {auth === "checking" && <p className="text-gray-300">Checking your sign-in…</p>}

      {/* nobody else gets to see this; kept when a sign-in runs out, so that never costs a draft */}
      {entered && <div hidden={auth !== "in"}>
        <div className="st-tabs mb-10" role="group" aria-label="What to edit">
          {[["cooking", "Cooking page"], ["home", "Home page"]].map(([id, name]) => <button key={id} type="button" aria-pressed={page === id} onClick={() => setPage(id)}>{name}</button>)}
        </div>
        <div hidden={page !== "home"}><HomeEditor onError={fail} /></div>
      </div>}
      {entered && <div hidden={auth !== "in" || page !== "cooking"}>
        <Stove count={stove.length} onError={fail} onAdd={(post) => { setError(""); setPosts((p) => [post, ...p]); }}>{stove.map(row)}</Stove>
        <h2 className="font-minecraft text-indigo-300 mb-4">New post</h2>
        <div className="st-tabs" role="group" aria-label="What to post">
          {TYPES.map((t) => <button key={t.id} type="button" aria-pressed={type === t.id} onClick={() => setType(t.id)}>{t.tab}</button>)}
        </div>
        {TYPES.map((t) => (
          <Composer
            key={t.id}
            ref={(form) => { forms.current[t.id] = form; }}
            type={t}
            hidden={type !== t.id}
            onError={fail}
            onPosted={(post, draftId) => { setError(""); setPosts((p) => [post, ...p]); if (draftId) dropDraft(draftId); }}
          />
        ))}
      </div>}

      {auth === "in" && page === "cooking" && drafts.length > 0 && (
        <section className="mt-12">
          <h2 className="font-minecraft text-indigo-300 mb-4">Drafts from Claude</h2>
          <ul className="grid gap-3">
            {drafts.map((draft) => <DraftRow key={draft.id} draft={draft} onOpen={openDraft} onDelete={dropDraft} />)}
          </ul>
        </section>
      )}

      {auth === "in" && page === "cooking" && (listed.length > 0 || next) && (
        <section className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2 className="font-minecraft text-indigo-300">Posted</h2>
            <p className="text-gray-300">{viewsText(Object.values(views).reduce((a, v) => ({ total: a.total + v.total, week: a.week + v.week }), NO_VIEWS))}</p>
          </div>
          <ul className="grid gap-3">
            {listed.map(row)}
          </ul>
          {next && <button type="button" className="st-button mt-4" onClick={older}>Show older posts</button>}
        </section>
      )}
    </main>
  );
}

let lastKey = 0;

// The files of one draft: each starts uploading as soon as it is added.
function useFiles(max, imagesOnly, onError) {
  const [files, setFiles] = useState([]); // { key, name, isVideo, wide, preview, abort, state, progress, media, error }
  const update = (key, patch) => setFiles((all) => all.map((f) => (f.key === key ? { ...f, ...patch } : f)));

  const add = (list) => {
    const room = max - files.length;
    if (list.length > room) onError(new Error(`This takes ${max} ${max === 1 ? "file" : "files"} at most, so only the first ${room} went in.`));
    const added = [...list].slice(0, room).map((file) => {
      const isVideo = file.type.startsWith("video/");
      const limit = LIMITS[isVideo ? "video" : "image"];
      const item = { key: ++lastKey, name: file.name, isVideo, preview: URL.createObjectURL(file), abort: new AbortController(), state: "uploading", progress: 0 };
      if (!file.type.startsWith("image/") && (imagesOnly || !isVideo)) return { ...item, state: "failed", error: imagesOnly ? "Only a photo works here." : "Only photos and videos can be posted." };
      if (file.size > limit) return { ...item, state: "failed", error: `Too big: the limit is ${limit / 1048576} MB.${isVideo ? " Put it on YouTube and use Long video." : ""}` };
      uploadFile(file, {
        signal: item.abort.signal,
        onProgress: (progress) => update(item.key, { progress }),
        onProcessing: () => update(item.key, { state: "processing" }),
      })
        .then((media) => update(item.key, { state: "ready", media }))
        .catch((err) => {
          update(item.key, { state: "failed", error: err.message });
          if (err.signedOut) onError(err);
        });
      return item;
    });
    setFiles([...files, ...added]);
  };

  const remove = (item) => {
    item.abort.abort();
    URL.revokeObjectURL(item.preview);
    setFiles((all) => all.filter((f) => f.key !== item.key));
  };

  const move = (index, by) => setFiles((all) => {
    const sorted = [...all];
    [sorted[index], sorted[index + by]] = [sorted[index + by], sorted[index]];
    return sorted;
  });

  const clear = () => { files.forEach((f) => URL.revokeObjectURL(f.preview)); setFiles([]); };

  return { files, add, remove, move, update, clear, ready: files.every((f) => f.state === "ready") };
}

function FilePicker({ box, max, imagesOnly, hint }) {
  const { files, add, remove, move, update } = box;
  const inputRef = useRef(null);
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={imagesOnly ? "image/*" : "image/*,video/*"}
        multiple={max > 1}
        hidden
        onChange={(e) => { add(e.target.files); e.target.value = ""; }}
      />
      {files.length > 0 && (
        <ul className="st-tiles">
          {files.map((f, i) => (
            <li key={f.key} className={`st-tile ${f.state === "failed" ? "st-tile-failed" : ""}`}>
              {f.isVideo
                ? <video src={f.preview} muted playsInline onLoadedMetadata={(e) => update(f.key, { wide: e.currentTarget.videoWidth > e.currentTarget.videoHeight })} />
                : <img src={f.preview} alt={f.name} />}
              <button type="button" className="st-icon top-1 right-1" onClick={() => remove(f)} aria-label={`Remove ${f.name}`}><X size={16} /></button>
              {i > 0 && <button type="button" className="st-icon bottom-1 left-1" onClick={() => move(i, -1)} aria-label={`Move ${f.name} earlier`}><ChevronLeft size={16} /></button>}
              {i < files.length - 1 && <button type="button" className="st-icon bottom-1 right-1" onClick={() => move(i, 1)} aria-label={`Move ${f.name} later`}><ChevronRight size={16} /></button>}
              {f.state !== "ready" && (
                <div className="st-status" role="status">
                  {f.state === "uploading" && <><span>{Math.round(f.progress * 100)}%</span><progress value={f.progress} aria-label={`Uploading ${f.name}`} /></>}
                  {f.state === "processing" && "Processing video…"}
                  {f.state === "failed" && f.error}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {files.length < max && (
        <button
          type="button"
          className={`st-drop ${files.length || max === 1 ? "st-drop-small" : ""}`}
          onClick={() => inputRef.current.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }}
        >
          <ImagePlus size={24} />
          <span>{files.length ? "Add more" : max === 1 ? hint : "Add photos or videos"}</span>
          {!files.length && max > 1 && <small>{hint}</small>}
        </button>
      )}
    </>
  );
}

// A blog's text, in Markdown, with a preview and pictures.
function BodyField({ value, onChange, onError }) {
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState(0);
  const areaRef = useRef(null);
  const inputRef = useRef(null);

  const insertImage = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > LIMITS.image) return onError(new Error("Pictures in a blog can be photos of up to 10 MB."));
    setUploading((n) => n + 1);
    try {
      const media = await uploadFile(file, { signal: new AbortController().signal, onProgress: () => {}, onProcessing: () => {} });
      const at = areaRef.current?.selectionStart; // wherever the cursor is by now
      onChange((text) => `${text.slice(0, at ?? text.length)}\n\n![](${media.src})\n\n${text.slice(at ?? text.length)}`);
    } catch (err) {
      onError(err);
    } finally {
      setUploading((n) => n - 1);
    }
  };

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <span className="text-gray-300 mr-auto">Blog</span>
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => { insertImage(e.target.files[0]); e.target.value = ""; }} />
        <button type="button" className="st-quiet" disabled={uploading > 0 || preview} onClick={() => inputRef.current.click()}>{uploading ? "Adding picture…" : "Add picture"}</button>
        <button type="button" className="st-quiet" aria-pressed={preview} onClick={() => setPreview(!preview)}>{preview ? "Keep writing" : "Preview"}</button>
      </div>
      {preview
        ? <div className="st-preview"><Suspense fallback="Loading preview…"><Markdown>{value || "Nothing written yet."}</Markdown></Suspense></div>
        : <textarea ref={areaRef} aria-label="Blog" rows={16} value={value} onChange={(e) => onChange(e.target.value)} placeholder={"Write in Markdown:\n\n## A heading\n**bold**, *italic*, [a link](https://…)\n- a list"} />}
    </div>
  );
}

const DRAFT_KEY = "studio-blog-draft";
const savedDraft = () => { try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) ?? {}; } catch { return {}; } };

function Composer({ ref, type, hidden, onPosted, onError }) {
  const isBlog = type.id === "blog";
  const [saved] = useState(() => (isBlog ? savedDraft() : {}));
  const [title, setTitle] = useState(saved.title ?? "");
  const [body, setBody] = useState(saved.body ?? "");
  const [caption, setCaption] = useState(saved.caption ?? "");
  const [link, setLink] = useState("");
  const [posting, setPosting] = useState(false);
  const [done, setDone] = useState(false);
  const box = useFiles(type.files, type.imagesOnly, onError);
  const { files } = box;
  const draftId = useRef(null); // the draft in the form, deleted once it is posted

  useImperativeHandle(ref, () => ({
    isEmpty: () => !(title + body + caption).trim(),
    load: (draft) => {
      draftId.current = draft.id;
      setTitle(draft.title ?? "");
      setBody(draft.body ?? "");
      setCaption(draft.caption);
      setDone(false);
    },
  }), [title, body, caption]);

  // A blog takes a while to write, so its words survive closing the tab.
  useEffect(() => {
    if (isBlog) localStorage.setItem(DRAFT_KEY, JSON.stringify({ title, body, caption }));
  }, [isBlog, title, body, caption]);

  const video = type.id === "youtube" ? youtubeId(link) : null;
  const kind = {
    blog: "blog",
    note: "note",
    youtube: "video",
    media: files.length > 1 ? "carousel" : !files[0]?.isVideo ? "photo" : files[0].wide ? "video" : "reel",
  }[type.id];
  const complete = {
    blog: title.trim() && body.trim(),
    note: caption.trim(),
    youtube: video,
    media: files.length > 0,
  }[type.id];

  const post = async () => {
    setPosting(true);
    setDone(false);
    try {
      const media = video ? [{ type: "youtube", public_id: video }] : files.map(({ media: { type, public_id } }) => ({ type, public_id }));
      onPosted(await api("", { method: "POST", body: { kind, caption, media, ...(isBlog && { title, body }) } }), draftId.current);
      draftId.current = null;
      box.clear();
      setTitle("");
      setBody("");
      setCaption("");
      setLink("");
      setDone(true);
    } catch (err) {
      onError(err);
    } finally {
      setPosting(false);
    }
  };

  return (
    <section hidden={hidden} onChange={() => setDone(false)}>
      {type.id === "youtube" && (
        <label className="block">
          <span className="block mb-2 text-gray-300">YouTube link</span>
          <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/…" />
          <span className={`block mt-2 text-sm ${link && !video ? "text-[#ff9db8]" : "text-gray-300"}`}>
            {link && !video ? "That doesn't look like a link to a YouTube video." : "Upload it to YouTube first (unlisted is fine). It plays right on your page."}
          </span>
        </label>
      )}
      {isBlog && (
        <label className="block mb-6">
          <span className="block mb-2 text-gray-300">Title</span>
          <input type="text" maxLength={MAX_TITLE} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
      )}
      {type.files > 0 && type.id !== "note" && <FilePicker box={box} max={type.files} imagesOnly={type.imagesOnly} hint={type.hint} />}

      <label className={`block ${type.id === "note" ? "mb-3" : "mt-6"}`}>
        <span className="block mb-2 text-gray-300">{type.caption}</span>
        <textarea rows={isBlog ? 2 : 4} maxLength={MAX_CAPTION} value={caption} onChange={(e) => setCaption(e.target.value)} />
      </label>
      {type.id === "note" && <FilePicker box={box} max={type.files} hint={type.hint} />}
      {isBlog && <BodyField value={body} onChange={setBody} onError={onError} />}

      <div className="flex items-center gap-4 mt-4">
        <button type="button" className="st-button st-primary" disabled={!complete || !box.ready || posting} onClick={post}>
          {posting ? "Posting…" : `Post ${type.id === "media" && !files.length ? "" : kind}`}
        </button>
        {done && <p role="status" className="text-[#ffd48a]">It's up. Visitors will see it now.</p>}
      </div>
    </section>
  );
}

function DraftRow({ draft, onOpen, onDelete }) {
  const [asking, setAsking] = useState(null); // replace | delete
  return (
    <li className="st-row">
      <div className="min-w-0 flex-1">
        <div className="font-minecraft text-xs text-[#ffd48a]">{KIND_LABEL[draft.kind]} <span className="text-indigo-300">{timeAgo(draft.created_at)}</span></div>
        {draft.title && <p className="mt-2 font-semibold break-words">{draft.title}</p>}
        <p className="mt-2 text-gray-200 line-clamp-3 whitespace-pre-line break-words">{draft.caption || draft.body}</p>
        {asking && <p className="mt-3 text-[#ffd48a]" role="status">{asking === "replace" ? "The form already has something in it. Replace it with this draft?" : "Delete this draft for good?"}</p>}
        <div className="flex flex-wrap gap-2 mt-3">
          {asking ? (
            <>
              <button type="button" className={`st-quiet ${asking === "delete" ? "st-danger" : ""}`} onClick={() => { setAsking(null); if (asking === "delete") onDelete(draft.id); else onOpen(draft, true); }}>{asking === "delete" ? "Delete" : "Replace"}</button>
              <button type="button" className="st-quiet" onClick={() => setAsking(null)}>Cancel</button>
            </>
          ) : (
            <>
              <button type="button" className="st-quiet" onClick={() => { if (!onOpen(draft)) setAsking("replace"); }}>Review and post</button>
              <button type="button" className="st-quiet" onClick={() => setAsking("delete")}>Delete</button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

function PostRow({ post, views, onChange, onDelete, onError }) {
  const [mode, setMode] = useState("view"); // view | edit | delete
  const [draft, setDraft] = useState(null); // { caption, title?, body? }
  const [busy, setBusy] = useState(false);
  const isBlog = post.kind === "blog";

  const run = (work) => async () => {
    setBusy(true);
    try { await work(); } catch (err) { onError(err); }
    setBusy(false);
  };
  const patch = async (body) => onChange(await api(`/${post.id}`, { method: "PATCH", body }));

  const edit = run(async () => {
    const { caption, title, body } = isBlog ? await api(`/${post.id}`) : post; // the list has no blog texts
    setDraft(isBlog ? { caption, title, body } : { caption });
    setMode("edit");
  });
  const save = run(async () => { await patch(draft); setMode("view"); });
  const toggleDone = run(() => patch({ done: !post.done }));
  const destroy = run(async () => {
    const { leftover } = await api(`/${post.id}`, { method: "DELETE" });
    onDelete(post.id);
    if (leftover.length) onError(new Error(`The post is gone, but ${leftover.length} of its files are still on Cloudinary: ${leftover.join(", ")}`));
  });
  const change = (field) => (e) => setDraft((d) => ({ ...d, [field]: e.target.value }));

  return (
    <li className="st-row">
      {post.media[0] && <img src={post.media[0].still} alt="" />}
      <div className="flex-1 min-w-0">
        <div className="font-minecraft text-xs text-[#ffd48a]">{KIND_LABEL[post.kind]}{post.done && " (DONE)"} <span className="text-indigo-300">{timeAgo(post.created_at)}</span></div>
        <p className="mt-1 text-sm text-gray-300">{viewsText(views)}</p>
        {mode === "edit" ? (
          <div className="grid gap-2 mt-2">
            {isBlog && <input type="text" aria-label="Title" maxLength={MAX_TITLE} value={draft.title} onChange={change("title")} />}
            <textarea aria-label={isBlog ? "Short intro" : "Caption"} rows={3} maxLength={MAX_CAPTION} value={draft.caption} onChange={change("caption")} />
            {isBlog && <BodyField value={draft.body} onError={onError} onChange={(next) => setDraft((d) => ({ ...d, body: typeof next === "function" ? next(d.body) : next }))} />}
          </div>
        ) : (
          <>
            {post.title && <p className="mt-1 font-semibold break-words">{post.title}</p>}
            {(post.caption || !post.title) && <p className="mt-1 text-gray-200 line-clamp-2 break-words">{post.caption || <span className="text-gray-400">No caption</span>}</p>}
          </>
        )}
        <div className="flex flex-wrap gap-2 mt-2">
          {mode === "view" && <>
            {post.kind === "note" && <button type="button" className="st-quiet" disabled={busy} onClick={toggleDone}>{post.done ? "Back on the stove" : "Mark as done"}</button>}
            <button type="button" className="st-quiet" disabled={busy} onClick={edit}>Edit</button>
            <button type="button" className="st-quiet" onClick={() => setMode("delete")}>Delete</button>
          </>}
          {mode === "edit" && <button type="button" className="st-quiet" disabled={busy} onClick={save}>Save</button>}
          {mode === "delete" && <button type="button" className="st-quiet st-danger" disabled={busy} onClick={destroy}>Delete for good</button>}
          {mode !== "view" && <button type="button" className="st-quiet" disabled={busy} onClick={() => setMode("view")}>Cancel</button>}
        </div>
      </div>
    </li>
  );
}
