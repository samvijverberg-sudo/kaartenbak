# Datumprikker: automatisch opslaan aanzetten

Met dit servertje slaat de datumprikker (MTB-trip in de Routebak) alles meteen op. Iedereen ziet direct wie wanneer kan, zonder links heen en weer te sturen.

Gratis bij Cloudflare. Je gebruikt hetzelfde account als voor de Strava-koppeling.

## 1. Opslag maken (1 minuut)
1. Ga op **dash.cloudflare.com** naar **Storage & Databases** → **KV** (of **Workers & Pages** → **KV**).
2. Tik op **Create namespace**, noem hem **`mtb-prikker`** en tik op **Add**.

## 2. Worker maken (3 minuten)
1. Ga naar **Workers & Pages** → **Create** → **Create Worker**.
2. Noem hem **`mtb-prikker`** en tik op **Deploy**.
3. Tik op **Edit code**, haal alle code weg, plak de inhoud van **`worker.js`** uit deze map erin en tik op **Deploy**.

## 3. Opslag koppelen (1 minuut)
1. Ga naar de Worker → **Settings** → **Bindings** → **Add** → **KV namespace**.
2. Variable name: **`PRIKKER`**. Kies bij KV namespace **`mtb-prikker`**. Tik op **Deploy**.

## 4. Adres doorgeven
Bovenaan de Worker staat een adres als **`https://mtb-prikker.<jouw-naam>.workers.dev`**. Open het: je moet `{"ok":true,"app":"mtb-prikker"}` zien.
Dat adres komt in `routes/mtb/index.html` bij `CONFIG.api`. Het adres is niet geheim.

**Staat aan:** https://mtb-prikker.samvijverberg.workers.dev (KV-opslag `mtb-prikker`).

Gratis limiet: 1.000 keer opslaan en 100.000 keer ophalen per dag. Ruim genoeg voor een groep.
