"use strict";
// Alle opgaven. Een "bron" is {l: naam van het level, g: () => vraag}.
// Vraag: {key, cat, type: "num"|"pick"|"set", text, sum, ans, opts, clock, digi, why}
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[ri(0, a.length - 1)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nl = n => { // 12500 → 12.500, 0.5 → 0,5
  const [h, d] = String(Math.round(n * 1000) / 1000).split(".");
  return (h.length > 4 ? h.replace(/\B(?=(\d{3})+$)/g, ".") : h) + (d ? "," + d : "");
};
const num = (key, cat, sum, ans, why, more) => ({ key, cat, type: "num", sum, ans, why, ...more });

/* ---------- rekenen ---------- */
function whyPlus(a, b) {
  if (b > a && b < 1000) [a, b] = [b, a];
  const e = b % 10, t = b - e;
  if (b < 10 && a % 10 + b > 10) { const n = 10 - a % 10; return `Maak eerst een tiental: ${nl(a)} + ${n} = ${nl(a + n)}. Dan nog ${b - n} erbij: ${nl(a + b)}.`; }
  if (b > 10 && e && b < 100) return `Eerst de tientallen: ${nl(a)} + ${t} = ${nl(a + t)}. Dan ${nl(a + t)} + ${e} = ${nl(a + b)}.`;
  if (b >= 100 && b % 100) { const h = b - b % 100; return `Eerst ${nl(a)} + ${nl(h)} = ${nl(a + h)}. Dan nog ${b % 100} erbij: ${nl(a + b)}.`; }
  return `${nl(a)} + ${nl(b)} = ${nl(a + b)}.`;
}
function whyMin(a, b) {
  const e = b % 10, t = b - e;
  if (b < 10 && a % 10 && a % 10 < b) { const n = a % 10; return `Ga eerst terug naar het tiental: ${nl(a)} − ${n} = ${nl(a - n)}. Dan nog ${b - n} eraf: ${nl(a - b)}.`; }
  if (b > 10 && e && b < 100) return `Eerst de tientallen: ${nl(a)} − ${t} = ${nl(a - t)}. Dan ${nl(a - t)} − ${e} = ${nl(a - b)}.`;
  if (b >= 100 && b % 100) { const h = b - b % 100; return `Eerst ${nl(a)} − ${nl(h)} = ${nl(a - h)}. Dan nog ${b % 100} eraf: ${nl(a - b)}.`; }
  return `${nl(a)} − ${nl(b)} = ${nl(a - b)}. Controleer: ${nl(a - b)} + ${nl(b)} = ${nl(a)}.`;
}
function whyKeer(a, b) {
  const r = a * b, z = `${a} × ${b} = ${r}`;
  return { 1: `1 keer ${b} is gewoon ${b}.`, 2: `2 × ${b} is het dubbele van ${b}: ${r}.`, 3: `2 × ${b} = ${2 * b}. Nog één ${b} erbij: ${r}.`,
    4: `Dubbel en nog eens dubbel: 2 × ${b} = ${2 * b}, en 2 × ${2 * b} = ${r}.`, 5: `10 × ${b} = ${10 * b}. 5 × ${b} is daar de helft van: ${r}.`,
    6: `5 × ${b} = ${5 * b}. Nog één ${b} erbij: ${r}.`, 7: `5 × ${b} = ${5 * b} en 2 × ${b} = ${2 * b}. Samen ${r}.`,
    8: `10 × ${b} = ${10 * b}. Haal er 2 × ${b} = ${2 * b} af: ${r}.`, 9: `10 × ${b} = ${10 * b}. Haal er één ${b} af: ${r}.`, 10: `Bij keer 10 komt er een nul achter: ${r}.` }[a] || z + ".";
}
// over: true = over het tiental heen, false = juist niet, weglaten = maakt niet uit
const plus = (l, max, o = {}) => ({ l, g() {
  let a, b, s = o.step || 1, n = 0;
  do { b = ri(1, Math.floor((o.b || max - s) / s)) * s; a = ri(1, Math.max(1, Math.floor((max - b) / s))) * s; }
  while (++n < 500 && (a + b > max || a + b < (o.lo || 0) || (o.bmin && b < o.bmin) || (o.over != null && (a / s % 10 + b / s % 10 > 10) !== o.over)));
  return num(`${a}+${b}`, "Plus tot " + nl(max), `${nl(a)} + ${nl(b)} =`, a + b, whyPlus(a, b));
} });
const min = (l, max, o = {}) => ({ l, g() {
  let a, b, s = o.step || 1, n = 0;
  do { a = ri(2, Math.floor(max / s)) * s; b = ri(1, Math.floor(Math.min(o.b || max, a) / s)) * s; }
  while (++n < 500 && (b > a || a < (o.lo || 0) || (o.bmin && b < o.bmin) || (o.over != null && (a / s % 10 < b / s % 10) !== o.over)));
  return num(`${a}-${b}`, "Min tot " + nl(max), `${nl(a)} − ${nl(b)} =`, a - b, whyMin(a, b));
} });
const mix = (l, ...src) => ({ l, g: () => pick(src).g() });
const tafel = (l, ...ts) => ({ l, g() { const a = ri(1, 10), b = pick(ts); return num(`${a}x${b}`, `Tafel van ${b}`, `${a} × ${b} =`, a * b, whyKeer(a, b)); } });
const deel = (l, ...ts) => ({ l, g() { const a = ri(1, 10), b = pick(ts); return num(`${a * b}:${b}`, `Delen door ${b}`, `${a * b} : ${b} =`, a, `Denk aan de tafel van ${b}: ${a} × ${b} = ${a * b}. Dus ${a * b} : ${b} = ${a}.`); } });
const vriend = (l, t) => ({ l, g() { const a = ri(1, t - 1); return num(`v${t}-${a}`, `Samen ${t}`, null, t - a, `${a} en ${t - a} zijn vriendjes: samen ${t}.`, { pre: `${a} +`, post: `= ${t}` }); } });
const dubbel = l => ({ l, g() { const a = ri(1, 10), h = ri(0, 1); return h ? num(`h${a * 2}`, "Dubbel en half", null, a, `${a} + ${a} = ${2 * a}, dus de helft is ${a}.`, { text: `Wat is de helft van ${2 * a}?` }) : num(`d${a}`, "Dubbel en half", null, 2 * a, `${a} + ${a} = ${2 * a}.`, { text: `Wat is het dubbele van ${a}?` }); } });
const sprong = l => ({ l, g() { const s = pick([2, 5, 10]), a = ri(0, 6) * s; return num(`s${s}-${a}`, "Sprongen van 2, 5 en 10", `${a}, ${a + s}, ${a + 2 * s},`, a + 3 * s, `Er komt steeds ${s} bij: ${a + 2 * s} + ${s} = ${a + 3 * s}.`); } });
const keerTien = (l, z = [10]) => ({ l, g() { const a = ri(2, 9), b = ri(2, 9), t = pick(z), r = a * b; return num(`${a}x${b * t}`, "Keer tientallen", `${a} × ${nl(b * t)} =`, r * t, `${a} × ${b} = ${r}. Dan nog keer ${t}: ${nl(r * t)}.`); } });
const deelTien = l => ({ l, g() { const a = ri(2, 9), b = ri(2, 9); return num(`${a * b * 10}:${b}`, "Delen met tientallen", `${a * b * 10} : ${b} =`, a * 10, `${a * b} : ${b} = ${a}, dus ${a * b * 10} : ${b} = ${a * 10}.`); } });
const keerGroot = (l, lo, hi, m1 = 3, m2 = 9) => ({ l, g() {
  let a = ri(m1, m2), b; do b = ri(lo, hi); while (b % 10 === 0);
  const c = b >= 100 ? 100 : 10, t = b - b % c, e = b % c;
  return num(`${a}x${b}`, "Grote keersommen", `${a} × ${b} =`, a * b, `Splits: ${a} × ${t} = ${nl(a * t)} en ${a} × ${e} = ${nl(a * e)}. Samen ${nl(a * b)}.`);
} });
const deelGroot = (l, lo, hi) => ({ l, g() {
  const b = ri(3, 9), a = ri(lo, hi), t = a - a % (a > 100 ? 100 : 10), e = a - t;
  return num(`${a * b}:${b}`, "Grote deelsommen", `${nl(a * b)} : ${b} =`, a, e ? `Splits: ${nl(t * b)} : ${b} = ${t} en ${e * b} : ${b} = ${e}. Samen ${a}.` : `${t} × ${b} = ${nl(t * b)}, dus het antwoord is ${a}.`);
} });
const rest = l => ({ l, g() { const b = ri(3, 9), a = ri(2, 9), r = ri(1, b - 1), n = a * b + r; return num(`r${n}:${b}`, "Delen met rest", null, r, `${a} × ${b} = ${a * b}. ${n} − ${a * b} = ${r}, dus er blijven er ${r} over.`, { text: `Je verdeelt ${n} knikkers eerlijk over ${b} kinderen. Hoeveel blijven er over?` }); } });
const breuk = (l, eerste) => ({ l, g() { const n = pick(eerste ? [2, 3, 4, 5, 10] : [3, 4, 5, 6, 8]), t = eerste ? 1 : ri(2, n - 1), a = ri(2, 10); return num(`b${t}/${n}-${a * n}`, "Deel van een getal", `${t}/${n} van ${a * n} =`, t * a, `1/${n} van ${a * n} is ${a * n} : ${n} = ${a}.` + (t > 1 ? ` ${t}/${n} is dan ${t} × ${a} = ${t * a}.` : "")); } });
const komma = (l, op, d = 10) => ({ l, g() {
  let a = ri(d + 1, d * 9), b = ri(2, d * 5); if (a % d === 0) a++; if (b % d === 0) b++;
  if (op === "-" && b > a) [a, b] = [b, a]; if (a === b) a++;
  const r = (op === "+" ? a + b : a - b) / d, s = op === "+" ? "+" : "−", w = d === 10 ? "tienden" : "honderdsten";
  return num(`k${a}${op}${b}/${d}`, "Kommagetallen", `${nl(a / d)} ${s} ${nl(b / d)} =`, r, `Reken in ${w}: ${a} ${s} ${b} = ${op === "+" ? a + b : a - b}. Dat is ${nl(r)}.`, { dec: 1 });
} });
const kommaKeer = l => ({ l, g() { const a = ri(2, 9); let b = ri(11, 95); if (b % 10 === 0) b++; return num(`kk${a}x${b}`, "Kommagetallen", `${a} × ${nl(b / 10)} =`, a * b / 10, `Zonder komma: ${a} × ${b} = ${a * b}. Eén cijfer achter de komma: ${nl(a * b / 10)}.`, { dec: 1 }); } });
const nullen = l => ({ l, g() { const t = pick([10, 100, 1000]), h = pick([1, 10]), a = ri(12, 99) / h; if (ri(0, 1)) return num(`n${a}x${t}`, "Keer en delen door 10, 100, 1000", `${nl(a)} × ${nl(t)} =`, a * t, `Elk cijfer schuift ${String(t).length - 1} plaats(en) naar links: ${nl(a * t)}.`, { dec: 1 }); const u = pick([10, 100]), b = ri(12, 99) * 10; return num(`n${b}:${u}`, "Keer en delen door 10, 100, 1000", `${b} : ${u} =`, b / u, `Elk cijfer schuift ${String(u).length - 1} plaats(en) naar rechts: ${nl(b / u)}.`, { dec: 1 }); } });
const proc = (l, ps) => ({ l, g() { const p = pick(ps), a = ri(2, 20) * 20, r = a * p / 100; return num(`p${p}-${a}`, "Procenten", `${p}% van ${a} =`, r, p === 50 ? `50% is de helft: ${r}.` : p === 25 ? `25% is een kwart: ${a} : 4 = ${r}.` : p === 75 ? `Een kwart is ${a / 4}. Drie kwart is ${r}.` : `10% van ${a} is ${nl(a / 10)}. ${p === 10 ? "" : `${p}% is ${nl(p / 10)} keer zoveel: ${nl(r)}.`}`); } });
const korting = l => ({ l, g() { const p = pick([10, 20, 25, 30, 50]), a = ri(2, 10) * 20, k = a * p / 100; return num(`c${p}-${a}`, "Korting", null, a - k, `${p}% van ${a} is ${k} euro korting. ${a} − ${k} = ${a - k} euro.`, { text: `Schoenen kosten ${a} euro. Je krijgt ${p}% korting. Hoeveel euro betaal je?` }); } });
const volgorde = l => ({ l, g() { const a = ri(2, 20), b = ri(2, 9), c = ri(2, 9), m = b * c; return ri(0, 1) || m <= a ? num(`o${a}+${b}x${c}`, "Volgorde van bewerkingen", `${a} + ${b} × ${c} =`, a + m, `Keer gaat voor plus: ${b} × ${c} = ${m}. Dan ${a} + ${m} = ${a + m}.`) : num(`o${b}x${c}-${a}`, "Volgorde van bewerkingen", `${b} × ${c} − ${a} =`, m - a, `Eerst keer: ${b} × ${c} = ${m}. Dan ${m} − ${a} = ${m - a}.`); } });
const snelheid = l => ({ l, g() { const v = ri(3, 12) * 10, q = pick([[30, "een half uur", .5], [90, "anderhalf uur", 1.5], [120, "2 uur", 2], [180, "3 uur", 3]]); return num(`v${v}-${q[0]}`, "Snelheid", null, v * q[2], `In 1 uur ${v} km. In ${q[1]} dus ${nl(q[2])} × ${v} = ${v * q[2]} km.`, { text: `Een auto rijdt ${v} km per uur. Hoeveel km rijdt hij in ${q[1]}?` }); } });

/* ---------- klok: tijd = minuten; 0 = 12 uur ---------- */
const uurNaam = h => (h + 11) % 12 + 1;
function zeg(t) {
  const h = Math.floor(t / 60), m = t % 60, a = uurNaam(h), b = uurNaam(h + 1), w = n => n % 5 ? `${n} ${n === 1 ? "minuut" : "minuten"}` : n;
  return m === 0 ? `${a} uur` : m === 15 ? `kwart over ${a}` : m === 30 ? `half ${b}` : m === 45 ? `kwart voor ${b}` :
    m < 15 ? `${w(m)} over ${a}` : m < 30 ? `${w(30 - m)} voor half ${b}` : m < 45 ? `${w(m - 30)} over half ${b}` : `${w(60 - m)} voor ${b}`;
}
const p2 = n => String(n).padStart(2, "0");
const dig = t => `${uurNaam(Math.floor(t / 60))}:${p2(t % 60)}`;
const dig24 = t => `${p2(Math.floor(t / 60) % 24)}:${p2(t % 60)}`;
const deelDag = t => t < 720 ? "'s ochtends" : t < 1080 ? "'s middags" : "'s avonds";
function whyKlok(t) {
  const m = t % 60, a = uurNaam(Math.floor(t / 60)), b = uurNaam(Math.floor(t / 60) + 1), z = `Het is ${zeg(t)}.`;
  const st = m % 5 ? "" : ` De lange blauwe wijzer staat op de ${m / 5 || 12}`;
  if (m === 0) return `${z}${st}, dus het is een heel uur. De korte rode wijzer wijst precies naar de ${a}.`;
  if (m === 30) return `${z}${st}: dat is half. De korte rode wijzer is halverwege naar de ${b}. Daarom half ${b}.`;
  if (m === 15) return `${z}${st}: kwart over. De korte rode wijzer is net voorbij de ${a}.`;
  if (m === 45) return `${z}${st}: kwart voor. De korte rode wijzer is bijna bij de ${b}.`;
  if (m < 15) return `${z}${st || " De lange blauwe wijzer staat"}${st ? ", " : " "}${m} ${m === 1 ? "minuut" : "minuten"} na de 12. De korte rode is net voorbij de ${a}.`;
  if (m < 30) return `${z}${st || " De lange blauwe wijzer staat"}${st ? ". Dat is " : " "}${30 - m} ${m === 29 ? "minuut" : "minuten"} vóór de 6, en de 6 is half ${b}.`;
  if (m < 45) return `${z}${st || " De lange blauwe wijzer staat"}${st ? ". Dat is " : " "}${m - 30} ${m === 31 ? "minuut" : "minuten"} voorbij de 6, en de 6 is half ${b}.`;
  return `${z}${st || " De lange blauwe wijzer staat"}${st ? ". Dat is " : " "}${60 - m} ${m === 59 ? "minuut" : "minuten"} vóór de 12. De korte rode is bijna bij de ${b}.`;
}
const klokCat = m => m === 0 ? "Klok: hele uren" : m === 30 ? "Klok: half" : m % 15 === 0 ? "Klok: kwartieren" : m % 5 ? "Klok: per minuut" : m < 15 || m > 45 ? "Klok: 5 en 10 voor/over" : "Klok: voor/over half";
const HEEL = [0], HALF = [0, 30], KWART = [0, 15, 30, 45], KW = [15, 45], ROND = [5, 10, 50, 55], OMHALF = [20, 25, 35, 40], VIJF = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], MIN = Array.from({ length: 60 }, (_, i) => i).filter(m => m % 5);
const tijd = ms => ri(0, 11) * 60 + pick(ms);
// foute antwoorden die lijken op echte vergissingen: uur ernaast, voor/over omgewisseld, wijzers omgewisseld
function fout(t, f) {
  const m = t % 60, h = Math.floor(t / 60) % 12, mod = x => (x + 1440) % 720, goed = f(t), uit = [];
  const wissel = m % 5 ? t + 5 : (m / 5) % 12 * 60 + h * 5 % 60;
  const k1 = shuffle([mod(t + 60), mod(t - 60), mod(h * 60 + (60 - m) % 60), mod(t + 30), ...(m % 30 ? [mod(h * 60 + (m + 15) % 60), mod(wissel)] : [])]);
  for (const x of [...k1, mod(t + 120), mod(t + 180), mod(t + 240)]) { const s = f(x); if (s !== goed && !uit.includes(s)) uit.push(s); if (uit.length === 3) break; }
  return shuffle([goed, ...uit]);
}
const lees = (l, ms) => ({ l, g() { const t = tijd(ms); return { key: `lees${t}`, cat: klokCat(t % 60), type: "pick", text: "Hoe laat is het?", clock: t, ans: zeg(t), opts: fout(t, zeg), why: whyKlok(t) }; } });
const zet = (l, ms) => ({ l, g() { const t = tijd(ms); let s; do s = ri(0, 11) * 60 + pick([0, 5, 25, 40]); while (s === t); return { key: `zet${t}`, cat: klokCat(t % 60), type: "set", text: `Zet de klok op ${zeg(t)}`, start: s, step: t % 5 ? 1 : 5, ans: t, why: whyKlok(t) }; } });
const digitaal = (l, ms) => ({ l, g() {
  const t = tijd(ms), n = ri(0, 1), m = t % 60, h = uurNaam(Math.floor(t / 60)), why = m ? `${dig(t)} is ${m} ${m === 1 ? "minuut" : "minuten"} na ${h} uur. Dat is ${zeg(t)}.` : `${dig(t)} is precies ${h} uur.`;
  return n ? { key: `da${t}`, cat: "Klok: digitaal", type: "pick", text: "Welke digitale tijd hoort hierbij?", clock: t, ans: dig(t), opts: fout(t, dig), why } : { key: `dz${t}`, cat: "Klok: digitaal", type: "pick", text: "Hoe zeg je deze tijd?", digi: dig(t), ans: zeg(t), opts: fout(t, zeg), why };
} });
const uur24 = (l, ms) => ({ l, g() {
  const t = ri(13, 22) * 60 + pick(ms), z = `${zeg(t)} ${deelDag(t)}`, why = `Na 12 uur 's middags tel je door. ${dig24(t)} − 12 uur is ${dig(t)}: ${z}.`;
  if (ri(0, 1)) return { key: `ua${t}`, cat: "Klok: 24 uur", type: "pick", text: `Het is ${z}. Wat staat er op de digitale klok?`, ans: dig24(t), opts: shuffle([t, t - 720, t - 60, t + 60].map(dig24)), why };
  const z2 = x => `${zeg(x)} ${deelDag(x)}`;
  return { key: `ub${t}`, cat: "Klok: 24 uur", type: "pick", text: "Hoe laat is het?", digi: dig24(t), ans: z, opts: shuffle([...new Set([z, z2(t - 60), z2(t + 60), z2(t - 120)])]), why };
} });
const later = (l, ms, ds) => ({ l, g() { const t = tijd(ms), d = pick(ds), e = (t + d) % 720, dt = d === 60 ? "1 uur" : d === 30 ? "een half uur" : d === 15 ? "een kwartier" : `${d} minuten`; return { key: `la${t}+${d}`, cat: "Klok: later en eerder", type: "pick", text: `Het is ${zeg(t)}. Hoe laat is het over ${dt}?`, clock: t, ans: zeg(e), opts: fout(e, zeg), why: d === 60 ? `Een uur later: de lange wijzer gaat helemaal rond. Het wordt ${zeg(e)}.` : `De lange wijzer gaat ${d} minuten verder, dat zijn ${d / 5} cijfers. Van ${zeg(t)} naar ${zeg(e)}.` }; } });
const duur = (l, ds) => ({ l, g() { const t = ri(8, 19) * 60 + ri(0, 11) * 5, d = pick(ds), w = pick([["De film begint", "duurt de film"], ["De training begint", "duurt de training"], ["De trein vertrekt", "duurt de reis"]]), e = t + d, vol = 60 - t % 60; return num(`du${t}-${d}`, "Klok: hoe lang duurt het", null, d, d > vol && t % 60 ? `Van ${dig24(t)} tot ${dig24(t + vol)} is ${vol} minuten. Dan nog ${d - vol} minuten tot ${dig24(e)}. Samen ${d}.` : `Van ${dig24(t)} tot ${dig24(e)} is ${d} minuten.`, { text: `${w[0]} om ${dig24(t)} en is er om ${dig24(e)} klaar. Hoeveel minuten ${w[1]}?`.replace("en is er om", w[0].includes("trein") ? "en komt om" : "en is om").replace("klaar.", w[0].includes("trein") ? "aan." : "klaar.") }); } });
const omreken = l => ({ l, g() { const h = ri(1, 4), m = pick([5, 10, 15, 20, 30, 40, 45]); return num(`om${h}-${m}`, "Klok: uren en minuten", null, h * 60 + m, `${h} × 60 = ${h * 60}. Plus ${m} is ${h * 60 + m} minuten.`, { text: `Hoeveel minuten is ${h} uur en ${m} minuten?` }); } });

/* ---------- leerlijn: per groep 12 rekenlevels en 8 kloklevels ---------- */
const R = {
  3: [plus("Plus tot 10", 10), min("Min tot 10", 10), vriend("Samen 10", 10), dubbel("Dubbel en half"), plus("Plus tot 20", 20, { b: 9, over: false, lo: 11 }), min("Min tot 20", 20, { b: 9, over: false, lo: 11 }), plus("Over de 10", 20, { b: 9, over: true }), min("Terug over de 10", 19, { b: 9, over: true, lo: 11 }), sprong("Sprongen"), plus("Tientallen plus", 100, { step: 10 }), min("Tientallen min", 100, { step: 10 }), mix("Alles tot 20", plus("", 20, { b: 10 }), min("", 20, { b: 10 }))],
  4: [mix("Plus en min tot 20", plus("", 20, { b: 10 }), min("", 20, { b: 10 })), tafel("Tafels van 2 en 10", 2, 10), plus("Plus tot 100", 100, { b: 9, lo: 21 }), tafel("Tafel van 5", 5), min("Min tot 100", 100, { b: 9, lo: 21 }), tafel("Tafel van 3", 3), mix("Tientallen", plus("", 100, { step: 10 }), min("", 100, { step: 10 })), tafel("Tafel van 4", 4), plus("Grote plussommen", 100, { bmin: 11 }), min("Grote minsommen", 100, { bmin: 11 }), tafel("Tafels door elkaar", 2, 3, 4, 5, 10), deel("Delen door 2, 5, 10", 2, 5, 10)],
  5: [tafel("Tafels 2, 5, 10", 2, 5, 10), mix("Plus en min tot 100", plus("", 100, { bmin: 5, lo: 21 }), min("", 100, { bmin: 5, lo: 21 })), tafel("Tafels 3 en 4", 3, 4), tafel("Tafel van 6", 6), deel("Delen door 2 t/m 5", 2, 3, 4, 5), tafel("Tafel van 7", 7), tafel("Tafel van 8", 8), mix("Tot 1000", plus("", 1000, { step: 10, lo: 200 }), min("", 1000, { step: 10, lo: 200 })), tafel("Tafel van 9", 9), deel("Delen door 6 t/m 9", 6, 7, 8, 9), keerTien("Keer tientallen"), tafel("Alle tafels", 2, 3, 4, 5, 6, 7, 8, 9)],
  6: [tafel("Alle tafels", 3, 4, 6, 7, 8, 9), deel("Deeltafels", 3, 4, 6, 7, 8, 9), mix("Tot 1000", plus("", 1000, { bmin: 21, lo: 200 }), min("", 1000, { bmin: 21, lo: 200 })), keerTien("Keer tientallen", [10, 100]), deelTien("Delen, tientallen"), keerGroot("Grote keersom", 12, 49), rest("Delen met rest"), breuk("Deel van", true), mix("Tot 10.000", plus("", 10000, { step: 50, lo: 1000 }), min("", 10000, { step: 50, lo: 1000 })), deelGroot("Grote deelsom", 11, 25), keerGroot("Nog grotere keersom", 101, 399), mix("Alles door elkaar", keerGroot("", 12, 49), deelGroot("", 11, 25), breuk("", true))],
  7: [keerGroot("Grote keersom", 21, 99), deelGroot("Grote deelsom", 12, 40), breuk("Deel van", false), komma("Kommagetal plus", "+"), nullen("Keer 10, 100, 1000"), proc("Procenten", [10, 25, 50]), komma("Kommagetal min", "-"), deelGroot("Delen in het groot", 101, 199), proc("Meer procenten", [5, 10, 20, 25, 50, 75]), kommaKeer("Keer kommagetal"), keerGroot("Dubbel grote keersom", 12, 29, 11, 19), mix("Alles door elkaar", breuk("", false), proc("", [10, 20, 25, 50]), komma("", "+"))],
  8: [mix("Kommagetallen", komma("", "+", 100), komma("", "-", 100)), breuk("Deel van", false), proc("Procenten", [5, 15, 20, 30, 40, 60, 75, 80]), volgorde("Welke som eerst?"), kommaKeer("Keer kommagetal"), korting("Korting"), keerGroot("Grote keersom", 12, 49, 11, 25), snelheid("Snelheid"), nullen("Schuiven met nullen"), deelGroot("Grote deelsom", 101, 299), mix("Procenten en korting", proc("", [15, 35, 45, 60]), korting("")), mix("Alles door elkaar", volgorde(""), kommaKeer(""), breuk("", false), korting(""))]
};
const K = {
  3: [lees("Hele uren", HEEL), zet("Zet de hele uren", HEEL), lees("Hele en halve uren", HALF), zet("Zet hele en halve", HALF), lees("Halve uren", [30]), later("Eén uur later", HEEL, [60]), digitaal("Digitaal, hele uren", HEEL), mix("Klok door elkaar", lees("", HALF), zet("", HALF))],
  4: [lees("Hele en halve uren", HALF), zet("Zet hele en halve", HALF), lees("Kwart over en voor", KW), zet("Zet de kwartieren", KW), digitaal("Digitaal, heel en half", HALF), later("Half uur later", HALF, [30, 60]), digitaal("Digitale kwartieren", KWART), mix("Klok door elkaar", lees("", KWART), zet("", KWART), digitaal("", KWART))],
  5: [lees("Heel, half, kwart", KWART), zet("Zet de kwartieren", KWART), lees("5 en 10 voor of over", ROND), zet("Zet 5 en 10", ROND), lees("Voor en over half", OMHALF), zet("Zet voor en over half", OMHALF), digitaal("Digitale klok", VIJF), mix("Hoe laat is het straks?", later("", KWART, [15, 30, 60]), later("", [0, 10, 20], [5, 10, 20]), lees("", VIJF))],
  6: [mix("Vijf minuten", lees("", VIJF), zet("", VIJF)), digitaal("Digitale klok", VIJF), uur24("24 uur", KWART), later("Straks", VIJF, [10, 15, 20, 30]), lees("Precies op de minuut", MIN), zet("Zet op de minuut", MIN), uur24("24 uur, lastig", VIJF), duur("Hoe lang duurt het?", [15, 20, 25, 30, 45, 60])],
  7: [mix("Klok opfrissen", lees("", VIJF), zet("", VIJF), digitaal("", VIJF)), uur24("24 uur", VIJF), lees("Precies op de minuut", MIN), duur("Hoe lang duurt het?", [25, 35, 40, 50, 55]), omreken("Uren en minuten"), later("Straks", VIJF, [20, 25, 35, 40]), zet("Zet op de minuut", MIN), duur("Lange tijden", [65, 75, 80, 95, 105])],
  8: [mix("Klok opfrissen", lees("", MIN), zet("", MIN)), uur24("24 uur", VIJF), duur("Hoe lang duurt het?", [35, 55, 65, 85]), omreken("Uren en minuten"), later("Straks", VIJF, [25, 35, 45, 55]), uur24("24 uur, lastig", OMHALF), duur("Lange tijden", [95, 105, 125, 140, 155]), mix("Klok door elkaar", duur("", [75, 95, 115]), omreken(""), uur24("", VIJF))]
};
// 4 werelden van 6 levels: rekenen, klok, rekenen, klok, rekenen, baas
function levels(r, k) {
  const uit = [];
  for (let w = 0; w < 4; w++) {
    const a = R[r].slice(w * 3, w * 3 + 3), b = K[k].slice(w * 2, w * 2 + 2), vijf = [a[0], b[0], a[1], b[1], a[2]];
    uit.push(...vijf.map(s => ({ l: s.l, src: [s], n: 10 })), { l: "Baas", boss: 1, src: vijf, n: 12 });
  }
  return uit;
}
// Kies n vragen; wat eerder fout ging komt vaker terug.
function kies(src, n, stats) {
  const pool = new Map();
  src.forEach(s => { for (let i = 0; i < 60; i++) { const q = s.g(); if (!pool.has(q.key)) pool.set(q.key, { q, s }); } });
  const uit = [], telt = new Map(), max = Math.ceil(n / src.length);
  const kand = shuffle([...pool.values()]).map(x => { const st = stats[x.q.key]; return { ...x, w: Math.random() * (st ? st[2] <= 0 ? 5 : st[2] < 3 ? 1.6 : .8 : 1.3) }; }).sort((a, b) => b.w - a.w);
  for (const c of kand) if (uit.length < n && (telt.get(c.s) || 0) < max) { uit.push(c.q); telt.set(c.s, (telt.get(c.s) || 0) + 1); }
  while (uit.length < n) uit.push(pick(src).g()); // kleine sets (12 hele uren) herhalen
  return shuffle(uit);
}
if (typeof module !== "undefined") module.exports = { R, K, levels, kies, zeg, dig24 };
