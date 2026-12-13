# Supabase setup

This app uses the dedicated Supabase project **pokedex-next** for email/password authentication, favorites, and saved teams.

## Environment variables

Already configured on the Vercel project for Production, Preview, and Development:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

For local development, copy these values from the Supabase project Connect dialog into `.env.local`. Never use a `service_role` or secret key in the browser.

## Auth URL configuration

In Supabase Dashboard → Authentication → URL Configuration:

- Set **Site URL** to the production Vercel domain.
- Add the production Vercel domain with `/Home` as an allowed redirect destination.
- Add `http://localhost:3000/**` for local development.

Email/password sign-up uses the current app origin as its confirmation redirect. Keep email confirmation enabled.

## Database

Migration `pokedex_user_features` creates:

- `pokemon_favorites`: one row per user and Pokémon.
- `pokemon_teams`: private teams with up to six unique National Pokédex IDs.

Both tables have Row Level Security enabled. Policies scope every read and write to `auth.uid()`. The team validation trigger enforces six slots maximum, valid Pokémon IDs, and no duplicates.
