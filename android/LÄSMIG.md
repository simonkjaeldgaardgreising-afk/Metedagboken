# Android-paketet för Google Play

En Trusted Web Activity: en tunn Android-app som visar https://metedagboken.se i helskärm genom telefonens webbläsare.
Vanliga ändringar i appen kräver alltså inget nytt paket. Nytt paket behövs när namn, ikon, startbild, adress eller
Googles krav på Android-version (`targetSdk`) ändras.

- Paketnamn: `se.metedagboken.app` (går aldrig att byta efter första uppladdningen).
- Behörigheter: exakt plats och notiser, bara för GPS-spårningen. Mikrofon och kamera frågar webbläsaren om.
- Kopplingen till sidan: `asset_statements` i `strings.xml` och `.well-known/assetlinks.json` i roten. Stämmer de inte, eller
  går filen inte att läsa utan inloggning, visas en adressrad överst i appen.
- `assetlinks.json` ska ha två fingeravtryck: uppladdningsnyckelns (finns) och Googles signeringsnyckels, som syns i Play
  Console under appsignering när första paketet är uppladdat.
- Nyckeln ligger **inte** i repot utan i projektets filer, `android-nyckel/` (`metedagboken-upload.jks` och `nyckel.properties`).

## Bygga
Kräver JDK 17+, Gradle 8.13+ och Android SDK (platform 36). Höj `versionCode` i `app/build.gradle` för varje uppladdning.

    MDB_KEYSTORE=/mnt/project-files/android-nyckel ANDROID_HOME=/opt/android-sdk gradle bundleRelease assembleRelease

Bygget ger två appar ur samma kod: `skarp` (metedagboken.se) och `prov` (test.metedagboken.se, paketet `se.metedagboken.app.test`, "Mete Test").
Resultat: `app/build/outputs/bundle/skarpRelease/app-skarp-release.aab` (till Google Play) och `app/build/outputs/apk/<skarp|prov>/release/app-<skarp|prov>-release.apk`.
Kopiera apk-filerna till `ladda-ner/metedagboken.apk` och `ladda-ner/metedagboken-test.apk`, som laddas ner från respektive sida. Ny version provas först i testappen.

## GPS-spårningen (från 1.1)
Sidan och appen pratar med varandra med webbläsarens postMessage (`SparBridge.java`, `js/spar.js`). Det kräver Chrome 115 eller nyare
och relationen `use_as_origin` i `assetlinks.json`. Chrome kräver också `warmup()` före, och skickar kanalen till sidan i ett **tomt** meddelande från `android-app://metedagboken.se`.
Adressen startar med `#androidapp-<version>` (`launch_url`, sätts från `versionName` i `build.gradle`), så att sidan vet att spårning borde finnas.
`TrackActivity` frågar om tillstånd och startar `SparService`, som mäter även med låst skärm och skriver till fil (`SparStore`).
Från 1.2 öppnas sidan alltid i Chrome när den finns (`LauncherActivity`), inte i telefonens standardwebbläsare. I Samsung Internet
fick sidan ingen kontakt med appen (Simons telefon, 2026-12-28).
Appen har behörighet för plats, så Chrome hämtar även sidans egen position (`navigator.geolocation`) genom appen: `DelegationService` (från 1.4).
Testappen som användes före 1.1 (`spartest/`) är borttagen, den finns i git-historiken (3b66a8c).
