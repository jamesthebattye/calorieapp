# WheelsFuel

A calorie-counting app built for wheelchair users, with weight-loss support.

## What makes it different from a generic calorie app

- **Calorie math adjusted for wheelchair users** ([src/calorie.ts](src/calorie.ts)): standard
  BMR/TDEE formulas and activity multipliers are calibrated on ambulatory populations and
  overestimate energy needs for wheelchair users. This app starts from Mifflin-St Jeor BMR,
  then applies a reduction based on mobility type and spinal cord injury level (reflecting
  lower lean body mass), and uses lower activity multipliers calibrated for wheelchair
  propulsion rather than walking. These are estimates from published SCI energy-expenditure
  research, not a clinical prescription — the app says so in onboarding.
- **Wheelchair-specific exercise library** ([src/data/exercises.ts](src/data/exercises.ts)):
  MET values for wheelchair propulsion, handcycling, wheelchair basketball/rugby/tennis,
  arm ergometry, seated strength training, etc., instead of walking/running-based activities.
- **Accessibility-first UI** ([src/theme.ts](src/theme.ts), [src/components/UI.tsx](src/components/UI.tsx)):
  high-contrast dark theme, 56px minimum touch targets, large text, full screen-reader
  labels/roles on every control. Voice logging works via the device keyboard's built-in
  dictation (no extra permissions/libraries needed) — a hint is shown on text fields.
  Switch Control (iOS) / Switch Access (Android) works through the OS directly since every
  control is a properly labeled, focusable, accessible element in a sensible order.
- **Barcode scanning** via the free [Open Food Facts](https://world.openfoodfacts.org/) API
  (no API key required) — [src/api/openFoodFacts.ts](src/api/openFoodFacts.ts).

## Known limitation: photo-based food recognition

Automatic calorie estimation from a food photo needs a paid vision API (e.g. an LLM vision
endpoint) and an API key, which isn't configured. This MVP ships barcode scanning (free,
no key) and manual/searchable logging instead. If you want photo recognition added later,
get an API key for whichever vision provider you prefer and it can be wired into the food
log screen.

## Running it

```bash
npm install
npx expo start
```

Then press `i` for iOS Simulator, `a` for Android emulator, `w` for web, or scan the QR
code with Expo Go on a physical device.

Note: barcode scanning requires a real camera, so it won't work in the web preview.

## Project structure

- `src/app/` — Expo Router routes (file-based navigation)
- `src/screens/` — screen components (the actual UI/logic, kept out of `src/app/`)
- `src/calorie.ts` — the wheelchair-adjusted calorie engine
- `src/data/` — offline food list and wheelchair exercise library
- `src/api/` — Open Food Facts barcode lookup
- `src/storage.ts` — local persistence (AsyncStorage), no account/server needed
