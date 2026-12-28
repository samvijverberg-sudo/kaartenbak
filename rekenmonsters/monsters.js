"use strict";
// Monsters en landschappen, alles als SVG getekend.
let uid = 0;
const LIJF = {
  rond: "M100 48c38 0 62 28 62 66s-24 60-62 60-62-22-62-60 24-66 62-66z",
  peer: "M100 34c24 0 34 20 40 44 5 20 26 34 26 58 0 26-28 38-66 38s-66-12-66-38c0-24 21-38 26-58 6-24 16-44 40-44z",
  blok: "M62 46h76c16 0 24 9 24 24v78c0 17-9 26-26 26H64c-17 0-26-9-26-26V70c0-15 8-24 24-24z",
  spook: "M100 34c38 0 58 28 58 66v66c0 12-12 12-19 2-7 11-17 11-22 0-6 11-28 11-34 0-5 11-15 11-22 0-7 10-19 10-19-2v-66c0-38 20-66 58-66z",
  breed: "M100 74c52 0 82 20 82 54 0 32-34 46-82 46s-82-14-82-46c0-34 30-54 82-54z",
  ster: "M100 30c9 0 15 32 26 38s44-4 48 6-18 27-20 38 20 34 13 43-37-4-48 0-10 21-19 21-9-17-19-21-41 9-48 0 15-32 13-43-24-28-20-38 37 0 48-6 17-38 26-38z"
};
const OOGY = { rond: 98, peer: 88, blok: 88, spook: 84, breed: 114, ster: 102 };
const TOPY = { rond: 52, peer: 38, blok: 50, spook: 38, breed: 78, ster: 46 };
// [naam, lijf, kleur, donker, buik, ogen, bovenop, mond, extra]
const MON = [
  ["Vonkie", "peer", "#ff8f3a", "#dd5f1b", "#ffe1a8", 2, "vlam", "lach", "staart"], ["Plonsje", "rond", "#3fb4ee", "#2183c4", "#d5f3ff", 2, "vin", "lach", "vlek"], ["Blaadje", "rond", "#7ccb4a", "#4c9a2c", "#ecf9c8", 2, "blad", "lach", "armen"],
  ["Mosmop", "breed", "#6fae45", "#457a2b", "#d8edb0", 2, "blad", "tand", "vlek"], ["Tikkie", "rond", "#f2b134", "#c17f12", "#fff0c2", 1, "spriet", "o", "armen"], ["Eikelbijt", "blok", "#a9693a", "#7a4522", "#edcfa4", 2, "oren", "tanden", "armen"], ["Paddo", "spook", "#e25555", "#ae3340", "#ffe9dc", 2, "hoed", "lach", ""], ["Fladder", "rond", "#9a6be0", "#6d42b1", "#e8dafa", 2, "oren", "tand", "vleugel"], ["Boskoning", "peer", "#3f8f5a", "#266340", "#cdebc0", 3, "gewei", "tanden", "armen"],
  ["Blubje", "spook", "#ff8fb1", "#d85f88", "#ffe3ec", 2, "spriet", "o", "vlek"], ["Krabbel", "breed", "#f0603c", "#b93c22", "#ffd3b8", 2, "steel", "tand", "schaar"], ["Bolvis", "ster", "#ffd23f", "#d99c14", "#fff6cf", 2, "", "o", "vlek"], ["Glibber", "peer", "#2fb8a6", "#1a8377", "#cdf5ec", 1, "vin", "lach", "staart"], ["Haaitand", "blok", "#6f8fb5", "#48658a", "#e8f0f8", 2, "vin", "tanden", "armen"], ["Diepzeedraak", "peer", "#3a62c9", "#23418f", "#bcd5ff", 3, "stekel", "tanden", "vleugel"],
  ["Sintel", "ster", "#ff6a2a", "#c93c12", "#ffd97a", 2, "vlam", "tand", ""], ["Klonter", "blok", "#7b6a72", "#54464e", "#ffa552", 1, "stekel", "tanden", "armen"], ["Lavaslak", "breed", "#d9413d", "#9c2430", "#ffc271", 2, "steel", "lach", "vlek"], ["Hoornoot", "rond", "#c9803c", "#955423", "#ffe0b0", 2, "hoorn", "tand", "armen"], ["Vlamvleer", "spook", "#8e3b8c", "#642360", "#ffb870", 2, "oren", "tanden", "vleugel"], ["Vulkanus", "blok", "#c4322f", "#861b26", "#ffb13d", 3, "vlam", "tanden", "armen"],
  ["Zweefje", "rond", "#7fe0d2", "#48ac9f", "#eafffa", 3, "spriet", "lach", "vlek"], ["Komeetje", "ster", "#ffe066", "#dfa92b", "#fffbe0", 1, "", "lach", "staart"], ["Maanmuis", "peer", "#b9bfd6", "#868db0", "#f3f5ff", 2, "oren", "tand", "staart"], ["Gloeioog", "spook", "#b5e04a", "#7fa526", "#f5ffd0", 1, "steel", "o", "armen"], ["Robbert", "blok", "#8fa6c8", "#5f7599", "#ffd34d", 2, "spriet", "tanden", "schaar"], ["Sterrenvorst", "peer", "#8a4fe0", "#5a2ba6", "#ffd9f4", 3, "kroon", "tanden", "vleugel"]
];
const LV = i => i + 3; // level i → monster (de eerste 3 zijn starters)
function monster(i, goud) {
  let [naam, lijf, c, d, buik, ogen, top, mond, x] = MON[i]; const id = "m" + ++uid, y = OOGY[lijf], t = TOPY[lijf], ink = "#2b1b4d";
  if (goud) { c = "#ffcf33"; d = "#d08f00"; buik = "#fff5c4"; }
  const sp = f => f(1) + f(-1), s = k => `transform="translate(100 0) scale(${k} 1)"`;
  const TOP = {
    vlam: `<path d="M100 ${t + 14}c-26 0-32-20-20-36 4 8 8 8 10 4 0-14 8-22 16-28-2 14 8 16 12 26 3-3 4-6 4-10 14 18 6 44-22 44z" fill="#ff5a2c"/><path d="M100 ${t + 14}c-12 0-15-12-7-20 5 4 5-4 8-10 6 8 14 12 11 20-2 7-6 10-12 10z" fill="#ffd23f"/>`,
    vin: `<path d="M76 ${t + 12}c0-26 14-40 40-42-8 14-4 28 10 42z" fill="${d}"/>`,
    blad: `<path d="M100 ${t + 8}v-18" stroke="#3b7a2a" stroke-width="6"/><path d="M100 ${t - 8}c4-24 24-28 42-24-4 20-18 30-42 24z" fill="#5fc04a"/><path d="M100 ${t - 8}c-4-16-18-20-34-16 4 16 16 22 34 16z" fill="#3f9a3a"/>`,
    spriet: sp(k => `<g ${s(k)}><path d="M14 ${t + 6}q4-24 20-32" fill="none" stroke="${d}" stroke-width="6" stroke-linecap="round"/><circle cx="35" cy="${t - 27}" r="8" fill="#ffd23f"/></g>`),
    oren: sp(k => `<g ${s(k)}><path d="M14 ${t + 12}q8-44 38-46 6 34-8 62z" fill="${d}"/><path d="M24 ${t + 8}q6-26 21-30 3 22-6 40z" fill="${buik}"/></g>`),
    hoed: `<path d="M34 ${t + 26}c0-44 30-60 66-60s66 16 66 60c-30 10-102 10-132 0z" fill="${d}"/><circle cx="72" cy="${t - 2}" r="10" fill="#fff"/><circle cx="118" cy="${t - 12}" r="8" fill="#fff"/><circle cx="138" cy="${t + 12}" r="7" fill="#fff"/>`,
    gewei: sp(k => `<path ${s(k)} d="M18 ${t + 8}q6-24 20-30l-4-14m4 14l22-8" fill="none" stroke="#8a5a2e" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`),
    steel: sp(k => `<g ${s(k)}><path d="M24 ${t + 10}V${t - 14}" stroke="${d}" stroke-width="8"/><circle cx="24" cy="${t - 20}" r="13" fill="#fff"/><circle cx="26" cy="${t - 19}" r="6" fill="${ink}"/></g>`),
    stekel: [-34, 0, 34].map(o => `<path d="M${88 + o} ${t + 14 + Math.abs(o) / 4}l${12 + o / 5}-${36 - Math.abs(o) / 5} 14 ${36 - Math.abs(o) / 5}z" fill="${d}"/>`).join(""),
    hoorn: sp(k => `<path ${s(k)} d="M20 ${t + 10}c4-10 26-10 28-36 14 18 10 42-10 50z" fill="#fff1d6"/>`),
    kroon: `<path d="M68 ${t + 10}l-6-38 20 16 18-26 18 26 20-16-6 38z" fill="#ffd23f"/><circle cx="100" cy="${t}" r="6" fill="#e0115f"/>`, "": ""
  }[top];
  const o1 = (cx, r) => `<circle cx="${cx}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${cx - 2}" cy="${y + 2}" r="${r * .56}" fill="${ink}"/><circle cx="${cx - r * .32}" cy="${y - r * .22}" r="${r * .2}" fill="#fff"/>`;
  const EYE = top === "steel" && ogen === 2 ? "" : ogen === 1 ? o1(100, 23) : ogen === 2 ? o1(78, 15) + o1(122, 15) : o1(68, 12) + o1(132, 12) + o1(100, 17), my = y + (ogen === 1 ? 32 : 27);
  const M = {
    lach: `<path d="M80 ${my}q20 24 40 0z" fill="${ink}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M91 ${my + 9}q9-5 18 0-9 7-18 0z" fill="#ff7d8a"/>`,
    tand: `<path d="M78 ${my}q22 16 44 0" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/><path d="M106 ${my + 5}l9-3-2 13z" fill="#fff"/>`,
    tanden: `<path d="M70 ${my - 2}h60q-4 26-30 26t-30-26z" fill="${ink}"/><path d="M74 ${my - 2}l7 10 7-10zm19 0l7 10 7-10zm19 0l7 10 7-10z" fill="#fff"/>`,
    o: `<ellipse cx="100" cy="${my + 6}" rx="9" ry="11" fill="${ink}"/>`
  }[mond];
  const ACHTER = x === "vleugel" ? sp(k => `<path ${s(k)} d="M44 118c14-46 34-58 54-58-8 14-6 22-2 30-10 0-14 6-12 16-12-2-18 4-16 14z" fill="${d}"/>`)
    : x === "staart" ? `<path d="M150 158c30 4 40-20 30-40 14 4 20 44-6 56-12 5-24 2-30-4z" fill="${d}"/>`
    : x === "armen" ? sp(k => `<path ${s(k)} d="M52 112c22-4 32 8 30 28" fill="none" stroke="${d}" stroke-width="16" stroke-linecap="round"/>`)
    : x === "schaar" ? sp(k => `<g ${s(k)}><path d="M56 124q26 0 26-24" fill="none" stroke="${d}" stroke-width="10"/><path d="M82 104c-20-8-16-36 2-38l-2 18 12-14c12 12 6 34-12 34z" fill="${c}"/></g>`) : "";
  return `<svg viewBox="0 0 200 200" role="img" aria-label="${naam}"><ellipse cx="100" cy="184" rx="62" ry="9" fill="#2b1b4d" opacity=".25"/>${ACHTER}<ellipse cx="74" cy="176" rx="19" ry="10" fill="${d}"/><ellipse cx="126" cy="176" rx="19" ry="10" fill="${d}"/>${top === "hoed" ? "" : TOP}<clipPath id="${id}"><path d="${LIJF[lijf]}"/></clipPath><path d="${LIJF[lijf]}" fill="${d}"/><g clip-path="url(#${id})"><path d="${LIJF[lijf]}" fill="${c}" transform="translate(-10 -9)"/><ellipse cx="96" cy="166" rx="38" ry="30" fill="${buik}"/>${x === "vlek" ? `<g fill="${d}" opacity=".6"><circle cx="50" cy="126" r="9"/><circle cx="62" cy="146" r="6"/><circle cx="146" cy="122" r="8"/></g>` : ""}<ellipse cx="66" cy="${t + 24}" rx="16" ry="7" fill="#fff" opacity=".4" transform="rotate(-32 66 ${t + 24})"/></g>${top === "hoed" ? TOP : ""}${EYE}${M}</svg>`;
}
const WERELD = ["Tikbos", "Borrelzee", "Vonkenberg", "Sterrenruim"];
function decor(w) {
  const id = "d" + ++uid, g = (a, b) => `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="600" fill="url(#${id})"/>`;
  const boom = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0l4-70h10l4 70z" fill="#7a4a2a"/><circle cy="-100" r="52" fill="${b}"/><circle cx="-10" cy="-108" r="44" fill="${a}"/></g>`;
  const S = [
    () => g("#8edcf2", "#fdf3c4") + `<circle cx="640" cy="110" r="52" fill="#fff3b0"/><path d="M0 300q120-90 260-30t300-30 240 30v330H0z" fill="#b5dfa0"/><path d="M0 380q160-80 330-20t470-50v290H0z" fill="#86c765"/>` + boom(70, 420, 1.3, "#5aa848", "#3f8a3a") + boom(190, 380, .8, "#79bf55", "#5aa848") + boom(720, 400, 1.4, "#5aa848", "#3f8a3a") + boom(600, 370, .7, "#79bf55", "#5aa848") + `<path d="M0 450q220-60 420-10t380-20v180H0z" fill="#5fae4b"/><path d="M0 540q250-40 420 0t380-10v70H0z" fill="#478f3c"/>`,
    () => g("#35c4d8", "#0b5c9a") + `<g fill="#fff" opacity=".16"><path d="M120 0h90L90 600H-60zM360 0h60L380 600H220zM600 0h110l40 600H560z"/></g><path d="M0 420q140-90 290-30t270-40 240 40v210H0z" fill="#1a78ad"/><g fill="none" stroke-width="20" stroke-linecap="round"><path d="M70 560V400m0 70l-44-40m44 10l42-46" stroke="#ff7f8e"/><path d="M735 560V380m0 90l-46-46m46 6l40-50" stroke="#ffb04a"/></g><path d="M0 500q200-50 400-10t400-20v130H0z" fill="#f3d58c"/><path d="M0 556q230-30 430 0t370-10v54H0z" fill="#dcb562"/><g fill="none" stroke="#fff" stroke-width="4" opacity=".6"><circle cx="230" cy="150" r="14"/><circle cx="262" cy="110" r="8"/><circle cx="590" cy="220" r="18"/><circle cx="560" cy="170" r="9"/></g>`,
    () => g("#ffb25c", "#ff6d4a") + `<path d="M180 470L340 150q60 26 120 0l170 320z" fill="#8c3044"/><path d="M460 150l170 320H470z" fill="#6d2238"/><path d="M340 150q60 26 120 0l22 44q-20 40-34 4-20 90-44 10-20 34-40-4-24 30-46-10z" fill="#ffd23f"/><circle cx="380" cy="86" r="40" fill="#b8566a"/><circle cx="430" cy="60" r="52" fill="#c96a78"/><path d="M0 420l110-70 120 80 130-50 150 60 130-80 160 60v180H0z" fill="#7a2a3f"/><path d="M0 500q200-60 400-10t400-20v130H0z" fill="#5a1d33"/><path d="M0 548q120 30 260 6t260 10 280-14v18q-140 26-280 14t-260-8-260 0z" fill="#ff9a2e"/>`,
    () => g("#1f1750", "#7a3fa8") + `<g fill="#fff">${[[60, 80], [140, 200], [260, 60], [330, 170], [440, 90], [520, 220], [600, 50], [740, 190], [690, 300], [90, 330], [230, 290], [400, 290]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2 + i % 3}"/>`).join("")}</g><circle cx="630" cy="150" r="72" fill="#ffb25c"/><path d="M630 78a72 72 0 010 144 100 100 0 000-144z" fill="#dd7b3c"/><ellipse cx="630" cy="152" rx="122" ry="20" fill="none" stroke="#ffe3a8" stroke-width="10" transform="rotate(-14 630 152)"/><path d="M0 450q200-80 420-20t380-30v200H0z" fill="#a78fd6"/><path d="M0 530q230-50 420-6t380-14v90H0z" fill="#8469ba"/><g fill="#8d73c2"><ellipse cx="160" cy="470" rx="54" ry="13"/><ellipse cx="610" cy="468" rx="70" ry="15"/></g>`
  ];
  return `<svg class="bg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${S[w]()}</svg>`;
}
const ster = aan => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3.2 6.7 7.3 1-5.3 5.1 1.3 7.3L12 18l-6.5 3.6 1.3-7.3L1.5 9.2l7.3-1z" fill="${aan ? "#ffc928" : "#d3cae3"}" stroke="#2b1b4d" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const sterren = n => `<span class="stars" role="img" aria-label="${n} van 3 sterren">${[1, 2, 3].map(i => ster(i <= n)).join("")}</span>`;
function klok(t) {
  let s = ""; for (let i = 0; i < 60; i++) s += `<path d="M100 ${i % 5 ? 11 : 9}v${i % 5 ? 4 : 8}" stroke="#2b1b4d" stroke-width="${i % 5 ? 1.2 : 3}" transform="rotate(${i * 6} 100 100)"/>`;
  for (let i = 1; i < 13; i++) s += `<text x="${100 + 70 * Math.sin(i * Math.PI / 6)}" y="${107 - 70 * Math.cos(i * Math.PI / 6)}" text-anchor="middle" font-size="19" font-weight="800" fill="#2b1b4d">${i}</text>`;
  return `<svg class="clk" viewBox="0 0 200 200" role="img" aria-label="Klok met wijzers"><circle cx="100" cy="100" r="98" fill="#2b1b4d"/><circle cx="100" cy="100" r="92" fill="#fff"/>${s}<g class="hu" transform="rotate(${t / 2} 100 100)"><path d="M100 108V66" stroke="#e0383e" stroke-width="10" stroke-linecap="round"/></g><g class="hm" transform="rotate(${t % 60 * 6} 100 100)"><path d="M100 112V45" stroke="#1f6fe0" stroke-width="6" stroke-linecap="round"/></g><circle cx="100" cy="100" r="7" fill="#2b1b4d"/></svg>`;
}
