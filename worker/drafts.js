import { HttpError } from "./http.js";
import { randomHex } from "./media.js";

/* Posts that Claude has written and nobody has approved. They have a table of their own, which the public
   pages never read. Publishing one means posting it from the upload page, like any other post. */
const MOST = 50;
const LIMITS = { caption: 2200, title: 140, body: 100_000 };

let ready; // the table is made the first time this runs
function table(query) {
  ready ??= query(`CREATE TABLE IF NOT EXISTS drafts (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    caption TEXT NOT NULL DEFAULT '',
    title TEXT,
    body TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`).catch((err) => { ready = undefined; throw err; });
  return ready;
}

export async function listDrafts(query) {
  await table(query);
  return query("SELECT id, kind, caption, title, body, created_at FROM drafts ORDER BY created_at DESC");
}

export async function addDraft(query, { kind, ...words }) {
  const fields = Object.fromEntries(Object.keys(LIMITS).map((k) => [k, (words[k] ?? "").trim()]));
  for (const [name, longest] of Object.entries(LIMITS)) {
    if (fields[name].length > longest) throw new HttpError(400, `The ${name} can be ${longest} characters at most.`);
  }
  if (kind === "blog" ? !fields.title || !fields.body : !fields.caption) throw new HttpError(400, "The draft is empty.");
  await table(query);
  const [added] = await query(
    `INSERT INTO drafts (id, kind, caption, title, body)
     SELECT $1, $2, $3, $4, $5 WHERE (SELECT COUNT(*) FROM drafts) < ${MOST} RETURNING id`,
    [randomHex(24), kind, fields.caption, fields.title || null, fields.body || null]);
  if (!added) throw new HttpError(409, `There are already ${MOST} drafts waiting. Some have to be posted or deleted first.`);
  return added;
}

export async function deleteDraft(query, id) {
  await table(query);
  const [gone] = await query("DELETE FROM drafts WHERE id = $1 RETURNING id", [id]);
  if (!gone) throw new HttpError(404, "Draft not found.");
  return { deleted: id };
}
