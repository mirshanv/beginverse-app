# VideoFlow — Video Delivery PDF Generator

Expo SDK 54 · TypeScript · Expo Router. PDF generator only: no backend, database, login or storage.
All form data lives in React state and is lost when the app closes.

## Run
```
npm install   # .npmrc sets legacy-peer-deps to avoid a react-dom peer conflict
npx expo install --check   # optional: aligns versions to SDK 54
npx expo start             # press a (Android) / i (iOS) or scan with Expo Go
```

## Structure
- `app/index.tsx` — Home form (company, client, project, deliveries, payments) + Generate PDF
- `app/preview.tsx` — PDF preview, Share, Save
- `app/branding.tsx` — Temporary branding settings (accent colour, currency, thank-you text, signature)
- `src/utils/pdfTemplate.ts` — HTML/CSS A4 template (logo embedded as base64)
- `src/utils/pdfActions.ts` — expo-print, expo-sharing, save (Android folder picker / iOS "Save to Files")
- `src/utils/validation.ts`, `calc.ts` — validation and live calculations

## Notes
- Save on Android writes to a folder you pick; on iOS it opens the share sheet (choose "Save to Files").
- Test the PDF page breaks on a real iOS and Android device; they were verified in Chromium only.
