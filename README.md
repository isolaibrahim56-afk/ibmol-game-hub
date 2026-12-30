# IBMol Game Hub

A cross-platform action-game hub prototype built with Expo and React Native. The shared app targets web, Android, and iOS.

## Run locally

```sh
npm install
npm run web
npm run android
npm run ios
```

Android and iOS development require their respective SDKs or Expo Go. iOS builds require macOS.

## Public web deployment

The GitHub Actions workflow builds the web app and deploys it to GitHub Pages on pushes to `main`. Enable **Settings → Pages → Build and deployment → GitHub Actions** in the repository to activate the deployment. The published site will be served from the repository’s GitHub Pages URL.

## Prototype features

- Twenty original free-game listings with search and genre filters, plus a premium-game preview.
- Playable 30-second genre-based arcade rounds: steer around traffic, dodge hazards, or move and strike approaching enemies.
- Responsive perspective-style game scenes with lane controls, boosts/dashes/strikes, shields, and scoring on web and mobile.
- Player sign-in, support, sponsored-placement, library, and admin-portal interface previews.
- Admin navigation is hidden from players, and the admin screen checks for an administrator role.

## Before a public launch

This repository is a front-end prototype, not a production game store. The mini-games are original 2D perspective-style arcade prototypes, not full 3D games. Sign-in and support are simulated; the listed titles are concepts, not full releases. Premium purchases, ads, saved progress, and weekly releases are not connected. Do not collect real passwords or payment details in this build.

Connect authentication to a trusted backend that assigns roles and enforces admin authorization on every protected API. Add a real support provider, a compliant payment provider (including refunds and purchase restoration), consent-aware and clearly labeled advertising, and a tested release pipeline before launch. Schedule and staff weekly game updates rather than presenting the current weekly label as an automated delivery promise. Only publish original or properly licensed game content and sponsor materials.

No bank account or payout details are included in this repository. Configure any eventual payout destination privately through the payment provider; never place account details in app code or public documentation.
