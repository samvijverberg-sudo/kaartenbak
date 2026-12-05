// Datumprikker – gedeelde opslag (Cloudflare Worker + KV)
// Meerdere prikkers (trips), elk met deelnemers, vragen, een vastgezette datum en routes per dag.
//
// Instellen in Cloudflare (zie LEESMIJ.md):  KV-namespace gekoppeld als  PRIKKER
//
// Sleutels in KV:
//   meta:<trip>             gegevens van de prikker (naam, dagen, eigenaar, vaste datum, routes …); samenvatting in de metadata
//   img:<trip>              foto (jpeg)
//   <trip>:p:<naam-klein>   een deelnemer (dagen, antwoorden, aanmelding); ook in de metadata als het past
//   <trip>:x:<jjjj-mm-dd>   een toegevoegde dag
//   <trip>:q:<id>           een vraag
//   backup:…                reservekopieën (worden hier niet gebruikt)
//
// Oude app-versies gebruiken alleen GET /trip/<id> (people, extra) en PUT …/person en …/extra: dat blijft werken.

const ALLOWED_ORIGINS = [
  "https://samvijverberg-sudo.github.io",
  "http://localhost:8799",
];
const TRIP_RE = /^[a-z0-9-]{1,40}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const ID_RE = /^[a-z0-9]{1,16}$/;
const ARCHIVE_DAYS = 14;
const DAY = 864e5;

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Owner",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}
function json(data, status, origin) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(origin) } });
}
const str = (s, max) => (typeof s === "string" ? s.trim().replace(/\s+/g, " ").slice(0, max) : "");
const cleanName = n => str(n, 30);
const idOf = n => cleanName(n).toLowerCase();
const isDate = d => typeof d === "string" && DATE_RE.test(d);
function cleanDays(v) {
  const out = {};
  if (!v || typeof v !== "object") return out;
  for (const [d, k] of Object.entries(v).slice(0, 400)) if (isDate(d) && (k === 1 || k === 2)) out[d] = k;
  return out;
}
function cleanAnswers(a) {
  const out = {};
  if (!a || typeof a !== "object") return out;
  for (const [q, v] of Object.entries(a).slice(0, 50)) {
    if (!ID_RE.test(q) || !Array.isArray(v)) continue;
    const idx = [...new Set(v.filter(i => Number.isInteger(i) && i >= 0 && i < 20))].slice(0, 20);
    if (idx.length) out[q] = idx;
  }
  return out;
}
async function sha(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
const rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => "abcdefghijkmnpqrstuvwxyz23456789"[x % 32]).join("");

// Compact voor de metadata (max 1024 bytes)
const packV = v => Object.entries(v).map(([d, k]) => d.slice(2).replace(/-/g, "") + k).join(",");
const unpackV = s => Object.fromEntries((s || "").split(",").filter(Boolean).map(x => ["20" + x.slice(0, 2) + "-" + x.slice(2, 4) + "-" + x.slice(4, 6), +x[6]]));
const packA = a => Object.entries(a).map(([q, v]) => q + "=" + v.join(".")).join(";");
const unpackA = s => Object.fromEntries((s || "").split(";").filter(Boolean).map(x => { const [q, v] = x.split("="); return [q, v.split(".").map(Number)]; }));

async function listAll(kv, prefix) {
  const keys = []; let cursor;
  do { const r = await kv.list({ prefix, cursor }); keys.push(...r.keys); cursor = r.list_complete ? null : r.cursor; } while (cursor);
  return keys;
}
async function getMeta(kv, trip) { try { return JSON.parse(await kv.get("meta:" + trip)); } catch { return null; } }
function summary(m) {
  return { name: m.name, created: m.created, archived: m.archived || null, fixed: m.fixed || null, img: m.img || 0, start: m.start, end: m.end, owner: m.ownerName || "" };
}
async function putMeta(kv, trip, m) { await kv.put("meta:" + trip, JSON.stringify(m), { metadata: summary(m) }); }
async function deleteTrip(kv, trip) {
  const keys = await listAll(kv, trip + ":");
  for (const k of keys) await kv.delete(k.name);
  await kv.delete("img:" + trip); await kv.delete("meta:" + trip);
}
function publicMeta(m) { if (!m) return null; const { ownerHash, ...rest } = m; return rest; }

// Agenda-bestand (hele dagen)
function ics(trip, m) {
  const d = s => s.replace(/-/g, "");
  const tm = m.fixed.from === m.fixed.to && m.times && m.times[m.fixed.from];   // één dag met een tijd: afspraak van 2 uur
  const end = new Date(m.fixed.to + "T00:00:00Z"); end.setUTCDate(end.getUTCDate() + 1);
  const esc = s => String(s).replace(/[\\,;]/g, c => "\\" + c).replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Routebak//Datumprikker//NL", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:${trip}-${d(m.fixed.from)}@routebak`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    ...(tm ? [`DTSTART:${d(m.fixed.from)}T${tm.replace(":", "")}00`, `DURATION:PT2H`]
          : [`DTSTART;VALUE=DATE:${d(m.fixed.from)}`, `DTEND;VALUE=DATE:${end.toISOString().slice(0, 10).replace(/-/g, "")}`]),
    `SUMMARY:${esc(m.name)}`, `DESCRIPTION:${esc("Datumprikker: https://samvijverberg-sudo.github.io/kaartenbak/routes/mtb/?t=" + trip)}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);
    const kv = env.PRIKKER;
    const M = request.method;
    if (M === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
    if (M === "GET" && url.pathname === "/") return json({ ok: true, app: "mtb-prikker", v: 2 }, 200, origin);
    if (!kv) return json({ error: "not_configured" }, 500, origin);
    if (M !== "GET" && !ALLOWED_ORIGINS.includes(origin)) return json({ error: "origin" }, 403, origin);

    // ---- lijst van prikkers: alleen de gevraagde (die iemand zelf kent) ----
    if (url.pathname === "/trips" && M === "GET") {
      const want = new Set((url.searchParams.get("ids") || "").split(",").filter(id => TRIP_RE.test(id)).slice(0, 100));
      const keys = await listAll(kv, "meta:");
      const trips = [];
      for (const k of keys) {
        const id = k.name.slice(5); const s = k.metadata || {};
        if (s.archived && Date.now() - s.archived > ARCHIVE_DAYS * DAY) { await deleteTrip(kv, id); continue; }   // na 14 dagen archief: weg
        if (!want.has(id)) continue;
        const people = await listAll(kv, id + ":p:");
        trips.push({ id, ...s, count: people.length });
      }
      return json({ trips }, 200, origin);
    }
    // ---- nieuwe prikker ----
    if (url.pathname === "/trips" && M === "POST") {
      let b; try { b = await request.json(); } catch { return json({ error: "bad_json" }, 400, origin); }
      const name = str(b.name, 60); if (!name) return json({ error: "name" }, 400, origin);
      // losse datums (zelf gekozen in de kalender), eventueel met een tijd
      const dates = Array.isArray(b.dates) ? [...new Set(b.dates.filter(isDate))].sort().slice(0, 150) : [];
      const times = {};
      if (b.times && typeof b.times === "object") for (const d of dates) if (typeof b.times[d] === "string" && TIME_RE.test(b.times[d])) times[d] = b.times[d];
      if (dates.length) { b.start = dates[0]; b.end = dates.at(-1); }
      if (!isDate(b.start) || !isDate(b.end) || b.end < b.start) return json({ error: "dates" }, 400, origin);
      const weekdays = Array.isArray(b.weekdays) ? [...new Set(b.weekdays.filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort() : [];
      if (!weekdays.length && !dates.length) return json({ error: "weekdays" }, 400, origin);
      const id = rid(8), token = rid(24);
      const m = { id, name, start: b.start, end: b.end, weekdays, ...(dates.length ? { dates, times } : {}), created: Date.now(), ownerName: cleanName(b.ownerName), ownerHash: await sha(token), img: 0, fixed: null, archived: null, routes: {} };
      await putMeta(kv, id, m);
      return json({ id, token, meta: publicMeta(m) }, 200, origin);
    }

    const m = url.pathname.match(/^\/trip\/([^/]+)(?:\/(person|extra|question|meta|img|ics))?$/);
    if (!m || !TRIP_RE.test(m[1])) return json({ error: "not_found" }, 404, origin);
    const trip = m[1], what = m[2];
    const meta = await getMeta(kv, trip);
    const owner = async () => !!meta && !!meta.ownerHash && (await sha(request.headers.get("X-Owner") || "")) === meta.ownerHash;

    // ---- alles van een prikker ----
    if (M === "GET" && !what) {
      const keys = await listAll(kv, trip + ":");
      const people = [], extra = [], questions = [];
      for (const k of keys) {
        const rest = k.name.slice(trip.length + 1);
        if (rest.startsWith("x:")) extra.push(rest.slice(2));
        else if (rest.startsWith("p:")) {
          const md = k.metadata;
          let p = md && md.n ? { n: md.n, t: md.t, v: unpackV(md.v), a: unpackA(md.a), go: md.go ?? null } : null;
          if (!p) { try { p = JSON.parse(await kv.get(k.name)); } catch { p = null; } }
          if (p && p.n) people.push(p);
        } else if (rest.startsWith("q:")) {
          let q = k.metadata && k.metadata.q ? k.metadata : null;
          if (!q) { try { q = JSON.parse(await kv.get(k.name)); } catch { q = null; } }
          if (q) questions.push(q);
        }
      }
      questions.sort((a, b) => (a.created || 0) - (b.created || 0));
      return json({ meta: publicMeta(meta), people, extra: extra.sort(), questions, owner: await owner() }, 200, origin);
    }
    if (M === "GET" && what === "img") {
      const img = await kv.get("img:" + trip, "arrayBuffer");
      if (!img) return new Response("", { status: 404, headers: cors(origin) });
      return new Response(img, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable", ...cors(origin) } });
    }
    if (M === "GET" && what === "ics") {
      if (!meta || !meta.fixed) return json({ error: "not_fixed" }, 404, origin);
      return new Response(ics(trip, meta), { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="${trip}.ics"`, ...cors(origin) } });
    }

    // ---- deelnemer opslaan (voegt samen met wat er al stond) ----
    if (what === "person" && M === "PUT") {
      let b; try { b = await request.json(); } catch { return json({ error: "bad_json" }, 400, origin); }
      const n = cleanName(b.n); if (!n) return json({ error: "name" }, 400, origin);
      const key = `${trip}:p:${idOf(n)}`;
      let cur = null; try { cur = JSON.parse(await kv.get(key)); } catch {}
      const old = idOf(b.old || "");
      if (!cur && old && old !== idOf(n)) { try { cur = JSON.parse(await kv.get(`${trip}:p:${old}`)); } catch {} }
      const p = {
        n, t: Math.floor(Date.now() / 60000),
        v: b.v !== undefined ? cleanDays(b.v) : (cur?.v || {}),
        a: b.a !== undefined ? cleanAnswers(b.a) : (cur?.a || {}),
        go: b.go === 1 || b.go === 0 ? b.go : b.go === null ? null : (cur?.go ?? null),
      };
      const md = { n, t: p.t, v: packV(p.v), a: packA(p.a), go: p.go };
      await kv.put(key, JSON.stringify(p), JSON.stringify(md).length < 1000 ? { metadata: md } : {});
      if (old && old !== idOf(n)) await kv.delete(`${trip}:p:${old}`);
      return json({ ok: true, person: p }, 200, origin);
    }
    if (what === "person" && M === "DELETE") {
      const id = idOf(url.searchParams.get("n")); if (!id) return json({ error: "name" }, 400, origin);
      await kv.delete(`${trip}:p:${id}`);
      return json({ ok: true }, 200, origin);
    }
    // ---- extra dag ----
    if (what === "extra" && (M === "PUT" || M === "DELETE")) {
      let d = url.searchParams.get("d");
      if (M === "PUT") { try { d = (await request.json()).d; } catch { return json({ error: "bad_json" }, 400, origin); } }
      if (!isDate(d)) return json({ error: "date" }, 400, origin);
      if (M === "PUT") await kv.put(`${trip}:x:${d}`, "1"); else await kv.delete(`${trip}:x:${d}`);
      return json({ ok: true }, 200, origin);
    }
    // ---- vraag ----
    if (what === "question" && M === "PUT") {
      let b; try { b = await request.json(); } catch { return json({ error: "bad_json" }, 400, origin); }
      const q = str(b.q, 120); const opts = (Array.isArray(b.opts) ? b.opts : []).map(o => str(o, 60)).filter(Boolean).slice(0, 12);
      if (!q || opts.length < 2) return json({ error: "question" }, 400, origin);
      const id = rid(8);
      const item = { id, q, opts, multi: !!b.multi, by: cleanName(b.by), created: Date.now() };
      await kv.put(`${trip}:q:${id}`, JSON.stringify(item), JSON.stringify(item).length < 1000 ? { metadata: item } : {});
      return json({ ok: true, question: item }, 200, origin);
    }
    if (what === "question" && M === "DELETE") {
      const id = url.searchParams.get("id"); if (!ID_RE.test(id || "")) return json({ error: "id" }, 400, origin);
      let q = null; try { q = JSON.parse(await kv.get(`${trip}:q:${id}`)); } catch {}
      if (!q) return json({ ok: true }, 200, origin);
      if (!(await owner()) && idOf(q.by) !== idOf(url.searchParams.get("by") || "")) return json({ error: "owner" }, 403, origin);
      await kv.delete(`${trip}:q:${id}`);
      return json({ ok: true }, 200, origin);
    }

    // ---- alleen voor de maker ----
    if (!meta) return json({ error: "not_found" }, 404, origin);
    if (!(await owner())) return json({ error: "owner" }, 403, origin);
    if (what === "meta" && M === "PATCH") {
      let b; try { b = await request.json(); } catch { return json({ error: "bad_json" }, 400, origin); }
      if (b.name !== undefined) { const n = str(b.name, 60); if (n) meta.name = n; }
      if (b.fixed !== undefined) meta.fixed = b.fixed && isDate(b.fixed.from) && isDate(b.fixed.to) && b.fixed.to >= b.fixed.from ? { from: b.fixed.from, to: b.fixed.to } : null;
      if (b.archived !== undefined) meta.archived = b.archived ? Date.now() : null;
      if (b.route !== undefined && b.route && isDate(b.route.d)) {
        meta.routes = meta.routes || {};
        if (b.route.r && typeof b.route.r.link === "string" && b.route.r.link.length < 120000) meta.routes[b.route.d] = { name: str(b.route.r.name, 80), km: Number(b.route.r.km) || 0, hm: Number(b.route.r.hm) || 0, link: b.route.r.link };
        else delete meta.routes[b.route.d];
      }
      await putMeta(kv, trip, meta);
      return json({ ok: true, meta: publicMeta(meta) }, 200, origin);
    }
    if (what === "img" && M === "PUT") {
      const buf = await request.arrayBuffer();
      if (!buf.byteLength || buf.byteLength > 3e6) return json({ error: "size" }, 400, origin);
      await kv.put("img:" + trip, buf);
      meta.img = (meta.img || 0) + 1; await putMeta(kv, trip, meta);
      return json({ ok: true, img: meta.img }, 200, origin);
    }
    if (!what && M === "DELETE") { await deleteTrip(kv, trip); return json({ ok: true }, 200, origin); }
    return json({ error: "method" }, 405, origin);
  },
};
