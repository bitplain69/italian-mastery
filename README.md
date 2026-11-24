# Italian Mastery AI

A mobile-friendly Italian study app with English and Bangla explanations. The daily course starts with A1 foundations and works toward B1 skills. The placement test includes a Pre-A1 starting option.

## Open it on your Windows laptop

1. Extract the project ZIP.
2. Install Node.js 22.12 or a newer supported version from https://nodejs.org.
3. Open the extracted project folder in Terminal. On Windows, right-click inside the folder and choose **Open in Terminal**.
4. Run these commands, one at a time.

       npm ci
       npm run dev

5. Open http://localhost:3000 in your browser. Use **Settings → Download backup** to keep a copy of local progress.

To try the installable build, stop the development server with Ctrl+C and run:

    npm run build
    npm start

Open the same local address. The service worker caches the public app and its assets on the first online visit. Guest records stay in this browser. After deployment, use the production HTTPS URL to install it on your phone.

## Course and practice

The bundled content has 60 lessons, 1,098 vocabulary entries, 320 verbs, and 30 searchable grammar topics. Lessons include glosses, grammar, sentence construction and automatically graded checkpoints. **Explain this** opens a lesson explanation without leaving the activity. Vocabulary review intervals start at ten minutes for forgotten cards or thirty minutes for difficult cards. Consecutive easy recalls start at one day, then double up to 90 days. Retention in Progress requires successful spaced recalls. Verb tables cover 14 tenses and moods plus non-finite forms. Skills includes graded reading, guided writing, listening, dictation and classroom questions. Devices with Italian speech support can play examples. Microphone support depends on the browser.

The built-in tutor works without a provider account. It looks up course examples, recognizes a set of common errors, and recommends practice from saved results. Open-ended questions can use an optional server-side provider when configured. The tutor screen asks for consent before sending a message to that provider.

## Cloud setup

Use the [cloud setup guide](docs/cloud-setup.md) to connect GitHub, Supabase and Vercel. See the [release checks](docs/phases-3-5-verification.md) for the branch's test results and live verification steps.

The project uses Supabase PostgreSQL for synchronized data and per-browser storage in offline/local mode. Curriculum is bundled as typed source so it can work offline. The content check is read-only and can be run repeatedly.

## Checks

    npm run seed
    npm run typecheck
    npm run lint
    npm test
    npm run test:db
    npm run build

For browser tests, install Chromium using `npx playwright install chromium` and run `npm run test:e2e`. To include the production offline reload checks, start the production server and set `APP_TEST_URL` to its URL and `APP_TEST_PRODUCTION` to `1` before running the suite.

## Known gaps

The vocabulary inventory is partway toward 2,500 entries. Model answers cover a finite set of accepted translations. Writing feedback covers a finite set of errors. Speech features support listening and self-assessment. Assessments are internal practice and estimates, with a limited question bank.

Site photograph from Unsplash. DM Sans and DM Serif Display are distributed with their licenses in public/fonts.
