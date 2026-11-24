# Verification on 24 November 2026

| Area | Result |
| --- | --- |
| Course | Content validation found 60 ordered lessons. The first lesson was completed in the preview with 3 of 3 correct. After refresh the dashboard showed day 2. |
| Vocabulary and verbs | Content validation found 490 unique entries and 113 verbs. In the preview, “Hello!” passed recall and the Learning state survived refresh. An incorrect first-person answer for essere revealed sono. Three unit checks covered normalization and review scheduling. |
| Skills | Eight unit checks passed. The app includes placement, school questions, exam practice, dialogues and reading and writing. Physical device microphone and voice behavior still need testing. |
| Progress and settings | Eight study logic checks passed. The local preview showed the updated lesson and vocabulary state. |
| Cloud and tutor | Twelve server-route and format checks and five local PostgreSQL-compatible migration checks passed, including user isolation and duplicate retry. Live Supabase, cross-device sync, real AI responses and Vercel deployment remain pending. |
| Browser and build | TypeScript, ESLint and production compilation passed. Fourteen sections opened from the phone-width menu without horizontal document overflow. The Playwright command attempted 26 cases, but the local Chromium process was blocked at launch before application assertions. The full automated browser suite and production offline reload remain unverified. |

The preview is served in the workspace. The project can also be run locally using README.md. Content targets and assessment limitations are documented there. No provider secrets are included.
