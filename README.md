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

# Huis

Je huis op één scherm: plattegrond met temperatuur en licht per kamer, apparaten bedienen, stroomprijs met het goedkoopste moment, verbruik dit jaar tegen vorig jaar, en tips uit je eigen cijfers. Koppelt aan Home Assistant; zonder koppeling zie je voorbeeldgegevens.

**Open de app:** https://samvijverberg-sudo.github.io/kaartenbak/huis/

- **Nodig**: boodschappenlijst (wat je moet bestellen) en het stappenplan om Home Assistant op te zetten.
- Goedkoopste route: alleen een HomeWizard P1-meter kopen (± € 30) en Home Assistant op een oude computer zetten. Geen abonnement: zet deze app in Home Assistant (map `www/huis`) en open hem via `http://homeassistant.local:8123/local/huis/index.html`.
- Koppelen (tandwiel): adres van Home Assistant en een langlevend toegangstoken. Daarna kies je per kamer de temperatuursensor en lamp, de apparaten en de P1-sensoren.
- Stroomprijzen komen van EnergyZero (marktprijs incl. btw). Adres en token blijven op je eigen toestel.
