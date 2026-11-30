// Routebak – Strava-koppeling (Cloudflare Worker)
// Bewaart alleen het Strava Client Secret en wisselt codes/tokens met Strava.
// Er wordt niets opgeslagen: de tokens gaan rechtstreeks terug naar de telefoon van de gebruiker.
//
// Instellen in Cloudflare (Settings → Variables and Secrets):
//   STRAVA_CLIENT_ID      (tekst)   bijv. 302167
//   STRAVA_CLIENT_SECRET  (geheim)  je Client Secret uit Strava

const ALLOWED_ORIGINS = [
  "https://samvijverberg-sudo.github.io",
  "http://localhost:8765",
];

function cors(origin) {
  const ok = ALLOWED_ORIGINS.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(origin) },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method === "GET" && url.pathname === "/") return json({ ok: true, app: "routebak-strava" }, 200, origin);
    if (request.method !== "POST") return json({ error: "method" }, 405, origin);
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: "origin" }, 403, origin);
    if (!env.STRAVA_CLIENT_ID || !env.STRAVA_CLIENT_SECRET) return json({ error: "not_configured" }, 500, origin);

    let body;
    try { body = await request.json(); } catch { return json({ error: "bad_json" }, 400, origin); }

    const form = new URLSearchParams({ client_id: env.STRAVA_CLIENT_ID, client_secret: env.STRAVA_CLIENT_SECRET });
    if (url.pathname === "/token" && typeof body.code === "string" && body.code.length < 200) {
      form.set("grant_type", "authorization_code");
      form.set("code", body.code);
    } else if (url.pathname === "/refresh" && typeof body.refresh_token === "string" && body.refresh_token.length < 200) {
      form.set("grant_type", "refresh_token");
      form.set("refresh_token", body.refresh_token);
    } else {
      return json({ error: "bad_request" }, 400, origin);
    }

    const r = await fetch("https://www.strava.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
    });
    let data = {};
    try { data = await r.json(); } catch {}
    if (!r.ok) return json({ error: "strava", status: r.status, message: data.message || "" }, r.status === 429 ? 429 : 400, origin);

    const a = data.athlete || {};
    return json({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at,
      athlete: a.id ? { firstname: a.firstname || "", lastname: a.lastname || "" } : undefined,
    }, 200, origin);
  },
};
