/* Thrown anywhere to answer with this status and message. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/* A setting from the Cloudflare dashboard, without stray spaces. */
export const setting = (env, name) => (env[name] ?? "").trim();
