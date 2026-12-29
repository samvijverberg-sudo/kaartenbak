"use strict";
{
const KEY = "rekenmonsters.v1", app = document.getElementById("app"), BON = 15;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dag = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const geldig = d => d && typeof d === "object" && Array.isArray(d.kids) && d.kids.every(k => k.id && k.name && R[k.r] && K[k.k] && k.maps && k.caught && k.stats && k.days && Array.isArray(k.bon));
let db = { pin: "", kids: [], stil: false };
try { const d = JSON.parse(localStorage.getItem(KEY)); if (geldig(d)) db = d; } catch { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { toast("Opslaan lukt niet op dit toestel"); } };
let kid = null, F = null, ouder = false, form = null;
const zorg = (o, k, v) => o[k] || (o[k] = v);
const kaart = k => zorg(k.maps, `${k.r}-${k.k}`, {});
const vandaag = k => zorg(k.days, dag(), { n: 0, ok: 0, min: 0 });
const show = h => { app.innerHTML = h; scrollTo(0, 0); };
function toast(t) { const oud = document.querySelector(".toast"); if (oud) oud.remove(); const e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 2600); }

/* geluid */
let ac;
function toon(ns, type = "triangle") {
  if (db.stil) return;
  try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); ns.forEach(([f, t, d]) => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.13, s); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + d); }); } catch { }
}
const rustig = matchMedia("(prefers-reduced-motion:reduce)");
const beweeg = (e, k, o) => rustig.matches || !e || !e.animate ? null : e.animate(k, o);
function confetti() { if (rustig.matches || !document.body.animate) return; for (let i = 0; i < 36; i++) { const e = document.createElement("i"); e.className = "cf"; e.style.left = ri(0, 100) + "vw"; e.style.background = pick(["#ffc928", "#ef4d5a", "#3fb4ee", "#7ccb4a", "#9a6be0"]); document.body.append(e); e.animate([{ transform: "none" }, { transform: `translate(${ri(-90, 90)}px,110vh) rotate(${ri(300, 900)}deg)` }], { duration: ri(1500, 3000), delay: ri(0, 400), easing: "ease-in" }).onfinish = () => e.remove(); } }

/* ---------- start en pincode ---------- */
function start() {
  kid = null; ouder = false; F = null;
  if (!db.kids.length) return show(`<div class="full">${decor(0)}<div class="mid"><h1>Rekenmonsters</h1><div class="who">${[0, 1, 2].map(i => `<div style="width:min(150px,27vw)">${monster(i)}</div>`).join("")}</div><div class="panel"><h2>Eerst even een ouder</h2><p class="txtp">Kies een pincode en maak een speler aan. Heeft elk kind een eigen iPad, zet dan op elke iPad alleen dat kind. Met die pincode stel je het niveau in en teken je de verdiende speeltijd af. Schrijf hem ergens op.</p><button class="b" data-a="ouder">Beginnen</button></div></div></div>`);
  show(`<div class="full">${decor(0)}<div class="mid"><h1>Wie speelt er?</h1><div class="who">${db.kids.map((k, i) => `<button data-a="speel" data-v="${i}">${k.mon == null ? `<span class="dark">${monster(0)}</span>` : monster(k.mon, k.caught[k.mon] > 1)}${esc(k.name)}<small>${k.min} minuten gespaard</small></button>`).join("")}</div><button class="b w s" data-a="ouder">Voor ouders</button></div></div>`);
}
function pin(titel, klaar) {
  let v = "";
  const teken = () => { app.querySelectorAll(".dots i").forEach((e, i) => e.classList.toggle("on", i < v.length)); };
  show(`<div class="full">${decor(3)}<div class="mid"><div class="panel" style="max-width:420px"><h2>${titel}</h2><div class="dots" aria-live="polite"><i></i><i></i><i></i><i></i></div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="pin" data-v="${n}">${n}</button>`).join("")}<button data-a="start" style="font-size:17px">Terug</button><button data-a="pin" data-v="0">0</button><button data-a="pin" data-v="w" aria-label="Wis">⌫</button></div></div></div></div>`);
  doe.pin = x => { v = x === "w" ? v.slice(0, -1) : (v + x).slice(0, 4); teken(); if (v.length === 4) { const c = v; v = ""; setTimeout(() => { if (klaar(c) === false) { teken(); beweeg(app.querySelector(".panel"), [{ transform: "translateX(-9px)" }, { transform: "translateX(9px)" }, { transform: "none" }], { duration: 90, iterations: 3 }); toast("Die pincode klopt niet"); } }, 120); } };
}
const metPin = (titel, klaar) => pin(titel, c => { if (c !== db.pin) return false; klaar(); });
const nieuwePin = klaar => pin("Kies een pincode", a => { pin("Nog een keer dezelfde", b => { if (a !== b) { toast("Niet gelijk, probeer opnieuw"); return nieuwePin(klaar); } db.pin = b; save(); klaar(); }); });

/* ---------- kaart ---------- */
const kop = (terug, titel) => `<header class="top"><button class="t" data-a="${terug}">Terug</button><b style="flex:1">${titel}</b>${kid ? `<button class="t m" data-a="kluis">${kid.min} min</button>` : ""}</header>`;
function kaartScherm() {
  if (kid.mon == null) return show(`<div class="full">${decor(0)}<div class="mid"><h1>Kies je maatje</h1><p style="font-size:20px">Je maatje helpt je om monsters te vangen.</p><div class="who">${[0, 1, 2].map(i => `<button data-a="starter" data-v="${i}">${monster(i)}${MON[i][0]}</button>`).join("")}</div></div></div>`);
  const lv = levels(kid.r, kid.k), m = kaart(kid), nu = lv.findIndex((_, i) => !m[i]);
  const X = [22, 54, 80, 66, 34, 60], Y = [13, 23, 37, 53, 64, 82];
  show(`<header class="top"><button class="nm" data-a="start" aria-label="Andere speler">${monster(kid.mon, kid.caught[kid.mon] > 1)}<span>${esc(kid.name)}</span></button><button class="t" data-a="dex">Monsters</button><button class="t" data-a="oefen">Arena</button><button class="t m" data-a="kluis">${kid.min} min</button></header>` + WERELD.map((n, w) => `<section class="world">${decor(w)}<div class="trail"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${X.map((x, i) => `${x} ${Y[i]}`).join("L")}" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="1 17" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>${lv.slice(w * 6, w * 6 + 6).map((l, j) => { const i = w * 6 + j, open = nu < 0 || i <= nu, c = kid.caught[LV(i)]; return `<button class="nd ${l.boss ? "boss" : ""} ${open ? "" : "lock"} ${i === nu ? "now" : ""} ${c ? "" : "new"}" style="left:${X[j]}%;top:${Y[j]}%" data-a="level" data-v="${i}" ${open ? "" : 'aria-disabled="true"'}><i>${monster(LV(i), c > 1)}</i>${m[i] ? sterren(m[i]) : ""}<span>${l.boss ? "Baas: " + MON[LV(i)][0] : l.l}</span></button>`; }).join("")}</div><h2>${n}</h2></section>`).join(""));
  const e = app.querySelector(".now"); if (e && nu > 2) e.scrollIntoView({ block: "center" });
}

/* ---------- gevecht ---------- */
function begin(i) {
  const lv = levels(kid.r, kid.k), m = kaart(kid);
  if (i === "arena") {
    const klaar = lv.filter((l, j) => m[j] && !l.boss).map(l => l.src[0]);
    if (klaar.length < 3) return toast("De arena gaat open als je 3 monsters hebt gevangen");
    const caught = Object.keys(kid.caught).map(Number), nogNiet = caught.filter(c => kid.caught[c] < 2);
    F = { i, src: klaar, n: 10, foe: pick(nogNiet.length ? nogNiet : caught) };
    // zwakste onderdelen eerst
    const zwak = klaar.map(s => { const q = s.g(), c = (kid.cats || {})[q.cat]; return { s, w: (c && c[0] > 4 ? c[1] / c[0] : .6) + Math.random() * .3 }; }).sort((a, b) => a.w - b.w).slice(0, 5).map(x => x.s);
    F.src = zwak;
  } else { const l = lv[i]; F = { i, src: l.src, n: l.n, foe: LV(i), boss: l.boss }; }
  F.rij = kies(F.src, F.n, kid.stats); F.hp = F.n; F.goed = 0; F.reeks = 0;
  const w = i === "arena" ? ri(0, 3) : Math.floor(i / 6);
  show(`<div class="fight"><div class="arena">${decor(w)}<button class="x" data-a="stop">Stop</button><div class="hp">${MON[F.foe][0]}<div>${"<b class='on'></b>".repeat(F.n)}</div></div><div class="foe">${monster(F.foe, i === "arena")}</div><div class="me">${monster(kid.mon, kid.caught[kid.mon] > 1)}</div><div class="orb"></div></div><div class="q" id="q"></div></div>`);
  vraag();
}
function vraag() {
  const q = F.q = F.rij[0], el = document.getElementById("q"); F.wacht = false; F.inp = "";
  el.className = "q" + (q.type === "set" ? " set" : ""); el.scrollTop = 0;
  const txt = q.text ? `<div class="txt">${q.text}</div>` : "";
  if (q.type === "num") {
    const vak = `<span class="in" id="inp" aria-live="polite">&nbsp;</span>`;
    el.innerHTML = `${txt}<div class="sum">${q.pre ? `${q.pre} ${vak} ${q.post}` : `${q.sum || ""} ${vak}`}</div><div class="pad" id="ant">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="cijfer" data-v="${n}">${n}</button>`).join("")}${q.dec ? `<button data-a="cijfer" data-v=",">,</button>` : "<span></span>"}<button data-a="cijfer" data-v="0">0</button><button data-a="cijfer" data-v="w" aria-label="Wis">⌫</button><button class="ok" data-a="ok">Gooi!</button></div>`;
  } else if (q.type === "pick") {
    el.innerHTML = `${txt}${q.clock != null ? klok(q.clock) : ""}${q.digi ? `<div class="digi">${q.digi}</div>` : ""}<div class="opts" id="ant">${q.opts.map(o => `<button data-a="kies" data-v="${esc(o)}">${o}</button>`).join("")}</div>`;
  } else {
    F.t = q.start;
    el.innerHTML = `${txt}${klok(F.t)}<div class="row" id="ant"><button class="b w s" data-a="draai" data-v="60">+ 1 uur</button><button class="b w s" data-a="draai" data-v="${q.step}">+ ${q.step} min</button><button class="b" data-a="ok">Gooi!</button></div>`;
    sleep(el.querySelector(".clk"), q.step);
  }
}
function wijzers(svg, t) { svg.querySelector(".hu").setAttribute("transform", `rotate(${t / 2} 100 100)`); svg.querySelector(".hm").setAttribute("transform", `rotate(${t % 60 * 6} 100 100)`); }
function sleep(svg, step) {
  let hand = null, acc = 0, vorig = 0;
  const pos = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 200 - 100, (e.clientY - r.top) / r.height * 200 - 100]; };
  const hoek = ([x, y]) => (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
  const lijn = (p, a, len) => { const ux = Math.sin(a * Math.PI / 180), uy = -Math.cos(a * Math.PI / 180), d = Math.max(0, Math.min(len, p[0] * ux + p[1] * uy)); return Math.hypot(p[0] - d * ux, p[1] - d * uy); };
  const pak = e => { if (F.wacht) return; const p = pos(e); const dm = lijn(p, F.t % 60 * 6, 55), du = lijn(p, F.t / 2, 34);
    hand = Math.abs(dm - du) < 6 ? (Math.hypot(p[0], p[1]) < 38 ? "u" : "m") : dm < du ? "m" : "u"; // over elkaar: binnenin de korte, buiten de lange
    acc = F.t; vorig = hoek(p); };
  const trek = e => {
    if (!hand || F.wacht) return; const a = hoek(pos(e)); let d = a - vorig; if (d > 180) d -= 360; if (d < -180) d += 360; vorig = a;
    if (hand === "m") { acc = (acc + d / 6 + 1440) % 720; F.t = Math.round(acc / step) * step % 720; }
    else { const m = F.t % 60; F.t = ((Math.round((a * 2 - m) / 60) * 60 + m) % 720 + 720) % 720; }
    wijzers(svg, F.t);
  };
  const los = () => { hand = null; };
  if (window.PointerEvent) {
    svg.addEventListener("pointerdown", e => { pak(e); svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener("pointermove", trek); svg.addEventListener("pointerup", los); svg.addEventListener("pointercancel", los);
  } else { // iOS 12 kent alleen aanraak-events
    svg.addEventListener("touchstart", e => { e.preventDefault(); pak(e.changedTouches[0]); }, { passive: false });
    svg.addEventListener("touchmove", e => { e.preventDefault(); trek(e.changedTouches[0]); }, { passive: false });
    svg.addEventListener("touchend", los); svg.addEventListener("touchcancel", los);
  }
}
function antwoord(a, knop) {
  if (F.wacht) return; F.wacht = true;
  const q = F.q, goed = q.type === "num" ? Math.abs(a - q.ans) < 1e-6 : a === q.ans;
  if (!q.weer) { // alleen de eerste poging telt
    const s = zorg(kid.stats, q.key, [0, 0, 0]); s[0]++; if (goed) s[1]++; s[2] = goed ? Math.min(5, Math.max(0, s[2]) + 1) : -1;
    const c = zorg(zorg(kid, "cats", {}), q.cat, [0, 0]); c[0]++; if (goed) c[1]++;
    const d = vandaag(kid); d.n++; if (goed) { d.ok++; F.goed++; }
    save();
  }
  F.rij.shift();
  const foe = app.querySelector(".foe"), mij = F;
  if (goed) {
    F.hp--; F.reeks++; if (knop) knop.classList.add("good");
    toon([[520 + F.reeks * 25, 0, .12], [780 + F.reeks * 25, .1, .2]]);
    const ar = app.querySelector(".arena").getBoundingClientRect(), fr = foe.getBoundingClientRect(), orb = app.querySelector(".orb"), or = orb.getBoundingClientRect(), dx = fr.left + fr.width / 2 - or.left - 17, dy = fr.top + fr.height * .55 - or.top - 17;
    beweeg(orb, [{ opacity: 1, transform: "none" }, { opacity: 1, transform: `translate(${dx / 2}px,${dy / 2 - ar.height * .22}px) scale(1.3)`, offset: .5 }, { opacity: 1, transform: `translate(${dx}px,${dy}px)` }], { duration: 420, easing: "linear" });
    setTimeout(() => {
      if (F !== mij) return;
      app.querySelectorAll(".hp b").forEach((b, i) => b.classList.toggle("on", i < F.hp));
      beweeg(foe, [{ transform: "none" }, { transform: "translateX(16px) rotate(7deg)" }, { transform: "translateX(-9px) rotate(-5deg)" }, { transform: "none" }], { duration: 330 });
    }, 400);
    setTimeout(() => { if (F === mij) F.rij.length ? vraag() : einde(); }, 1000);
  } else {
    F.reeks = 0; q.weer = true; F.rij.push(q); toon([[260, 0, .18], [210, .15, .25]], "sine");
    const ant = document.getElementById("ant"), el = document.getElementById("q");
    if (knop) { knop.classList.add("bad"); const g = [...ant.children].find(b => b.dataset.v === q.ans); if (g) g.classList.add("good"); }
    if (q.type === "set") wijzers(el.querySelector(".clk"), q.ans);
    if (q.type !== "pick") ant.remove();
    if (q.type === "num") document.getElementById("inp").textContent = nl(q.ans);
    const w = document.createElement("div"); w.className = "why"; w.innerHTML = `<strong>Bijna! Kijk even mee:</strong><div>${q.why}</div><button class="b" data-a="verder">Ik snap het</button>`;
    el.append(w); w.scrollIntoView({ block: "nearest" }); w.querySelector("button").focus({ preventScroll: true });
  }
}
function einde() {
  const f = F, p = f.goed / f.n, st = p >= .95 ? 3 : p >= .8 ? 2 : p >= .7 ? 1 : 0, nodig = Math.ceil(f.n * .7), naam = MON[f.foe][0]; F = null;
  if (!st) {
    toon([[330, 0, .2], [294, .2, .3]], "sine");
    return show(`<div class="full res">${decor(f.i === "arena" ? 3 : Math.floor(f.i / 6))}<div class="mid"><div class="big dark">${monster(f.foe)}</div><div class="panel"><h1>${naam} ontsnapte!</h1><p>Je had er ${f.goed} van de ${f.n} meteen goed. Bij ${nodig} vang je hem. Je weet nu al hoe de lastige moeten!</p><div class="row"><button class="b" data-a="level" data-v="${f.i}">Nog een keer</button><button class="b w" data-a="kaart">Naar de kaart</button></div></div></div></div>`);
  }
  const m = kaart(kid), eerste = f.i === "arena" || !m[f.i], d = vandaag(kid);
  let extra = "";
  if (f.i === "arena") { if (kid.caught[f.foe] < 2) { kid.caught[f.foe] = 2; extra = `${naam} is nu een gouden monster!`; } }
  else { if (!kid.caught[f.foe]) kid.caught[f.foe] = 1; else if (eerste) { kid.caught[f.foe] = 2; extra = `${naam} is nu een gouden monster!`; } m[f.i] = Math.max(m[f.i] || 0, st); }
  const plusM = eerste ? Math.max(0, Math.min(kid.per * (f.boss ? 2 : 1), kid.max - d.min)) : 0;
  kid.min += plusM; d.min += plusM; save();
  toon([[523, 0, .15], [659, .13, .15], [784, .26, .15], [1047, .39, .45]]); confetti();
  show(`<div class="full res">${decor(f.i === "arena" ? 3 : Math.floor(f.i / 6))}<div class="mid"><div class="big">${monster(f.foe, kid.caught[f.foe] > 1)}</div><div class="panel"><h1>${eerste && f.i !== "arena" ? `${naam} gevangen!` : "Gewonnen!"}</h1>${sterren(st)}${extra ? `<p>${extra}</p>` : ""}${plusM ? `<div class="plus">+ ${plusM} minuten speeltijd</div>` : `<p>${eerste ? "Je hebt vandaag al het maximum aan minuten verdiend. Morgen weer!" : "Dit level had je al. Nieuwe levels en de arena geven minuten."}</p>`}<div class="row"><button class="b" data-a="kaart">Verder</button>${f.i === "arena" ? `<button class="b w" data-a="oefen">Nog een gevecht</button>` : ""}</div></div></div></div>`);
  beweeg(app.querySelector(".big"), [{ transform: "scale(.2) rotate(-20deg)" }, { transform: "scale(1.15)" }, { transform: "none" }], { duration: 600, easing: "ease-out" });
}

/* ---------- kluis en monsterboek ---------- */
const wanneer = t => new Date(t).toLocaleString("nl-NL", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
function kluis() {
  const d = vandaag(kid), open = kid.bon.filter(b => !b.op);
  show(`${kop("kaart", "Speeltijd")}<div class="pg"><h1>${kid.min} minuten gespaard</h1><p class="txtp">Vandaag verdiend: ${d.min} van maximaal ${kid.max} minuten.</p><div class="row" style="justify-content:flex-start;margin-top:18px"><button class="b" data-a="bon" ${kid.min < BON ? "disabled" : ""}>Maak een bon van ${BON} minuten</button>${kid.min < BON ? `<span class="txtp">Nog ${BON - kid.min} minuten sparen voor een bon.</span>` : ""}</div><h2>Jouw bonnen</h2>${open.length ? open.map(b => `<div class="tick"><div><b>${b.min} minuten</b><small>${esc(kid.name)}, ${wanneer(b.t)}</small></div><div class="row"><button class="b w s" data-a="stuur" data-v="${b.t}">Stuur naar ouder</button><button class="b w s" data-a="teken" data-v="${b.t}">Ouder tekent af</button></div></div>`).join("") : `<p class="txtp">Je hebt nu geen bonnen. Een bon laat je zien aan een ouder. Die tekent hem af en geeft je de tijd op de iPad.</p>`}</div>`);
}
function dex() {
  const n = MON.filter((_, i) => i > 2 && kid.caught[i]).length;
  show(`${kop("kaart", "Monsterboek")}<div class="pg"><h1>${n} van de 24 gevangen</h1><p class="txtp">Tik op een monster om het je maatje te maken. In de arena maak je ze goud.</p><div class="dex">${MON.map((m, i) => { const c = kid.caught[i]; return i < 3 && !c ? "" : `<button data-a="maat" data-v="${i}" class="${c > 1 ? "gold" : ""} ${c ? "" : "dark"} ${kid.mon === i ? "sel" : ""}" ${c ? "" : "disabled"}>${monster(i, c > 1)}${c ? m[0] : "???"}<small>${kid.mon === i ? "Jouw maatje" : i < 3 ? "Maatje" : WERELD[Math.floor((i - 3) / 6)]}</small></button>`; }).join("")}</div></div>`);
}

/* ---------- ouders ---------- */
const optie = (van, v, f) => van.map(x => `<option value="${x}" ${x === v ? "selected" : ""}>${f(x)}</option>`).join("");
const velden = k => `<div class="flds"><label class="fld">Naam<input id="f-name" maxlength="20" autocomplete="off" value="${esc(k.name)}"></label><label class="fld">Rekenen<select id="f-r">${optie([3, 4, 5, 6, 7, 8], k.r, x => "Groep " + x)}</select></label><label class="fld">Klokkijken<select id="f-k">${optie([3, 4, 5, 6, 7, 8], k.k, x => "Groep " + x)}</select></label><label class="fld">Minuten per level<select id="f-per">${optie([3, 5, 10, 15], k.per, x => x + " minuten")}</select></label><label class="fld">Maximaal per dag<select id="f-max">${optie([15, 30, 45, 60, 90, 120], k.max, x => x + " minuten")}</select></label></div>`;
function ouders() {
  ouder = true; kid = null; form = null;
  const bonnen = [].concat(...db.kids.map((k, i) => k.bon.filter(b => !b.op).map(b => ({ b, k, i }))));
  show(`${kop("start", "Voor ouders")}<div class="pg"><h1>Spelers</h1>${bonnen.map(({ b, k, i }) => `<div class="tick"><div><b>${esc(k.name)}: ${b.min} minuten</b><small>${wanneer(b.t)}</small></div><button class="b w s" data-a="af" data-v="${i}:${b.t}">Aftekenen</button></div>`).join("")}${db.kids.map((k, i) => { const w = week(k); return `<div class="box"><div class="row" style="justify-content:space-between"><div><h2 style="margin:0">${esc(k.name)}</h2><span class="txtp">Rekenen groep ${k.r}, klok groep ${k.k}. ${w.n ? `Afgelopen 7 dagen: ${w.n} opgaven, ${Math.round(w.ok / w.n * 100)}% meteen goed, ${w.min} minuten verdiend.` : "Nog niets geoefend deze week."}</span></div><button class="b s" data-a="kind" data-v="${i}">Bekijken en instellen</button></div></div>`; }).join("")}<button class="b" data-a="kind" data-v="-1">Kind toevoegen</button>
<h2>Zo koppel je het aan de iPad</h2><div class="box"><p class="txtp">Deze app kan andere apps niet zelf blokkeren; dat doet Schermtijd van Apple.</p><ol class="txtp"><li>Open op de iPad Instellingen, Schermtijd en stel daar een eigen toegangscode in die je kind niet kent.</li><li>Zet bij Applimieten een lage limiet op Games, Entertainment en video-apps, en zorg dat ze na de limiet geblokkeerd worden.</li><li>Gebruik hiervoor geen Apparaatvrije tijd: volgens gebruikers blokkeert die ook apps op het beginscherm zoals deze. Controleer zelf of Rekenmonsters open blijft als de limiet op is.</li><li>Heeft je kind een bon? Teken hem hier af en geef de extra tijd via Schermtijd.</li></ol></div>
<h2>Overig</h2><div class="row" style="justify-content:flex-start"><button class="b w s" data-a="geluid">Geluid: ${db.stil ? "uit" : "aan"}</button><button class="b w s" data-a="pinwissel">Pincode wijzigen</button><button class="b w s" data-a="kopie">Back-up kopiëren</button><button class="b w s" data-a="terug">Back-up terugzetten</button></div><div id="bk"></div></div>`);
}
function week(k) { const r = { n: 0, ok: 0, min: 0 }; for (let i = 0; i < 7; i++) { const x = new Date(); x.setDate(x.getDate() - i); const d = k.days[dag(x)]; if (d) for (const s in r) r[s] += d[s]; } return r; }
function kindScherm(i) {
  const nieuw = i < 0, k = nieuw ? { name: "", r: 5, k: 5, per: 5, max: 45 } : db.kids[i]; form = { i, weg: 0 };
  const cats = Object.entries(k.cats || {}).filter(c => c[1][0] >= 3).map(([n, [a, g]]) => [n, Math.round(g / a * 100), a]).sort((a, b) => a[1] - b[1]);
  const lastig = Object.entries(k.stats || {}).filter(([, s]) => s[2] < 0).map(([key]) => key).filter(x => /^\d+[x:+-]\d+$/.test(x)).slice(-12);
  show(`${kop("ouder", nieuw ? "Kind toevoegen" : esc(k.name))}<div class="pg"><h1>${nieuw ? "Nieuwe speler" : esc(k.name)}</h1><div class="box">${velden(k)}<p class="txtp" style="margin-bottom:14px">Gaat het moeizaam, begin dan een groep lager: succes in het begin motiveert. Elk niveau heeft een eigen kaart; gevangen monsters en minuten blijven bewaard als je wisselt.</p><button class="b" data-a="bewaar">Opslaan</button></div>${nieuw ? "" : `<h2>Hoe gaat het?</h2><div class="box">${cats.length ? cats.map(([n, p, a]) => `<div class="bar ${p < 70 ? "lo" : ""}"><span>${n}</span><div><i style="width:${p}%"></i></div><b>${p}%</b></div>`).join("") + `<p class="txtp" style="margin-top:10px">Percentage meteen goed. Rood is onder de 70%.</p>` : `<p class="txtp">Hier zie je per onderdeel wat goed gaat en wat lastig is, zodra er geoefend is.</p>`}${lastig.length ? `<p class="txtp" style="margin-top:10px">Laatst fout, komt vaker terug: ${lastig.map(x => esc(x.replace("x", " × ").replace(":", " : ").replace("+", " + ").replace("-", " − "))).join(", ")}.</p>` : ""}</div><h2>Minuten: ${k.min}</h2><div class="row" style="justify-content:flex-start"><button class="b w s" data-a="corr" data-v="-5">5 minder</button><button class="b w s" data-a="corr" data-v="5">5 meer</button><button class="b w s" data-a="wis" style="color:var(--no)">Speler verwijderen</button></div>`}</div>`);
}
const kopieer = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); return true; } catch { return false; } };

/* ---------- knoppen ---------- */
const doe = {
  start, kaart: kaartScherm, dex, kluis,
  speel: i => { kid = db.kids[i]; kaartScherm(); },
  starter: i => { kid.mon = +i; kid.caught[i] = 1; save(); confetti(); toon([[523, 0, .15], [784, .15, .3]]); kaartScherm(); },
  level: (i, b) => b.getAttribute("aria-disabled") ? toast("Vang eerst het vorige monster") : begin(i === "arena" ? i : +i),
  oefen: () => begin("arena"),
  stop: () => { const b = app.querySelector(".x"); if (b.dataset.z) return F = null, kaartScherm(); b.dataset.z = 1; b.textContent = "Echt stoppen?"; setTimeout(() => { if (document.contains(b)) { delete b.dataset.z; b.textContent = "Stop"; } }, 2500); },
  cijfer: v => { if (F.wacht) return; if (v === "w") F.inp = F.inp.slice(0, -1); else if (F.inp.length < 7 && !(v === "," && (!F.q.dec || F.inp.includes(",") || !F.inp))) F.inp += v; document.getElementById("inp").textContent = F.inp || "\u00a0"; },
  ok: () => { if (F.wacht) return; if (F.q.type === "set") return antwoord(F.t); if (F.inp) antwoord(parseFloat(F.inp.replace(",", "."))); },
  kies: (v, b) => antwoord(v, b), verder: () => vraag(),
  draai: v => { if (F.wacht) return; F.t = (F.t + +v) % 720; wijzers(app.querySelector(".clk"), F.t); },
  maat: i => { kid.mon = +i; save(); dex(); },
  bon: () => { if (kid.min < BON) return; kid.min -= BON; kid.bon.push({ t: Date.now(), min: BON, op: 0 }); save(); toon([[660, 0, .1], [880, .1, .25]]); kluis(); },
  stuur: async t => { const b = kid.bon.find(x => x.t == t), text = `${kid.name} heeft ${b.min} minuten speeltijd verdiend met Rekenmonsters (${wanneer(b.t)}).`; if (navigator.share) try { return await navigator.share({ text }); } catch (e) { if (e.name === "AbortError") return; } await kopieer(text, "Bericht gekopieerd, plak het in een berichtje") || toast("Laat de bon aan een ouder zien"); },
  teken: t => { const k = kid; metPin("Pincode van een ouder", () => { k.bon.find(b => b.t == t).op = Date.now(); save(); kid = k; kluis(); toast("Afgetekend. Veel speelplezier!"); }); },
  ouder: () => ouder ? ouders() : db.pin ? metPin("Pincode van een ouder", ouders) : nieuwePin(() => { ouder = true; db.kids.length ? ouders() : kindScherm(-1); }),
  af: v => { const [i, t] = v.split(":"); db.kids[i].bon.find(b => b.t == t).op = Date.now(); save(); ouders(); },
  kind: i => kindScherm(+i),
  bewaar: () => { const g = id => document.getElementById("f-" + id).value, name = g("name").trim(); if (!name) return toast("Vul een naam in"); const v = { name, r: +g("r"), k: +g("k"), per: +g("per"), max: +g("max") }; if (form.i < 0) db.kids.push({ id: Date.now().toString(36), mon: null, caught: {}, maps: {}, stats: {}, cats: {}, days: {}, bon: [], min: 0, ...v }); else Object.assign(db.kids[form.i], v); save(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); ouders(); toast("Opgeslagen"); },
  corr: v => { const k = db.kids[form.i]; k.min = Math.max(0, k.min + +v); save(); kindScherm(form.i); },
  wis: (_, b) => { if (!form.weg++) { b.textContent = "Alles van deze speler wissen?"; return; } db.kids.splice(form.i, 1); save(); ouders(); },
  geluid: () => { db.stil = !db.stil; save(); ouders(); },
  pinwissel: () => nieuwePin(ouders),
  kopie: async () => { const t = JSON.stringify(db); if (!await kopieer(t, "Back-up gekopieerd. Plak hem in een notitie.")) document.getElementById("bk").innerHTML = `<p class="txtp" style="margin-top:14px">Kopieer deze tekst:</p><textarea rows="5" readonly>${esc(t)}</textarea>`; },
  terug: () => { document.getElementById("bk").innerHTML = `<p class="txtp" style="margin:14px 0 6px">Plak je back-up. Dit vervangt alles wat er nu op dit toestel staat.</p><textarea id="bktxt" rows="5"></textarea><button class="b s" data-a="zetterug" style="margin-top:10px">Vervang alles</button>`; },
  zetterug: () => { try { const d = JSON.parse(document.getElementById("bktxt").value); if (!geldig(d) || !/^\d{4}$/.test(d.pin)) throw 0; db = d; save(); ouders(); toast("Back-up teruggezet"); } catch { toast("Dit is geen geldige back-up"); } }
};
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && !b.disabled) doe[b.dataset.a](b.dataset.v, b); });
document.addEventListener("keydown", e => {
  const pad = app.querySelector("[data-a=pin]"), v = e.key === "Backspace" ? "w" : e.key;
  if (pad && /^[\dw]$/.test(v)) return doe.pin(v);
  if (!F || F.wacht || F.q.type !== "num") return;
  if (/^[\dw,.]$/.test(v)) doe.cijfer(v === "." ? "," : v); else if (e.key === "Enter") { e.preventDefault(); doe.ok(); }
});
{ // oude Safari kent geen "gap" in flexbox: dan vaste marges (klasse oud)
  const t = document.createElement("div"); t.style.cssText = "display:flex;flex-direction:column;gap:1px;position:absolute"; t.innerHTML = "<i></i><i></i>";
  document.body.append(t); if (t.scrollHeight !== 1) document.documentElement.classList.add("oud"); t.remove();
}
window.gestart = 1;
start();
if ("serviceWorker" in navigator && location.protocol.startsWith("http") && /github\.io$|^localhost$/.test(location.hostname)) navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => { });
}
