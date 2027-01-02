import { requireAdmin } from "./auth.js";
import { database, tableMaker } from "./db.js";
import { HttpError } from "./http.js";

/* The game shown on the home page, picked in the studio. Anybody can read it, the admin changes it. */
const table = tableMaker("now_playing (one BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (one), game JSONB NOT NULL)");

function clean(data) {
  const words = (name, longest) => (typeof data?.[name] === "string" ? data[name].trim().slice(0, longest) : "");
  const address = (name) => {
    const value = words(name, 1000);
    if (value && (!URL.canParse(value) || new URL(value).protocol !== "https:")) throw new HttpError(400, `The game's ${name} has to be an https address.`);
    return value || null;
  };
  const title = words("title", 140);
  if (!title) throw new HttpError(400, "The game's title is missing.");
  return { title, image: address("image"), url: address("url") };
}

export async function game(request, env) {
  const { method } = request;
  if (!["GET", "PUT", "DELETE"].includes(method)) throw new HttpError(405, "That can't be done here.");
  if (method !== "GET") await requireAdmin(request, env);
  const query = database(env);
  const next = method === "PUT" ? clean(await request.json().catch(() => null)) : null;
  await table(query);
  if (method === "GET") {
    const [row] = await query("SELECT game FROM now_playing");
    return Response.json({ game: row?.game ?? null });
  }
  if (next) await query("INSERT INTO now_playing (game) VALUES ($1) ON CONFLICT (one) DO UPDATE SET game = EXCLUDED.game", [JSON.stringify(next)]);
  else await query("DELETE FROM now_playing");
  return Response.json({ game: next });
}
