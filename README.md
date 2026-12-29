# Kaartenbak

Al je klantenkaarten op je telefoon. Werkt offline, zonder account. Je kaarten blijven op je eigen toestel.

**Open de app:** https://samvijverberg-sudo.github.io/kaartenbak/

- Kaart toevoegen: scan de barcode met je camera, kies een foto of typ het nummer over.
- Delen: via de deelknop maak je een link of QR-code met je kaarten. Wie hem opent, zet ze in de eigen Kaartenbak.
- Op je beginscherm: in Safari via Deel → Zet op beginscherm, in Chrome via het menu → App installeren.

# Wensenlijst

Je wensenlijstjes (Sam, Sandra, Jeff, Raf, Lois) als losse app. Werkt offline, zonder account; alles blijft op je eigen toestel.

**Open de app:** https://samvijverberg-sudo.github.io/kaartenbak/wensenlijst/

- Tik op een naam, voeg een wens toe met link, prijs en notitie. Tik op een wens om hem te wijzigen of naar iemand anders te verplaatsen.
- Vink af wat gekocht is; ruim gekochte wensen op met één tik.
- Deelknop: stuur iemands lijst als tekst via WhatsApp, mail enz.
- Menu (•••): back-up maken en terugzetten.

# Rekenmonsters

Rekenspel voor kinderen van groep 3 t/m 8: vang monsters door sommen te maken en klok te kijken, en verdien speelminuten. Werkt offline, zonder account; alles blijft op het eigen toestel.

**Open de app:** https://samvijverberg-sudo.github.io/kaartenbak/rekenmonsters/

- Gemaakt voor iOS 12 en nieuwer, dus ook voor oude iPads.
- Zet hem op elke iPad op het beginscherm en maak daar de speler aan. Het niveau voor rekenen en voor klokkijken stel je per kind apart in.
- 24 levels per niveau in 4 werelden, elk met een baas. Bij 70% meteen goed vang je het monster. Fouten krijgen uitleg en komen vaker terug.
- Elk nieuw level en elk arenagevecht geeft minuten, tot het dagmaximum. Een level overdoen geeft geen minuten.
- 15 minuten = een bon. Een ouder tekent hem af met de pincode en geeft de tijd via Schermtijd; de app blokkeert zelf niets.
- Voor ouders (pincode): voortgang per onderdeel, minuten bijstellen, back-up. Pincode kwijt? Die is niet te herstellen, dus schrijf hem op.
- Bestanden: `vragen.js` (opgaven en leerlijn), `monsters.js` (tekeningen), `spel.js` (spel en ouderdeel).

# Routebak

Je routes (MTB, racefiets, gravel, hardlopen, wandelen of een eigen soort) op je telefoon, gegroepeerd per soort. Werkt zonder account; je routes blijven op je eigen toestel.

**Open de app:** https://samvijverberg-sudo.github.io/kaartenbak/routes/

- Toevoegen: GPX, FIT (Wahoo, Garmin rit of koers), TCX of KML. FIT en TCX worden omgezet naar GPX.
- Strava koppelen (menu •••): eenmalig je eigen Client ID en Client Secret invullen, daarna kies je met + → Uit mijn Strava direct uit je routes en ritten. Of: plak de link van je rit of route, download de GPX en zet hem erin. Route van een ander? Sla hem in Strava eerst op als eigen route.
- Bekijken: route op de kaart (gewone kaart, fietskaart met paden of hoogtelijnen), afstand, hoogtemeters en hoogteprofiel.
- Bewerken zonder dat de route naar een pad springt: begin of eind afknippen, een stuk wissen, GPS-uitschieters weghalen, richting omdraaien.
- Delen via WhatsApp: als link (je vriend ziet de route meteen op de kaart en kan hem als GPX opslaan), als GPX-bestand of als kaartplaatje.
- Bestand gekregen in WhatsApp (Android, app op beginscherm): houd het bestand ingedrukt → Delen → Routebak. Is het FIT of TCX, dan vraagt de app of hij het moet omzetten naar GPX. Op iPhone: Bewaar in Bestanden en kies het in de app.
- Menu (•••): back-up maken en terugzetten.

# Datumprikker

Plan samen een datum, zonder account. Onderdeel van de Routebak: onderin wissel je tussen **Routes** en **Prikker**.

**MTB-trip (vaste link):** https://samvijverberg-sudo.github.io/kaartenbak/routes/mtb/
**Alle prikkers:** https://samvijverberg-sudo.github.io/kaartenbak/routes/mtb/?lijst

- **Lijst**: alleen jouw prikkers: die je zelf maakte of via een link opende. Met **Lijst aanpassen** (of ⋯ → **Uit mijn lijst halen**) haal je er een weg, alleen bij jou; via de link komt hij terug. **+ Nieuw** maakt er in een paar tikken een: vaste weekdagen voor 1/3/6 maanden, of **Zelf datums kiezen** in een kalender (met eventueel een tijd per datum).
- **Dagen**: tik je dagen aan (kan / misschien) en druk op **Opslaan**.
- **Vragen**: snelle polls, ook kant-en-klare (budget, slapen, niveau, vervoer…).
- **Overzicht**: beste weken; de maker zet daar de datum vast.
- **Trip** (zodra de datum vast staat): aftelteller, in je agenda zetten, **Ik ga mee / Ik kan niet**, en per dag een route uit je Routebak.
- **Beheer (⋯)**, alleen voor de maker: naam/foto wijzigen, datum loslaten, beheerlink voor een ander toestel, archiveren. Gearchiveerde prikkers kun je terugzetten; na 14 dagen verdwijnen ze vanzelf, of je verwijdert ze meteen.
- Oude links (ook naar `/mtb/` en met antwoorden in de link) werken nog.
- Opslag: Cloudflare Worker, zie `prikker-server/LEESMIJ.md`.
