# Testserver för gratisvädret

Läser Open-Meteos öppna väderdata på AWS (CC BY 4.0) och räknar ut samma timvärden som deras API. Ingår inte i appen och ska inte till `main`.

- `GET /prognos?lat=59.45&lon=16.8&fran=<unixtid>&timmar=168`
- `GET /historik?lat=…&lon=…&fran=…&timmar=96`

Körs som en egen Worker (`metedagboken-vader`). Lokalt: `npm install && npm run dev`. Läsaren `@openmeteo/file-reader` är GPL-2.0, därför ligger den här och inte i appen.
