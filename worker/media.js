/* Photos and videos live on Cloudinary. The browser uploads straight to it with a signature made here,
   so big files never pass through the Worker and the API secret never leaves it. */
import { setting } from "./http.js";

const API_BASE = "https://api.cloudinary.com/v1_1";
const DELIVERY_BASE = "https://res.cloudinary.com";
const FOLDER = "portfolio-posts";
export const PUBLIC_ID = `${FOLDER}/[0-9a-f]{32}`;

// Every video becomes an H.264 mp4 that plays everywhere (phones record HEVC). That and its stills are made
// right after the upload, because Cloudinary won't process big videos at the moment somebody asks for them.
const VIDEO = "c_limit,h_1920,q_auto,vc_h264,w_1080";
const TALL = "c_fill,g_center,h_960,w_540", PORTRAIT = "c_fill,g_center,h_900,w_720", WIDE = "c_fill,g_center,h_540,w_960";
const CROPS = { reel: TALL, photo: PORTRAIT, carousel: PORTRAIT }; // every other kind of post is shown wide
const videoStill = (crop) => `${crop},q_auto,so_0`;

export function config(env) {
  const [cloud, key, secret] = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"].map((name) => setting(env, name));
  return cloud && key && secret ? { cloud, key, secret } : null;
}

const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
export const randomHex = (length) => hex(crypto.getRandomValues(new Uint8Array(length / 2)));

async function signed(params, { key, secret }) {
  const text = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  const signature = hex(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text + secret)));
  return { ...params, api_key: key, signature };
}

const now = () => Math.floor(Date.now() / 1000);

/* What the browser needs to upload one file: where to, and which fields to send along with it. */
export async function signedUpload(env, type) {
  const account = config(env);
  const params = { public_id: `${FOLDER}/${randomHex(32)}`, timestamp: now() };
  if (type === "video") {
    params.eager = [`${VIDEO}/mp4`, ...[TALL, PORTRAIT, WIDE].map((crop) => `${videoStill(crop)}/jpg`)].join("|");
    params.eager_async = "true";
  }
  return {
    url: `${API_BASE}/${account.cloud}/${type}/upload`,
    fields: await signed(params, account),
    media: describe(env, { type, public_id: params.public_id }, "carousel"),
  };
}

/* The addresses of one photo or video: the full thing, and a still cropped to suit the kind of post. */
export function describe(env, { type, public_id }, kind) {
  if (type === "youtube") {
    return { type, public_id, src: `https://www.youtube-nocookie.com/embed/${public_id}`, still: `https://i.ytimg.com/vi/${public_id}/hqdefault.jpg` };
  }
  const base = `${DELIVERY_BASE}/${setting(env, "CLOUDINARY_CLOUD_NAME")}/${type}/upload`;
  const crop = CROPS[kind] ?? WIDE;
  return type === "video"
    ? { type, public_id, src: `${base}/${VIDEO}/${public_id}.mp4`, still: `${base}/${videoStill(crop)}/${public_id}.jpg` }
    : { type, public_id, src: `${base}/c_limit,h_1800,w_1440,f_auto,q_auto/${public_id}`, still: `${base}/${crop},f_auto,q_auto/${public_id}` };
}

export async function remove(env, { type, public_id }) {
  if (type === "youtube") return;
  const account = config(env);
  if (!account) throw new Error("Cloudinary isn't set up");
  const fields = await signed({ public_id, timestamp: now(), invalidate: "true" }, account);
  const res = await fetch(`${API_BASE}/${account.cloud}/${type}/destroy`, { method: "POST", body: new URLSearchParams(fields), signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Cloudinary: ${res.status}`);
}
