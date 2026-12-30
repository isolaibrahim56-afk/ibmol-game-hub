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

## Secure admin portal setup

The admin portal uses Supabase email magic links and a database allowlist. The first owner is provisioned manually; only that owner can add or remove administrator emails. Player sign-in is in the normal profile menu. The separate admin sign-in route is `YOUR_APP_URL/#/admin`; it is not linked from the player interface. Visiting that route does not grant access: the server checks the verified email against the allowlist, and unapproved accounts are rejected. Removing an email revokes its database access.

1. Create a Supabase project and run `supabase/migrations/202612300001_admin_allowlist.sql` in the Supabase SQL Editor.
2. In the SQL Editor, replace `OWNER_EMAIL` below with the owner's verified email, then insert the one `owner` row. Do not commit the owner's email or Supabase credentials to this repository.

   ```sql
   insert into public.admin_allowlist (email, role)
   values (lower(trim('OWNER_EMAIL')), 'owner');
   ```
3. In Supabase Auth URL Configuration, allow the GitHub Pages URL and the native redirect `ibmolgamehub://admin-access`.
4. Add repository Actions secrets named `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. The Pages workflow reads these when it builds. For local development, put the same values in an ignored `.env.local` file.
5. Redeploy, open `YOUR_APP_URL/#/admin`, and request a magic link using the owner's approved email. Add other verified email addresses from the owner portal.

The anon/publishable key is expected in the client; row-level security in the migration is what protects the allowlist. Never put a Supabase service-role key in the app, Actions build variables, or browser code. Until a Supabase project and secrets are configured, admin sign-in stays unavailable rather than falling back to client-side role checks.

The owner portal includes an earnings and payouts preview for game sales and ads. It is not connected to a payment processor or ad network and does not receive money yet. Configure payout bank details only inside the chosen provider's verified dashboard; do not put bank details in this app or repository. Connect provider webhooks/server reporting before showing real balances.

## Prototype features

- Twenty original free-game listings with search and genre filters, plus a premium-game preview.
- Playable 30-second genre-based arcade rounds: steer around traffic, dodge hazards, or move and strike approaching enemies.
- Responsive perspective-style game scenes with lane controls, boosts/dashes/strikes, shields, and scoring on web and mobile.
- Player sign-in, support, sponsored-placement, library, and admin-portal interface previews.
- The player interface has no admin sign-in link; the separate admin route is protected by verified email allowlisting and database row-level security.

## Before a public launch

This repository is a front-end prototype, not a production game store. The mini-games are original 2D perspective-style arcade prototypes, not full 3D games. Player sign-in and support are previews; admin sign-in works only after completing the Supabase setup above. The listed titles are concepts, not full releases. Premium purchases, ads, saved progress, and weekly releases are not connected. Do not collect real passwords or payment details in this build.

Connect authentication to a trusted backend that assigns roles and enforces admin authorization on every protected API. Add a real support provider, a compliant payment provider (including refunds and purchase restoration), consent-aware and clearly labeled advertising, and a tested release pipeline before launch. Schedule and staff weekly game updates rather than presenting the current weekly label as an automated delivery promise. Only publish original or properly licensed game content and sponsor materials.

No bank account or payout details are included in this repository. Configure any eventual payout destination privately through the payment provider; never place account details in app code or public documentation.
