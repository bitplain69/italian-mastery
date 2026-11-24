# Italian Mastery AI

A mobile-friendly Italian study app for an English-speaking learner. The daily course starts with A1 foundations and works toward B1 skills. The placement test includes a Pre-A1 starting option.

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

The bundled content has 60 lessons, 490 vocabulary entries, and 113 verbs. Lessons include an English gloss, grammar, sentence construction and automatically graded checkpoints. Vocabulary review intervals start at ten minutes for forgotten cards or thirty minutes for difficult cards. Consecutive easy recalls start at one day, then double up to 90 days. Retention in Progress requires successful spaced recalls. Verb tables cover five tenses. Free writing and conversation have model answers and self-assessment rather than automatic proficiency scores. Devices with Italian speech support can play examples. Microphone support depends on the browser.

## Cloud setup

Use [the cloud setup guide](docs/cloud-setup.md) when your GitHub, Supabase and Vercel accounts are ready. The cloud schema and server routes are included. Real email delivery, cross-device sync and paid AI API calls still require provider setup and live verification.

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

The vocabulary inventory is smaller than the suggested cumulative A2 and B1 targets. Model answers do not cover every valid free-form translation. Browser text-to-speech and recognition do not grade pronunciation. Assessments are internal practice and estimates, with a limited question bank. Local test coverage does not establish a live provider integration or support on every mobile browser.

Site photograph from Unsplash. DM Sans and DM Serif Display are distributed with their licenses in public/fonts.
