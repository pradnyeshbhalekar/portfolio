import { requireAdmin } from "./auth.js";
import { HttpError, setting } from "./http.js";

/* Searches IGDB, the games database run by Twitch. It needs a secret and doesn't talk to browsers, so the
   studio asks here. Its access token lasts about two months and is kept until it stops working. */
let token = null;

async function newToken(env) {
  const res = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    body: new URLSearchParams({ client_id: setting(env, "IGDB_CLIENT_ID"), client_secret: setting(env, "IGDB_CLIENT_SECRET"), grant_type: "client_credentials" }),
  });
  if (!res.ok) throw new HttpError(502, "Twitch didn't accept IGDB_CLIENT_ID and IGDB_CLIENT_SECRET.");
  return (await res.json()).access_token;
}

async function ask(env, body, again = true) {
  token ??= await newToken(env);
  const res = await fetch("https://api.igdb.com/v4/games", {
    method: "POST",
    headers: { "Client-ID": setting(env, "IGDB_CLIENT_ID"), Authorization: `Bearer ${token}`, Accept: "application/json" },
    body,
  });
  if (res.status === 401 && again) { token = null; return ask(env, body, false); }
  if (!res.ok) throw new HttpError(502, "IGDB isn't answering.");
  return res.json();
}

const NOT_A_GAME = /dlc|add-?on|\bmod\b|season|\bpack\b|update|fork/i;

export async function searchGames(request, env) {
  await requireAdmin(request, env);
  if (!setting(env, "IGDB_CLIENT_ID") || !setting(env, "IGDB_CLIENT_SECRET")) throw new HttpError(503, "IGDB isn't set up: IGDB_CLIENT_ID and IGDB_CLIENT_SECRET are needed.");
  // only letters, digits and harmless signs, so a search can't become a different query
  const term = (new URL(request.url).searchParams.get("q") ?? "").replace(/[^\p{L}\p{N}\s:'&.,!?+-]/gu, " ").trim().slice(0, 100);
  if (!term) throw new HttpError(400, "What should be searched for?");
  const found = await ask(env, `search "${term}"; fields name, url, first_release_date, cover.image_id, game_type.type, platforms.abbreviation; where cover != null & version_parent = null; limit 20;`);
  const games = found.filter((g) => g.cover?.image_id && !NOT_A_GAME.test(g.game_type?.type ?? "")).slice(0, 8).map((g) => ({
    title: g.name,
    about: [g.first_release_date && new Date(g.first_release_date * 1000).getUTCFullYear(), (g.platforms ?? []).map((p) => p.abbreviation).filter(Boolean).slice(0, 4).join(", ")].filter(Boolean).join(" · "),
    image: `https://images.igdb.com/igdb/image/upload/t_cover_big_2x/${g.cover.image_id}.jpg`,
    url: g.url,
  }));
  return Response.json({ games });
}
