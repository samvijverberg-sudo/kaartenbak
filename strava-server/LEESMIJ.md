# Strava met één knop: zo zet je het servertje aan

De Routebak gebruikt een kleine Cloudflare Worker die het Strava Client Secret bewaart. Zo hoeft niemand codes in te vullen: iedereen tikt alleen op **Verbinden met Strava**. De Worker bewaart niets, hij geeft alleen de sleutels van Strava door aan de telefoon.

Gratis bij Cloudflare (100.000 verzoeken per dag).

## 1. Cloudflare-account (2 minuten)
1. Ga naar **dash.cloudflare.com/sign-up** en maak een gratis account.
2. Bevestig je e-mailadres.

## 2. Worker maken (3 minuten)
1. Kies links **Workers & Pages** → **Create** → **Create Worker** (bij "Start with Hello World").
2. Geef hem de naam **`routebak-strava`** en tik op **Deploy**.
3. Tik op **Edit code**. Haal alle code weg en plak de inhoud van **`worker.js`** (uit deze map) erin.
4. Tik rechtsboven op **Deploy**.

## 3. Geheim instellen (2 minuten)
1. Ga terug naar de Worker → **Settings** → **Variables and Secrets** → **Add**.
2. Voeg toe:
   - Type **Text**, naam `STRAVA_CLIENT_ID`, waarde `302167`
   - Type **Secret**, naam `STRAVA_CLIENT_SECRET`, waarde: je Client Secret uit Strava (maak eerst een nieuwe aan via *Nieuw clientgeheim aanmaken*)
3. Tik op **Deploy** / **Save**.

## 4. Adres doorgeven
Bovenaan de Worker staat een adres als **`https://routebak-strava.<jouw-naam>.workers.dev`**. Open het: je moet `{"ok":true,"app":"routebak-strava"}` zien.
Stuur dat adres door; het wordt in de Routebak gezet (`STRAVA_PROXY` in `routes/index.html`). Het adres is niet geheim.

## 5. Strava om goedkeuring vragen (voor vrienden)
Zonder goedkeuring werkt de koppeling alleen voor jouw eigen Strava-account. Vrienden krijgen dan de melding dat de Routebak nog op goedkeuring wacht.

Op **strava.com/settings/api** (Mijn API-toepassing) staat een link om meer atleten / een review aan te vragen (*athlete capacity*). Vul in:

- **App-naam:** Routebak
- **Website:** https://samvijverberg-sudo.github.io/kaartenbak/routes/
- **Privacyverklaring:** https://samvijverberg-sudo.github.io/kaartenbak/routes/privacy.html
- **Aantal gebruikers:** ongeveer 20–50 (vrienden en fietsclub)
- **Beschrijving (Engels):**

  > Routebak is a small, free web app for a group of friends who ride mountain bike and road bike together. After connecting with Strava, a user picks one of their own routes or activities; the app downloads it as GPX and stores it only on the user's own device, so they can view it on a map, trim it without snapping to roads, and send it to their Wahoo or Garmin. We only request read access (read, read_all, activity:read_all). Strava data is shown only to the athlete who owns it and is never shared with other users, sold or used for analytics. The app has no backend database; a stateless Cloudflare Worker is used only to exchange OAuth tokens so the client secret is never exposed.

Strava kijkt ook of hun merkregels gevolgd worden (oranje knop "Connect with Strava" en "Powered by Strava"). Vragen ze om de officiële knop-afbeelding, dan kan die vervangen worden door de versie uit hun *brand guidelines*.
