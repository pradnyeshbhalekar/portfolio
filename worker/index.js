import { HttpError } from "./http.js";
import { requireAdmin } from "./auth.js";
import { content } from "./content.js";
import { searchGames } from "./igdb.js";
import { mcp } from "./mcp.js";
import { posts } from "./posts.js";
import { endSession, startSession } from "./session.js";
import { game } from "./game.js";

// The other places the site is served from; on pradnyesh.dev itself none of this is needed.
const ORIGINS = ["http://localhost:5173", "https://pradnyesh.dev", "https://pradnyesh.site", "https://pradnyesh-bhalekar.onrender.com"];

function cors(request) {
  const origin = request.headers.get("Origin");
  return ORIGINS.includes(origin) ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" } : { Vary: "Origin" };
}

async function answer(request, env) {
  const { pathname } = new URL(request.url);
  if (pathname === "/api/health") return Response.json({ status: "ok" });
  if (pathname === "/api/now-playing") return game(request, env);
  if (pathname === "/api/games" && request.method === "GET") return searchGames(request, env);
  if (pathname === "/api/session" && request.method === "POST") return startSession(env, await requireAdmin(request, env));
  if (pathname === "/api/session" && request.method === "DELETE") return endSession(request, env);
  if (pathname === "/api/mcp") return mcp(request, env);
  const inContent = pathname.match(/^\/api\/content(?:\/(.*))?$/);
  if (inContent) return content(request, env, inContent[1] ?? "");
  const inPosts = pathname.match(/^\/api\/posts(?:\/(.*))?$/);
  if (inPosts) return posts(request, env, inPosts[1] ?? "");
  throw new HttpError(404, "Not found.");
}

export default {
  async fetch(request, env) {
    const headers = cors(request);
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: { ...headers, "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE", "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Max-Age": "86400" },
      });
    }
    let response;
    try {
      response = await answer(request, env);
    } catch (err) {
      if (!(err instanceof HttpError)) console.error(err);
      response = err instanceof HttpError
        ? Response.json({ error: err.message }, { status: err.status })
        : Response.json({ error: "Something went wrong on the server. Try again." }, { status: 500 });
    }
    Object.entries({ "Cache-Control": "no-store", ...headers }).forEach(([k, v]) => response.headers.set(k, v));
    return response;
  },
};
