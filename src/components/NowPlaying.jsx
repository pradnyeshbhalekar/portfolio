import { useEffect, useState } from "react";
import { Gamepad2 } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/* A pill on the back of the TV with the game being played, picked in the studio. Without one there is nothing here.
   --s is the scale of the PS5 scene (see Aboutme.jsx), so the pill stays on the TV at every size. */
export default function NowPlaying() {
  const [game, setGame] = useState(null);
  const [noCover, setNoCover] = useState(false);

  useEffect(() => {
    if (!API_BASE_URL) return;
    fetch(`${API_BASE_URL}/api/now-playing`)
      .then((res) => (res.ok ? res.json() : { game: null }))
      .then((answer) => setGame(answer.game))
      .catch((err) => console.warn("Could not load the game", err));
  }, []);

  if (!game) return null;

  const Pill = game.url ? "a" : "div";
  return (
    <div className="absolute [--s:2.5] lg:[--s:3.4] xl:[--s:4] left-[calc(50%+22.6px*var(--s))] top-[calc(50%-17px*var(--s))] w-[calc(64px*var(--s))] -translate-x-1/2 -translate-y-1/2 flex justify-center">
      <Pill
        {...(game.url && { href: game.url, target: "_blank", rel: "noopener noreferrer" })}
        title={`Currently playing: ${game.title}`}
        className={`pointer-events-auto flex items-center gap-1.5 xl:gap-2 min-w-0 max-w-full px-2.5 xl:px-3.5 py-1 rounded-full bg-[#1b1e3a] border border-[#4a5088] text-white text-[10px] lg:text-xs xl:text-sm font-medium leading-tight ${game.url ? "hover:border-[#ffd48a] transition-colors" : ""}`}
      >
        {game.image && !noCover ? (
          <img src={game.image} alt="" onError={() => setNoCover(true)} className="flex-none w-3 h-4 lg:w-[15px] lg:h-5 xl:w-[18px] xl:h-6 object-cover rounded-sm" />
        ) : (
          <Gamepad2 className="flex-none w-3 h-3 lg:w-3.5 lg:h-3.5 xl:w-4 xl:h-4 text-[#7ddc8a]" aria-hidden="true" />
        )}
        <span className="min-w-0 flex flex-col">
          <span className="text-[8px] lg:text-[9px] xl:text-[11px] text-[#ffd48a]">Currently playing: </span>
          <span className="truncate">{game.title}</span>
        </span>
      </Pill>
    </div>
  );
}
