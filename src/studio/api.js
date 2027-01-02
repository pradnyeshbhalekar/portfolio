const API = import.meta.env.VITE_API_BASE_URL;
const TOKEN_KEY = "studio-token";

// On the site itself a cookie that scripts can't see keeps the studio signed in. Anywhere else (npm run dev)
// browsers don't send that cookie, so there Google's own one-hour sign-in is used.
const HAS_COOKIE = Boolean(API) && new URL(API, window.location.href).origin === window.location.origin;

const getToken = () => sessionStorage.getItem(TOKEN_KEY);
const setToken = (token) => (token ? sessionStorage.setItem(TOKEN_KEY, token) : sessionStorage.removeItem(TOKEN_KEY));

export const api = (path = "", options) => call(`/api/posts${path}`, options);

export async function signIn(token) {
  setToken(token);
  if (!HAS_COOKIE) return;
  try { await call("/api/session", { method: "POST" }); } finally { setToken(null); }
}

export async function signOut() {
  setToken(null);
  if (HAS_COOKIE) await call("/api/session", { method: "DELETE" });
}

// Calls the backend. A 401 means the sign-in ran out; `signedOut` marks it for the page.
export async function call(path, { method = "GET", body, signal } = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && { "Content-Type": "application/json" }) },
      body: body && JSON.stringify(body),
      signal,
    });
  } catch {
    throw new Error("Can't reach the backend. Check your connection.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(data.error ?? `The backend answered with an error (${res.status}).`), { signedOut: res.status === 401 });
  }
  return data;
}

const MB = 1024 * 1024;
// Cloudinary's free plan stops here
export const LIMITS = { image: 10 * MB, video: 100 * MB };

function send(url, fields, file, onProgress, signal) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    Object.entries(fields).forEach(([k, v]) => form.append(k, v));
    form.append("file", file);
    const xhr = new XMLHttpRequest(); // fetch can't report upload progress
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      if (xhr.status < 300) return resolve();
      let message;
      try { message = JSON.parse(xhr.responseText).error.message; } catch { /* not JSON */ }
      reject(new Error(message ?? `Upload failed (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection."));
    xhr.onabort = () => reject(new Error("Cancelled."));
    signal.addEventListener("abort", () => xhr.abort());
    xhr.send(form);
  });
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The mp4 is made after the upload; a post shouldn't go up before its video can play.
async function untilPlayable(src, signal) {
  for (let tries = 0; tries < 100; tries++) {
    if (signal.aborted) throw new Error("Cancelled.");
    const res = await fetch(src, { method: "HEAD", cache: "no-store", signal }).catch(() => null);
    if (res?.ok) return;
    await wait(3000);
  }
  throw new Error("The video is taking too long to process. Remove it and try again.");
}

export async function uploadFile(file, { onProgress, onProcessing, signal }) {
  const type = file.type.startsWith("video/") ? "video" : "image";
  const { url, fields, media } = await api("/upload", { method: "POST", body: { type } });
  if (signal.aborted) throw new Error("Cancelled.");
  await send(url, fields, file, onProgress, signal);
  if (type === "video") {
    onProcessing();
    await untilPlayable(media.src, signal);
  }
  return media;
}
