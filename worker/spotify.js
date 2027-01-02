import { HttpError, setting } from "./http.js";

/* What is playing on Spotify right now, asked at most once a minute. */
let last = { at: 0, song: null };

async function fetchSong(env) {
  const login = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: setting(env, "SPOTIPY_REFRESH_TOKEN"),
      client_id: setting(env, "SPOTIPY_CLIENT_ID"),
      client_secret: setting(env, "SPOTIPY_CLIENT_SECRET"),
    }),
  });
  if (!login.ok) throw new HttpError(502, "Spotify didn't accept the saved sign-in.");
  const { access_token } = await login.json();
  const res = await fetch("https://api.spotify.com/v1/me/player/currently-playing", { headers: { Authorization: `Bearer ${access_token}` } });
  if (!res.ok) throw new HttpError(502, "Spotify didn't answer.");
  const { is_playing, item } = res.status === 204 ? {} : await res.json();
  if (!is_playing || !item?.album) return { playing: false }; // podcasts have no album
  return {
    playing: true,
    track: item.name,
    artist: item.artists.map((a) => a.name).join(", "),
    album: item.album.name,
    image: item.album.images[0]?.url,
    url: item.external_urls.spotify,
  };
}

export async function nowPlaying(env) {
  if (Date.now() - last.at > 60_000) last = { song: await fetchSong(env), at: Date.now() };
  return Response.json(last.song);
}
