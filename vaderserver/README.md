# Testserver för gratisvädret

Läser Open-Meteos öppna väderdata på AWS (CC BY 4.0) och räknar ut samma timvärden som deras API. Ingår inte i appen och ska inte till `main`.

- `GET /prognos?lat=59.45&lon=16.8&fran=<unixtid>&timmar=168`
- `GET /historik?lat=…&lon=…&fran=…&timmar=96`

Körs som en egen Worker (`metedagboken-vader`). Lokalt: `npm install && npm run dev`. Läsaren `@openmeteo/file-reader` är GPL-2.0, därför ligger den här och inte i appen.

## Platssökningen

`statisk/platser/` är ett namnregister som appen söker i själv: den hämtar filen för namnets tre första bokstäver (fler om filen är delad, då börjar den med `+`). Sverige kommer från Lantmäteriet (Ortnamn Nedladdning, vektor, CC BY 4.0, kräver konto på Geotorget), utlandet från GeoNames (CC BY 4.0). Byggs om med `python3 -I verktyg/platser.py <ortnamn_se.gpkg> <GeoNames-mapp> statisk/platser`, se filens början.
