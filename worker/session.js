import { database, tableMaker } from "./db.js";
import { HttpError } from "./http.js";
import { randomHex } from "./media.js";

/* Keeps the admin signed in: after Google has said who it is, the browser gets a cookie of ours that lasts
   30 days from the last visit. The database only has its hash, so nothing in there can be used to sign in. */
const DAYS = 30;
const COOKIE = "__Host-studio";
const table = tableMaker("sessions (hash TEXT PRIMARY KEY, email TEXT NOT NULL, expires_at TIMESTAMPTZ NOT NULL)");

const cookie = (value, seconds) => `${COOKIE}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Strict`;
const keep = (token) => cookie(token, DAYS * 86400);

function tokenIn(request) {
  const [, token] = (request.headers.get("Cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})(?:;|$)`)) ?? [];
  return token;
}

async function hashOf(token) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* The email of whoever this browser is signed in as, or null. */
export async function sessionEmail(request, env) {
  const token = tokenIn(request);
  if (!token) return null;
  // another site can't make changes with the cookie, even if a browser were to send it along
  if (request.method !== "GET" && request.headers.get("Origin") !== new URL(request.url).origin) throw new HttpError(403, "That has to come from the studio.");
  const query = database(env);
  await table(query);
  const [session] = await query("SELECT email FROM sessions WHERE hash = $1 AND expires_at > now()", [await hashOf(token)]);
  return session?.email ?? null;
}

/* Answers with the cookie of a new session. */
export async function startSession(env, email) {
  const query = database(env);
  await table(query);
  const token = randomHex(64);
  await query("DELETE FROM sessions WHERE expires_at < now()");
  await query(`INSERT INTO sessions (hash, email, expires_at) VALUES ($1, $2, now() + interval '${DAYS} days')`, [await hashOf(token), email]);
  return Response.json({ ok: true }, { headers: { "Set-Cookie": keep(token) } });
}

/* "Yes, still signed in", and for another 30 days. */
export async function renewSession(request, env) {
  const token = tokenIn(request);
  if (!token || request.headers.has("Authorization")) return Response.json({ ok: true });
  await database(env)(`UPDATE sessions SET expires_at = now() + interval '${DAYS} days' WHERE hash = $1`, [await hashOf(token)]);
  return Response.json({ ok: true }, { headers: { "Set-Cookie": keep(token) } });
}

export async function endSession(request, env) {
  const token = tokenIn(request);
  if (token) {
    const query = database(env);
    await table(query);
    await query("DELETE FROM sessions WHERE hash = $1", [await hashOf(token)]);
  }
  return Response.json({ ok: true }, { headers: { "Set-Cookie": cookie("", 0) } });
}
