ChatLux - Ionic React + Capacitor (Android-ready) scaffold

Quick steps:
1. unzip and cd into project
2. npm install
3. configure backend URL in src/api/api.ts
4. run locally: npm run dev (open http://localhost:5173)

To build and open Android (requires Android Studio + SDK):
- npm run build
- npx cap add android   # only first time
- npx cap sync android
- npx cap open android

Notes:
- For Android emulator use backend host 10.0.2.2 instead of localhost.
- Add Android platform only on machine with Android SDK.
