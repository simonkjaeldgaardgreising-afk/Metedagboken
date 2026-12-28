# Android-paketet för Google Play

En Trusted Web Activity: en tunn Android-app som visar https://metedagboken.se i helskärm genom telefonens webbläsare.
Vanliga ändringar i appen kräver alltså inget nytt paket. Nytt paket behövs när namn, ikon, startbild, adress eller
Googles krav på Android-version (`targetSdk`) ändras.

- Paketnamn: `se.metedagboken.app` (går aldrig att byta efter första uppladdningen).
- Behörigheter: inga egna. Plats, mikrofon och kamera frågar webbläsaren om.
- Kopplingen till sidan: `asset_statements` i `strings.xml` och `.well-known/assetlinks.json` i roten. Stämmer de inte, eller
  går filen inte att läsa utan inloggning, visas en adressrad överst i appen.
- `assetlinks.json` ska ha två fingeravtryck: uppladdningsnyckelns (finns) och Googles signeringsnyckels, som syns i Play
  Console under appsignering när första paketet är uppladdat.
- Nyckeln ligger **inte** i repot utan i projektets filer, `android-nyckel/` (`metedagboken-upload.jks` och `nyckel.properties`).

## Bygga
Kräver JDK 17+, Gradle 8.13+ och Android SDK (platform 36). Höj `versionCode` i `app/build.gradle` för varje uppladdning.

    MDB_KEYSTORE=/mnt/project-files/android-nyckel ANDROID_HOME=/opt/android-sdk gradle bundleRelease assembleRelease

Resultat: `app/build/outputs/bundle/release/app-release.aab` (till Google Play) och
`app/build/outputs/apk/release/app-release.apk` (att prova direkt på en telefon).

## Testappen för GPS-spårning (`spartest/`)
Publiceras aldrig. Paketnamn `se.metedagboken.test`, installeras bredvid den riktiga appen och har en egen, tom dagbok.
Webbappen byggs in i paketet, så testet rör varken `main` eller metedagboken.se. Google-inloggning fungerar inte i den (WebView).
Testnyckeln ligger i projektets filer, `android-test/spartest.jks`. Samma nyckel måste användas vid uppdatering.

    npm run build
    cd android && MDB_TESTNYCKEL=/mnt/project-files/android-test/spartest.jks ANDROID_HOME=/opt/android-sdk gradle :spartest:assembleRelease

`src/main/webb/spar-exempel.js` lägger in två påhittade rundor (märkta exempel) så att tidslinjen går att titta på direkt.
