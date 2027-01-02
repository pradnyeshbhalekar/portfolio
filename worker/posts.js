import { neon } from "@neondatabase/serverless";
import { requireAdmin } from "./auth.js";
import { deleteDraft, listDrafts } from "./drafts.js";
import { HttpError, setting } from "./http.js";
import { PUBLIC_ID, config, describe, randomHex, remove, signedUpload } from "./media.js";

/* The posts API. Anybody can read and be counted as a view; everything else is for the admin. Tables: schema.sql */
const PAGE = 12;
const ID = /^[0-9a-f]{24}$/;
const LISTED = "id, kind, caption, media, title, minutes, done, created_at"; // everything but a blog's text

// How many files each kind of post takes, and of which types.
const MEDIA_RULES = {
  photo: [1, 1, ["image"]],
  carousel: [2, 10, ["image", "video"]],
  reel: [1, 1, ["video"]],
  video: [1, 1, ["video", "youtube"]], // long ones live on YouTube
  blog: [0, 1, ["image"]], // the cover
  note: [0, 1, ["image", "video"]], // what is being worked on
};
const isKind = (kind) => typeof kind === "string" && Object.hasOwn(MEDIA_RULES, kind);
const MAX_CAPTION = 2200, MAX_TITLE = 140, MAX_BODY = 100_000;
const FILE_ID = { youtube: /^[\w-]{11}$/, image: new RegExp(`^${PUBLIC_ID}$`), video: new RegExp(`^${PUBLIC_ID}$`) };

const bad = (message) => new HttpError(400, message);
const missing = () => new HttpError(404, "Post not found.");

function text(value, name, longest, required = false) {
  if (value != null && typeof value !== "string") throw bad(`The ${name} has to be text.`);
  const trimmed = (value ?? "").trim();
  if (required && !trimmed) throw bad(`The ${name} is missing.`);
  if (trimmed.length > longest) throw bad(`The ${name} can be ${longest} characters at most.`);
  return trimmed;
}

function files(kind, items) {
  const [fewest, most, types] = MEDIA_RULES[kind];
  const list = items ?? [];
  if (!Array.isArray(list) || list.length < fewest || list.length > most) {
    throw bad(`A ${kind} takes ${fewest === most ? fewest : `${fewest} to ${most}`} files.`);
  }
  return list.map((item) => {
    const { type, public_id } = item ?? {};
    if (!types.includes(type) || typeof public_id !== "string" || !FILE_ID[type].test(public_id)) throw bad(`One of the files can't be used in a ${kind}.`);
    return { type, public_id };
  });
}

/* The columns a post of this kind fills in, checked. */
function clean(kind, data) {
  const fields = { caption: text(data.caption, "text", MAX_CAPTION, kind === "note"), media: files(kind, data.media) };
  if (kind === "blog") {
    fields.title = text(data.title, "title", MAX_TITLE, true);
    fields.body = text(data.body, "blog", MAX_BODY, true);
    fields.minutes = Math.max(1, Math.round(fields.body.split(/\s+/).length / 220));
  }
  if (kind === "note") fields.done = data.done === true;
  return fields;
}

const toColumns = (fields) => Object.entries(fields).map(([k, v]) => (k === "media" ? JSON.stringify(v) : v));

function publicPost(env, { id, kind, caption, media, created_at, ...rest }) {
  const extra = Object.fromEntries(["title", "body", "minutes", "done"].filter((k) => rest[k] != null).map((k) => [k, rest[k]]));
  return { id, kind, caption, media: media.map((m) => describe(env, m, kind)), created_at: new Date(created_at).toISOString(), ...extra };
}

// 24 hex digits that start with the time, so a later post always has the bigger id (the site relies on that).
function newId() {
  const now = Date.now();
  const part = (n) => n.toString(16).padStart(8, "0");
  return part(Math.floor(now / 1000)) + part((now % 1000) * 1_000_000) + randomHex(8);
}

const day = (daysAgo = 0) => new Date(Date.now() - daysAgo * 86400000).toISOString().slice(0, 10);

async function bodyOf(request) {
  const data = await request.json().catch(() => null);
  return data && typeof data === "object" && !Array.isArray(data) ? data : {};
}

// The public feed, newest first. "next" goes back in as ?before= to get older posts, and ?kind=reel,video
// narrows it down. Blogs come without their text here; /<id> has it.
export async function listPosts(env, query, { before, kind }) {
  const where = ["TRUE"], values = [];
  if (before) {
    if (!ID.test(before)) throw bad("Bad cursor.");
    where.push(`id < $${values.push(before)}`);
  }
  if (kind) where.push(`kind = ANY($${values.push(kind.split(",").filter(isKind))}::text[])`);
  const firstPage = !before && !kind; // also says what is being worked on, and which kinds there are
  const [found, stove, kinds] = await Promise.all([
    query(`SELECT ${LISTED} FROM posts WHERE ${where.join(" AND ")} ORDER BY id DESC LIMIT ${PAGE + 1}`, values),
    firstPage && query(`SELECT ${LISTED} FROM posts WHERE kind = 'note' AND NOT done ORDER BY id DESC LIMIT 3`),
    firstPage && query("SELECT DISTINCT kind FROM posts ORDER BY kind"),
  ]);
  const page = found.slice(0, PAGE);
  return {
    posts: page.map((p) => publicPost(env, p)),
    next: found.length > PAGE ? page.at(-1).id : null,
    ...(firstPage && { stove: stove.map((p) => publicPost(env, p)), kinds: kinds.map((k) => k.kind) }),
  };
}

async function find(query, id) {
  const [post] = ID.test(id) ? await query("SELECT * FROM posts WHERE id = $1", [id]) : [];
  if (!post) throw missing();
  return post;
}

export const readPost = async (env, query, id) => publicPost(env, await find(query, id));

export function database(env) {
  const url = setting(env, "DATABASE_URL");
  if (!url) throw new HttpError(503, "The database isn't set up: DATABASE_URL is needed.");
  return neon(url).query;
}

async function add(env, query, data) {
  if (!isKind(data.kind)) throw bad("Unknown kind of post.");
  const post = { id: newId(), kind: data.kind, ...clean(data.kind, data), created_at: new Date().toISOString() };
  const columns = Object.keys(post);
  await query(`INSERT INTO posts (${columns.join(", ")}) VALUES (${columns.map((_, i) => `$${i + 1}`).join(", ")})`, toColumns(post));
  return publicPost(env, post);
}

// Changes the fields that are sent and keeps the rest. A post never changes kind.
async function edit(env, query, post, data) {
  const fields = clean(post.kind, { ...post, ...data });
  const columns = Object.keys(fields);
  await query(`UPDATE posts SET ${columns.map((c, i) => `${c} = $${i + 1}`).join(", ")} WHERE id = $${columns.length + 1}`, [...toColumns(fields), post.id]);
  return publicPost(env, { ...post, ...fields });
}

async function destroy(env, query, post) {
  await query("DELETE FROM posts WHERE id = $1", [post.id]);
  // the post is gone either way; say so if any of its files stayed behind (pictures inside a blog's text included)
  const inside = new Set((post.body ?? "").match(new RegExp(PUBLIC_ID, "g")));
  const all = [...post.media, ...[...inside].map((public_id) => ({ type: "image", public_id }))];
  const results = await Promise.allSettled(all.map((item) => remove(env, item)));
  return { deleted: post.id, leftover: all.filter((_, i) => results[i].status === "rejected").map((item) => item.public_id) };
}

/* `path` is what comes after /api/posts/ */
export async function posts(request, env, path) {
  const route = `${request.method} ${path}`;
  const open = request.method === "GET" && !/^(me|views|drafts)(\/|$)/.test(path); // reading
  const counting = request.method === "POST" && path.endsWith("/view");
  if (!open && !counting) await requireAdmin(request, env);

  // what the studio needs to show Google's button (a client ID is public by design)
  if (route === "GET studio") return Response.json({ google_client_id: setting(env, "GOOGLE_CLIENT_ID") });
  // lets the studio check a sign-in before showing the composer
  if (route === "GET me") return Response.json({ ok: true });
  if (route === "POST upload") {
    if (!config(env)) throw new HttpError(503, "Uploads aren't set up: the CLOUDINARY_ settings are needed.");
    const { type } = await bodyOf(request);
    if (type !== "image" && type !== "video") throw bad("Only photos and videos can be posted.");
    return Response.json(await signedUpload(env, type));
  }

  const query = database(env);

  if (route === "GET ") return Response.json(await listPosts(env, query, Object.fromEntries(new URL(request.url).searchParams)));
  if (route === "POST ") return Response.json(await add(env, query, await bodyOf(request)), { status: 201 });

  // what Claude has written for the admin to look over (see mcp.js)
  if (route === "GET drafts") return Response.json({ drafts: await listDrafts(query) });
  if (route.startsWith("DELETE drafts/")) return Response.json(await deleteDraft(query, path.slice("drafts/".length)));

  // views per post: { id: { total, week } }, the week being today and the six days before
  if (route === "GET views") {
    const counts = await query(
      `SELECT post_id, SUM(views)::int AS total, COALESCE(SUM(views) FILTER (WHERE day >= $1::date), 0)::int AS week
       FROM post_views GROUP BY post_id`, [day(6)]);
    return Response.json(Object.fromEntries(counts.map(({ post_id, total, week }) => [post_id, { total, week }])));
  }

  // counts one view; the page sends it once a day per visitor and post, and nothing about the visitor is kept
  if (counting) {
    const id = path.slice(0, -"/view".length);
    const counted = ID.test(id) && await query(
      `INSERT INTO post_views (post_id, day, views) SELECT id, $1::date, 1 FROM posts WHERE id = $2
       ON CONFLICT (post_id, day) DO UPDATE SET views = post_views.views + 1 RETURNING post_id`, [day(), id]);
    if (!counted?.length) throw missing();
    return new Response(null, { status: 204 });
  }

  const post = await find(query, path);
  if (request.method === "GET") return Response.json(publicPost(env, post));
  if (request.method === "PATCH") return Response.json(await edit(env, query, post, await bodyOf(request)));
  if (request.method === "DELETE") return Response.json(await destroy(env, query, post));
  throw new HttpError(405, "That can't be done here.");
}
