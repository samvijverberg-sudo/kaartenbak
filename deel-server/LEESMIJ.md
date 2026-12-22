# Routebak – deelserver

Kleine Cloudflare Worker (`routebak-deel`) voor korte deellinks met een eigen voorbeeldkaartje in WhatsApp.

- KV-namespace `routebak-deel`, gekoppeld als binding `DEEL`.
- `POST /s` (alleen vanaf de Routebak): bewaart route-code, naam, korte omschrijving en een kaartplaatje (jpg).
- `GET /r/<id>`: pagina met titel en plaatje (Open Graph) die doorstuurt naar de Routebak.
- `GET /i/<id>.jpg`: het kaartplaatje. `GET /c/<id>`: de route-code, voor plakken in de Routebak.
