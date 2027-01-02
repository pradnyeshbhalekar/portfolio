import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/* The game being played at the moment, picked on the upload page. Without one there is nothing here. */
export default function NowPlaying() {
  const [game, setGame] = useState(null);

  useEffect(() => {
    if (!API_BASE_URL) return;
    fetch(`${API_BASE_URL}/api/now-playing`)
      .then((res) => (res.ok ? res.json() : { game: null }))
      .then((answer) => setGame(answer.game))
      .catch((err) => console.warn("Could not load the game", err));
  }, []);

  if (!game) return null;

  const Box = game.url ? "a" : "div";
  return (
    <Box
      {...(game.url && { href: game.url, target: "_blank", rel: "noopener noreferrer" })}
      className={`mt-10 flex items-center gap-5 w-full max-w-md p-4 bg-[#1b1e3a] border-2 border-[#4a5088] ${game.url ? "hover:border-[#ffd48a] transition-colors" : ""}`}
    >
      {game.image && <img src={game.image} alt="" className="flex-none w-20 max-h-28 object-contain" />}
      <span className="min-w-0">
        <span className="flex items-center gap-2 font-minecraft text-xs text-[#ffd48a]">
          <span className="w-2 h-2 bg-[#7ddc8a] animate-pulse motion-reduce:animate-none" aria-hidden="true" />
          CURRENTLY PLAYING
        </span>
        <span className="block mt-2 text-xl font-semibold leading-tight break-words line-clamp-3">{game.title}</span>
      </span>
    </Box>
  );
}
