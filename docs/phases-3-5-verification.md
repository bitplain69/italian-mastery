# Phases 3–5 verification

## Checks on the feature branch

| Area | Evidence |
| --- | --- |
| Content | `npm run seed` counted 60 lessons, 1,098 vocabulary entries and 320 verbs. Vitest covered bilingual explanations for each lesson, existing vocabulary IDs, representative new conjugations, and exercise answer keys. |
| Code and database | 60 Vitest checks and five local PostgreSQL-compatible tests passed. `npm run lint`, `npm run build` and `npm run typecheck` passed. The database tests checked owner isolation, retried writes and AI quotas. |
| Browser | The workspace browser opened all 15 study sections at desktop width. Tutor follow-ups, saved vocabulary practice, listening with a transcript, reading and writing were exercised. At approximately 390px, the browser opened a Bangla lesson explanation and navigated from the bottom menu to School without horizontal overflow. |
| Magic Link and sync | A production-format local Next.js process against an HTTP Supabase stand-in exchanged a Magic Link code, refreshed and signed out, preserved a saved review date and synchronized new lesson practice between two separate sessions. The existing authentication and synchronization routes and database migrations are outside the changes in this branch. |
| Provider and offline | Route tests exercised optional provider failures and the worker tests verified public shell caching and API exclusion. A live provider response, a fully offline browser reload, native audio and microphone, live email and physical phone-to-laptop sync remain open. Playwright failed before navigation because this workspace blocked Chromium's local socket. |

## Preview and release after approval

1. Review the feature branch against current GitHub `main`. If the branch history was rebuilt from the backup, apply the Phase 1, Phase 2 and feature changes on top of the actual remote `main`, inspect the combined diff, and rerun the checks. A feature-branch push can create a Vercel Preview automatically when Git integration is enabled.
2. Use the existing Vercel project connected to the private repository. Keep the current production domain, project environment variables, Supabase database and production branch. To exercise the built-in tutor alone, set `TUTOR_PROVIDER=off` for the approved preview. [Cloud setup and environment names](cloud-setup.md)
3. In Supabase **Authentication → URL Configuration**, check that the Site URL is `https://italian-mastery-kfa5.vercel.app` and the allowed production redirect is `https://italian-mastery-kfa5.vercel.app/api/account/callback`. A preview sign-in needs an approved exact redirect for the preview host. Retain the production Site URL during a preview test.
4. Test the newest Magic Link from the same browser that requested it. Request a separate link on each device. Confirm that a preexisting review remains available, create one new review on the phone, and check that its new due date reaches the laptop. Repeat after reconnecting from offline mode. Test speech on a device with an Italian voice and, if supported, microphone access.
5. Run Playwright in a browser environment with Chromium support. To include the offline reload test, set `APP_TEST_URL` to the running production build and `APP_TEST_PRODUCTION=1` before `npm run test:e2e`.
6. Review the preview and test evidence before approving a production promotion. No database migration is required by Phases 3–5.
