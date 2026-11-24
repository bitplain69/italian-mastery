# Set up the AI voice tutor

## Enable it on a Vercel Preview

1. Open **Workers AI → Use REST API** in your Cloudflare dashboard. Confirm the account uses **Workers Free**. Use **Create a Workers AI API Token** and copy the account ID. For a custom token, Cloudflare documents both Workers AI Read and Edit permissions. Scope it to that account. [Cloudflare setup](https://developers.cloudflare.com/workers-ai/get-started/rest-api/)
2. In Vercel, open the project for your existing site. Add these environment variables to **Preview**, optionally scoped to the `free-ai-voice-tutor` branch.

   | Variable | Value |
   | --- | --- |
   | `TUTOR_PROVIDER` | `workers-ai` |
   | `WORKERS_AI_ACCOUNT_ID` | Cloudflare account ID |
   | `WORKERS_AI_API_TOKEN` | Account-scoped token |
   | `TUTOR_ALLOWED_EMAILS` | Existing Supabase sign-in email, or a comma-separated list of allowed emails |

   Use server-side variables. For a local test the same values can go in the ignored `.env.local` file. The branch also needs the existing `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the chosen environment. No database migration is needed.
3. Redeploy the **Preview** after saving its variables. Sign in there via **Settings → Account & sync**. If Magic Link requires a new redirect, explicitly allow the chosen preview host's exact `https://…/api/account/callback` in Supabase. Keep the existing production Site URL. Open the link in the same browser that requested it.
4. On that preview, **AI tutor → Voice conversation → Start conversation**. Confirm the data-sharing checkbox first. Your browser may use a remote speech-recognition service. The app sends the edited text and up to ten recent turns to Cloudflare per request. This speaking session is kept in the current tab and discarded when ended. Text tutoring uses the existing study notebook.

### Diagnose a connection

Open `/api/tutor` on the deployment you are using. This status check sends no question to Cloudflare.

| Status | What to check |
| --- | --- |
| `unconfigured` | Check the setting names in the response against the table above. Vercel keeps **Preview** and **Production** settings separate. Saving variables affects the next deployment, so redeploy the intended environment after saving. |
| `sign-in-required` | Open **Settings → Account & sync** on the same deployment and sign in. |
| `restricted` | Compare that Supabase login email with `TUTOR_ALLOWED_EMAILS` for the same environment. |
| `ready` | Send a new question from **AI Teacher** to verify that the token, model and quota actually work. |

If submitting a question reports rejected credentials, check that the Workers AI token is active and scoped to the same account as `WORKERS_AI_ACCOUNT_ID`. Save the token directly in Vercel's private environment settings.

Cloudflare's published Workers Free quota is 10,000 neurons per account per day. The cap resets at 00:00 UTC. The app also limits each allowed account to 30 requests per UTC day and at least four seconds between requests. Voice and text share that quota. The old Gemma model was moved to Workers Paid in July. Qwen 3.8 27B is documented in the catalog and listed in standard Workers AI pricing. Stay on Workers Free and leave paid AI Gateway disabled. The app uses a fixed model and has no automatic paid fallback. [Pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [Current model](https://developers.cloudflare.com/workers-ai/models/qwen3.8-27b/) · [Earlier model restrictions](https://developers.cloudflare.com/changelog/post/2026-07-28-models-require-workers-paid/)

## Run the live acceptance test

Use Android Chrome and Windows Chrome, with a microphone and Italian playback. Start at A2. Listen to the opening greeting. Click **Speak Italian**, speak freely, and let the recognizer end or tap **Stop listening**. Edit any mistranscribed words and press **Send reply**. Confirm that each reply is audible and relevant. If automatic playback is blocked, try **Repeat latest Italian** and check the device's Italian voices.

Complete ten conversational exchanges. Introduce an unexpected detail on the first or second turn, change the subject midway, then ask the tutor to recall the detail on the tenth. Make a grammar mistake with corrections enabled. Select **বাংলা** and click **Explain last reply**. Verify that the written help is in Bangla and the spoken line is Italian. Repeat with **English**. Confirm the typed alternative still works if microphone access is denied. Browser speech services and installed voices vary by browser and device. [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)

## Source and compatibility review

| Voice project | License and recent repository activity | Decision |
| --- | --- | --- |
| [Whisper Web](https://github.com/xenova/whisper-web) | Default branch last updated December 2023. No repository LICENSE was verified on that branch. The multilingual [Xenova Whisper Tiny model](https://huggingface.co/Xenova/whisper-tiny/tree/main/onnx) lists Apache-2.0. Its quantized encoder and merged decoder total about 41 MB before tokenizer and runtime. | The default Distil-Whisper demo focuses on English. The multilingual alternative supports Italian, but accuracy on learner Italian and latency/memory on the target phone need measurements. Consider an optional offline download only after that test. |
| [VAD](https://github.com/ricky0123/vad) | ISC, September 2026 activity. Browser implementation uses ONNX Runtime Web and Silero VAD. | Good candidate for detecting silence with a recording pipeline. It does not transcribe speech. Native single-utterance recognition already offers endpoint detection; installing a separate recorder and model adds cost in memory and complexity. |
| [Teacher-AI](https://github.com/darrylschaefer/Teacher-AI) | MIT, May 2023 activity. React and a separate Node API with external AI and voice dependencies. | Architecture reference only. The app follows a similar listen–transcribe–respond–speak sequence through its current Next.js service. |
| [Pipecat](https://github.com/pipecat-ai/pipecat) and [Web client](https://github.com/pipecat-ai/pipecat-client-web) | Both BSD-2-Clause and active in November 2026. Python server plus a separately maintained JS/React client. | Good fit for low-latency transports and interruptions if suitable voice services and hosting become available within budget. This branch uses manual push-to-talk and does not maintain an open mic. |

No third-party code or new dependencies were imported. The browser integration uses Web Speech `SpeechRecognition` (or Chrome's prefixed version) and `SpeechSynthesis` with `it-IT`. The browser can finish a single utterance automatically; sending still requires transcript confirmation.

## Next priorities after the live voice check

1. **Translator.** Prototype sentence translation and explanations with the quota-limited model already integrated. Collect a reviewed set of Italian–English–Bangla examples, including idioms and verb tense contrasts, and score all directions before giving it a quality label. Add tap-to-explain from a transcript and let the learner confirm any flashcard before saving. [LibreTranslate](https://github.com/LibreTranslate/LibreTranslate) (AGPL-3.0) and [Argos Translate](https://github.com/argosopentech/argos-translate) (MIT) are active Python projects. Their [model list](https://github.com/LibreTranslate/Documentation/blob/main/src/content/docs/guides/supported_languages.md) shows English–Italian and English–Bangla in both directions. Italian–Bangla can pivot through English. Coverage is documented; quality and a zero-cost host are unverified.
2. **Vocabulary.** Use the [MIT Italian frequency lists](https://github.com/franfranz/Word_Frequency_Lists_ITA), last updated in 2021, as ranking candidates. Review the ItWaC provenance before redistributing source data. Seed one reviewed batch at a time. Deduplicate by lemma, part of speech and sense, and keep current learner IDs. Check [FreeDict](https://freedict.org/) per dictionary, and keep any [Wiktionary](https://en.wiktionary.org/) extracts attributed and under the applicable share-alike terms. Use [Tatoeba](https://en.wiki.tatoeba.org/articles/show/using-the-tatoeba-corpus) only with sentence-level attribution and separately checked audio permissions. Inspect each [OPUS](https://opus.nlpl.eu/) corpus for its own license and alignment quality. Prioritize articles, plurals and original trilingual examples before importing at scale.
3. **Grammar.** Use the scope of [Wikibooks](https://en.wikibooks.org/wiki/Italian/Grammar) (CC BY-SA) and public indexes from [Online Italian Club](https://onlineitalianclub.com/), [Lingua.com](https://lingua.com/italian/grammar/) and [Think in Italian](https://www.thinkinitalian.com/italian-grammar-lessons) as references. Write original model answers, explanations and graded exercises. [Parla](https://github.com/paulgrape/parla-website) is MIT, updated July 2026, and has matching Next.js and React majors, but relies on Clerk and different Tailwind/PWA tooling. Use its activity formats as inspiration within the existing app. No usable license or code was verified for [Lingo Lessons](https://github.com/Open-Grounds-Studio/lingo-lessons). [Awesome Italian](https://github.com/khadijagardezi/Awesome-Italian), updated March 2026, can guide discovery; verify each linked resource separately.

## Automatic conversation

In **AI tutor → Voice conversation**, choose a scenario and level. Leave **Automatic turns** enabled, agree to the data-sharing notice, and press **Start conversation**. After playback, the app opens the microphone. Browser endpoint detection ends recognition, and the final transcript is sent automatically. Interim-only results stay available for editing. Use **Pause conversation** to stop the microphone, playback and any pending turn. Resume explicitly after an error or silence. To edit every turn, start a manual session.

### Verification and performance

- The previous push-to-talk flow required **Speak Italian** and **Send reply** on every turn. Over ten exchanges, automatic mode removes those 20 control actions in the simulated state-machine test.
- Duplicate final and end callbacks, playback overlap, stale callbacks, quota errors, permission denial, and aborting a pending reply are covered by simulated tests. Provider and RLS tests use controlled transports and a local database.
- Voice requests use a shorter system prompt. The browser applies a 180 ms post-playback guard and respects the existing request cooldown. The browser's Performance API exposes timing for final transcript to send queue, request to validated reply, playback start and playback-to-listen cycle. The server exposes provider headers and body timings through Server-Timing. These measurements contain no transcripts. Live Cloudflare latency, audible playback, and mobile Web Vitals still require physical-device measurements. No alternative provider, paid service or model download was added.
- For a live check, use the new Preview on Android Chrome and Windows Chrome. In DevTools, inspect the `italian-voice:` performance marks and the tutor response's `Server-Timing` header. Complete ten spontaneous turns, including a topic change, an early detail recalled on turn ten, a Bangla explanation, and a pause while a reply is pending. Compare with manual mode on the same device and network.
