import React, { useEffect, useRef, useState } from "react";
import { call } from "./api";

// IGDB, or Wikipedia for as long as IGDB isn't set up or isn't answering.
async function searchGames(term, signal) {
  try {
    return (await call(`/api/games?${new URLSearchParams({ q: term })}`, { signal })).games;
  } catch (err) {
    if (signal.aborted || err.signedOut) throw err;
    return searchWikipedia(term, signal);
  }
}

// Knows practically every game, with its box art, and needs no account.
async function searchWikipedia(term, signal) {
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${new URLSearchParams({
    action: "query", format: "json", origin: "*",
    generator: "search", gsrsearch: `${term} video game`, gsrlimit: 15,
    prop: "pageimages|description", piprop: "thumbnail", pithumbsize: 400, pilimit: 15, pilicense: "any",
  })}`, { signal });
  if (!res.ok) throw new Error("The game search isn't answering. Try again in a minute.");
  const { query } = await res.json();
  return Object.values(query?.pages ?? {})
    .sort((a, b) => a.index - b.index)
    .filter((page) => page.thumbnail && /\bgame( remake| remaster| compilation)?$/i.test(page.description ?? ""))
    .slice(0, 6)
    .map((page) => ({
      title: page.title.replace(/ \([^)]*game\)$/, ""),
      about: page.description,
      image: page.thumbnail.source.split("?")[0],
      url: `https://en.wikipedia.org/?curid=${page.pageid}`,
    }));
}

const Game = ({ game }) => (
  <>
    {game.image && <img src={game.image} alt="" className="w-14 h-16 flex-none object-contain" />}
    <span className="min-w-0 flex-1 text-left">
      <span className="block font-semibold break-words">{game.title}</span>
      {game.about && <span className="block text-sm text-gray-300">{game.about}</span>}
    </span>
  </>
);

/* Picks the game shown on the home page. */
export default function GamePicker({ onError }) {
  const [game, setGame] = useState(undefined); // undefined while loading, null for none
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [found, setFound] = useState(null); // { games } or { trouble }
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const wanted = term.trim();

  useEffect(() => {
    call("/api/now-playing").then((r) => setGame(r.game)).catch(() => setGame(null));
  }, []);

  useEffect(() => { if (open) inputRef.current.focus(); }, [open]);

  // searches once the typing stops
  useEffect(() => {
    if (wanted.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchGames(wanted, controller.signal)
        .then((games) => setFound({ games }))
        .catch((err) => { if (controller.signal.aborted) return; if (err.signedOut) onError(err); else setFound({ trouble: err instanceof TypeError ? "Couldn't reach the game search. Check your connection." : err.message }); });
    }, 400);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [wanted, onError]);

  const save = async (next) => {
    setBusy(true);
    try {
      setGame((await call("/api/now-playing", next ? { method: "PUT", body: next } : { method: "DELETE" })).game);
      setOpen(false);
      setTerm("");
      setFound(null);
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const pick = ({ title, image, url }) => save({ title, image, url });

  const shown = wanted.length >= 2 ? found : null;
  return (
    <section className="mb-10" aria-label="Currently playing">
      <h2 className="font-minecraft text-indigo-300 mb-4">Currently playing</h2>
      <div className="st-row items-center flex-wrap">
        {game ? <Game game={game} /> : <p className="flex-1 text-gray-300">{game === undefined ? "Loading…" : "No game. Nothing shows on your home page."}</p>}
        <div className="flex gap-2">
          <button type="button" className="st-quiet" disabled={busy} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Cancel" : game ? "Change" : "Pick a game"}</button>
          {game && !open && <button type="button" className="st-quiet" disabled={busy} onClick={() => save(null)}>Remove</button>}
        </div>
      </div>
      {open && (
        <div className="mt-3">
          <input ref={inputRef} type="text" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Name of the game" aria-label="Search for a game" maxLength={140} autoComplete="off" />
          <div role="status" className="text-gray-300">
            {shown?.trouble && <p className="mt-3">{shown.trouble}</p>}
            {shown?.games?.length === 0 && <p className="mt-3">No games found.</p>}
          </div>
          {shown && (
            <ul className="grid gap-2 mt-3">
              {shown.games?.map((g) => (
                <li key={g.url}><button type="button" className="st-game" disabled={busy} onClick={() => pick(g)}><Game game={g} /></button></li>
              ))}
              <li><button type="button" className="st-quiet" disabled={busy} onClick={() => save({ title: wanted })}>Use “{wanted}” without a cover</button></li>
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
