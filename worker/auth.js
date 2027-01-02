import { createRemoteJWKSet, errors, jwtVerify } from "jose";
import { HttpError, setting } from "./http.js";
import { sessionEmail } from "./session.js";

const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

/* Only lets through somebody in ADMIN_EMAILS, by the cookie of a session (see session.js) or a Google ID token.
   Returns their email. */
export async function requireAdmin(request, env) {
  const clientId = setting(env, "GOOGLE_CLIENT_ID");
  const admins = setting(env, "ADMIN_EMAILS").toLowerCase().split(",").map((e) => e.trim()).filter(Boolean);
  // without these nobody can be checked, so nobody gets in
  if (!clientId || !admins.length) throw new HttpError(503, "Sign-in isn't set up: GOOGLE_CLIENT_ID and ADMIN_EMAILS are needed.");

  if (!request.headers.has("Authorization")) {
    const email = await sessionEmail(request, env);
    if (email && admins.includes(email)) return email; // checked each time, so leaving ADMIN_EMAILS ends it
  }

  const [, token] = (request.headers.get("Authorization") ?? "").match(/^Bearer (.+)$/) ?? [];
  if (!token) throw new HttpError(401, "Sign in first.");

  let claims;
  try {
    ({ payload: claims } = await jwtVerify(token, googleKeys, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: clientId,
      algorithms: ["RS256"],
      requiredClaims: ["exp"],
    }));
  } catch (err) {
    // anything that isn't about the token itself means Google's keys couldn't be fetched
    const badToken = err instanceof errors.JOSEError && !(err instanceof errors.JWKSTimeout) && err.code !== "ERR_JOSE_GENERIC";
    if (!badToken) throw new HttpError(503, "Couldn't reach Google to check your sign-in. Try again.");
    throw new HttpError(401, "Your sign-in has expired. Sign in again.");
  }
  if (claims.email_verified !== true || !admins.includes(String(claims.email).toLowerCase())) {
    throw new HttpError(403, "This Google account can't post here.");
  }
  return String(claims.email).toLowerCase();
}
