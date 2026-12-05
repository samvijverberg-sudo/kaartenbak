// MTB-trip datumprikker – gedeelde opslag (Cloudflare Worker + KV)
// Bewaart per trip wie welke dagen kan, zodat iedereen hetzelfde overzicht ziet.
//
// Instellen in Cloudflare (zie LEESMIJ.md):
//   KV-namespace gekoppeld als  PRIKKER
//
// Sleutels in KV:
//   <trip>:p:<naam-klein>   een persoon   (gegevens ook in de metadata, zodat één lijst-opvraag genoeg is)
//   <trip>:x:<jjjj-mm-dd>   een toegevoegde dag

const ALLOWED_ORIGINS = [
  "https://samvijverberg-sudo.github.io",
  "http://localhost:8799",
];

const TRIP_RE = /^[a-z0-9-]{1,40}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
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
const cleanName = n => (typeof n === "string" ? n.trim().replace(/\s+/g, " ").slice(0, 30) : "");
const idOf = n => cleanName(n).toLowerCase();
function cleanDays(v) {
  const out = {};
  if (!v || typeof v !== "object") return out;
  for (const [d, k] of Object.entries(v).slice(0, 400)) if (DATE_RE.test(d) && (k === 1 || k === 2)) out[d] = k;
  return out;
}
// Compact voor de metadata (max 1024 bytes): "261207" i.p.v. "2026-12-07".
const pack = v => Object.entries(v).map(([d, k]) => d.slice(2).replace(/-/g, "") + k).join(",");
const unpack = s => Object.fromEntries((s || "").split(",").filter(Boolean).map(x => ["20" + x.slice(0, 2) + "-" + x.slice(2, 4) + "-" + x.slice(4, 6), +x[6]]));

async function listAll(kv, prefix) {
  const keys = []; let cursor;
  do { const r = await kv.list({ prefix, cursor }); keys.push(...r.keys); cursor = r.list_complete ? null : r.cursor; } while (cursor);
  return keys;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method === "GET" && url.pathname === "/") return json({ ok: true, app: "mtb-prikker" }, 200, origin);
    if (!env.PRIKKER) return json({ error: "not_configured" }, 500, origin);

    const m = url.pathname.match(/^\/trip\/([^/]+)(?:\/(person|extra))?$/);
    if (!m || !TRIP_RE.test(m[1])) return json({ error: "not_found" }, 404, origin);
    const trip = m[1], what = m[2];
    if (request.method !== "GET" && !ALLOWED_ORIGINS.includes(origin)) return json({ error: "origin" }, 403, origin);

    // Alles van een trip ophalen
    if (request.method === "GET" && !what) {
      const keys = await listAll(env.PRIKKER, trip + ":");
      const people = [], extra = [];
      for (const k of keys) {
        if (k.name.startsWith(trip + ":x:")) extra.push(k.name.slice(trip.length + 3));
        else if (k.name.startsWith(trip + ":p:")) {
          let p = k.metadata && k.metadata.n ? { n: k.metadata.n, t: k.metadata.t, v: unpack(k.metadata.v) } : null;
          if (!p) { try { p = JSON.parse(await env.PRIKKER.get(k.name)); } catch { p = null; } }
          if (p && p.n) people.push(p);
        }
      }
      return json({ people, extra: extra.sort() }, 200, origin);
    }

    let body = {};
    if (request.method === "PUT") { try { body = await request.json(); } catch { return json({ error: "bad_json" }, 400, origin); } }

    if (what === "person" && request.method === "PUT") {
      const n = cleanName(body.n); if (!n) return json({ error: "name" }, 400, origin);
      const p = { n, t: Math.floor(Date.now() / 60000), v: cleanDays(body.v) };
      const meta = { n, t: p.t, v: pack(p.v) };
      const fits = JSON.stringify(meta).length < 1000;
      await env.PRIKKER.put(`${trip}:p:${idOf(n)}`, JSON.stringify(p), fits ? { metadata: meta } : {});
      const old = idOf(body.old || "");
      if (old && old !== idOf(n)) await env.PRIKKER.delete(`${trip}:p:${old}`);
      return json({ ok: true, person: p }, 200, origin);
    }
    if (what === "person" && request.method === "DELETE") {
      const id = idOf(url.searchParams.get("n")); if (!id) return json({ error: "name" }, 400, origin);
      await env.PRIKKER.delete(`${trip}:p:${id}`);
      return json({ ok: true }, 200, origin);
    }
    if (what === "extra" && (request.method === "PUT" || request.method === "DELETE")) {
      const d = request.method === "PUT" ? body.d : url.searchParams.get("d");
      if (!DATE_RE.test(d || "")) return json({ error: "date" }, 400, origin);
      if (request.method === "PUT") await env.PRIKKER.put(`${trip}:x:${d}`, "1");
      else await env.PRIKKER.delete(`${trip}:x:${d}`);
      return json({ ok: true }, 200, origin);
    }
    return json({ error: "method" }, 405, origin);
  },
};
