import { neon } from "@neondatabase/serverless";
import { HttpError, setting } from "./http.js";

/* Returns query(text, params) → rows, for the database in Neon. */
export function database(env) {
  const url = setting(env, "DATABASE_URL");
  if (!url) throw new HttpError(503, "The database isn't set up: DATABASE_URL is needed.");
  return neon(url).query;
}

/* For a table that is made the first time it is needed. */
export function tableMaker(definition) {
  let ready;
  return (query) => {
    ready ??= query(`CREATE TABLE IF NOT EXISTS ${definition}`).catch((err) => { ready = undefined; throw err; });
    return ready;
  };
}
