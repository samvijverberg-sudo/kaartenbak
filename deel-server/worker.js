// Routebak – korte deellinks met eigen voorbeeldkaartje (Cloudflare Worker)
// Bewaart bij het delen de route-code, naam en een kaartplaatje in KV (binding: DEEL).
// /r/<id>  pagina met titel en plaatje voor WhatsApp; stuurt de bezoeker door naar de Routebak
// /i/<id>  het kaartplaatje (jpg)
// /c/<id>  de route-code (voor plakken in de Routebak)
// POST /s  nieuwe link maken (alleen vanaf de Routebak)
// Brievenbus (iPhone-opdracht 'Naar Routebak'):
// POST /b/<code>        route afgeven (base64-tekst of het bestand zelf); blijft max. 3 dagen staan
// GET  /b/<code>        de Routebak haalt de wachtende routes op
// POST /b/<code>/ok     de Routebak meldt welke routes binnen zijn; die worden gewist

const APP = "https://samvijverberg-sudo.github.io/kaartenbak/routes/";
const ALLOWED_ORIGINS = ["https://samvijverberg-sudo.github.io", "http://localhost:8765"];
const CODE_RE = /^[A-Za-z0-9_-]{4,30000}$/;
const ID_RE = /^[A-Za-z0-9]{8}$/;
const BUS_RE = /^\/b\/([A-Za-z0-9]{20,40})(\/ok)?$/;
const B64_RE = /^[A-Za-z0-9+/=_\-\s]+$/;
function b64(u) { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}
const json = (d, s, o) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(o) } });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function newId() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789", b = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(b, x => a[x % a.length]).join("");
}
function unb64(s) { const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);
    const p = url.pathname;
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });

    const bm = p.match(BUS_RE);
    if (bm) {
      const key = "bx:" + bm[1];
      const load = async () => (await env.DEEL.get(key, "json")) || [];
      if (request.method === "POST" && !bm[2]) {
        const raw = new Uint8Array(await request.arrayBuffer());
        if (!raw.length || raw.length > 4000000) return json({ error: "size" }, 413, origin);
        let txt = null;
        try { txt = new TextDecoder("utf-8", { fatal: true }).decode(raw).trim(); } catch {}
        let item;
        if (txt && B64_RE.test(txt) && txt.length > 40) item = { k: "b64", v: txt.replace(/\s+/g, "") };
        else if (txt && /<gpx|<\?xml|<kml|TrainingCenterDatabase/i.test(txt.slice(0, 2000))) item = { k: "txt", v: txt };
        else item = { k: "b64", v: b64(raw) };
        const list = (await load()).filter(x => Date.now() - x.t < 3 * 86400000);
        if (list.length >= 10) return json({ error: "full" }, 429, origin);
        list.push({ id: Date.now().toString(36) + newId(), ...item, t: Date.now() });
        await env.DEEL.put(key, JSON.stringify(list), { expirationTtl: 3 * 86400 });
        return new Response("Ontvangen. Open nu de Routebak.", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8", ...cors(origin) } });
      }
      if (request.method === "POST" && bm[2]) {
        let b; try { b = await request.json(); } catch { return json({ error: "bad_json" }, 400, origin); }
        const ids = new Set(Array.isArray(b.ids) ? b.ids.filter(x => typeof x === "string") : []);
        const list = (await load()).filter(x => !ids.has(x.id));
        if (list.length) await env.DEEL.put(key, JSON.stringify(list), { expirationTtl: 3 * 86400 }); else await env.DEEL.delete(key);
        return json({ ok: ids.size }, 200, origin);
      }
      if (request.method === "GET") return json({ items: await load() }, 200, origin);
      return json({ error: "method" }, 405, origin);
    }

    if (request.method === "POST" && p === "/s") {
      if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: "origin" }, 403, origin);
      let b;
      try { b = await request.json(); } catch { return json({ error: "bad_json" }, 400, origin); }
      if (typeof b.c !== "string" || !CODE_RE.test(b.c)) return json({ error: "code" }, 400, origin);
      const n = String(b.n || "Route").slice(0, 120), d = String(b.d || "").slice(0, 200);
      let img = null;
      if (typeof b.img === "string" && b.img.length < 600000) { try { img = unb64(b.img); } catch {} }
      let id = newId();
      if (await env.DEEL.get(id)) id = newId();
      await env.DEEL.put(id, JSON.stringify({ c: b.c, n, d, i: !!img, t: Date.now() }));
      if (img) await env.DEEL.put("i:" + id, img);
      return json({ id, url: url.origin + "/r/" + id }, 200, origin);
    }
    if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "method" }, 405, origin);

    let m;
    if ((m = p.match(/^\/i\/([A-Za-z0-9]{8})(\.jpg)?$/))) {
      const img = await env.DEEL.get("i:" + m[1], "arrayBuffer");
      if (!img) return Response.redirect(APP + "deel.jpg", 302);
      return new Response(img, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" } });
    }
    if ((m = p.match(/^\/c\/([A-Za-z0-9]{8})$/))) {
      const r = await env.DEEL.get(m[1], "json");
      return r ? json({ c: r.c, n: r.n }, 200, origin) : json({ error: "not_found" }, 404, origin);
    }
    if ((m = p.match(/^\/r\/([A-Za-z0-9]{8})$/))) {
      const r = await env.DEEL.get(m[1], "json");
      if (!r) return Response.redirect(APP, 302);
      const to = APP + "#r=" + r.c, img = r.i ? url.origin + "/i/" + m[1] + ".jpg" : APP + "deel.jpg";
      const html = `<!doctype html><html lang="nl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(r.n)}</title>
<meta property="og:type" content="website"><meta property="og:site_name" content="Routebak">
<meta property="og:title" content="${esc(r.n)}">
<meta property="og:description" content="${esc(r.d || "Bekijk de route op de kaart en zet hem op je Wahoo of Garmin")}">
<meta property="og:image" content="${esc(img)}">
${r.i ? '<meta property="og:image:width" content="800"><meta property="og:image:height" content="800">' : ""}
<meta property="og:url" content="${esc(url.origin + p)}"><meta name="twitter:card" content="summary_large_image">
<style>body{font:17px system-ui,sans-serif;margin:40px 20px;text-align:center;color:#1b2430}a{color:#1d4ed8}</style>
</head><body><p>Route openen in de Routebak…</p><p><a href="${esc(to)}">Tik hier als hij niet vanzelf opent</a></p>
<script>location.replace(${JSON.stringify(to).replace(/</g, "\\u003c")})</script></body></html>`;
      return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
    }
    if (p === "/") return Response.redirect(APP, 302);
    return new Response("Niet gevonden", { status: 404 });
  },
};
