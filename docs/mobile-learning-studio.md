# Mobile learning studio

The dashboard opens the CEFR selector. A1, A2 and B1 link to the matching chapters in the original 60-day course. The lesson engine keeps locally evaluated answers, audio, feedback, checkpoints, progress, and mistake retries. B2–C2 retain pilot status.

The mobile tabs are **Learn**, **Practice**, **Review** and **Profile**. Desktop keeps the full sidebar. The practice hub uses the existing review schedule and actual unresolved attempts. Install the existing PWA from **Profile → Install Italian Mastery**, or through your Android or Windows browser's install menu. The manifest defines standalone mode, generated splash colors, and app shortcuts. Native install prompts depend on browser support. The service worker updates the app shell and keeps account, sync, and tutor endpoints out of the cache.

## ChatGPT

Choose **Ask ChatGPT** to preview a teaching prompt. Your answer or draft is excluded until you choose **Include my answer**. Edit the prompt, choose **Copy & open ChatGPT**, then paste it into ChatGPT yourself. The app does not send or auto-submit the prompt. Profile accepts a private `https://chatgpt.com/c/…` conversation URL. The shortcut is stored in the current browser and excluded from learner sync and backups. Clear the field and save to remove it.

The [Sign in with ChatGPT documentation](https://developers.openai.com/siwc/quickstart), [plan usage overview](https://developers.openai.com/siwc/token-sharing-open-source), and [integration cookbook](https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt) describe approved plan access. A private remotely hosted app needs separate access approval. This release uses the normal ChatGPT link and keeps the existing built-in tutor and Cloudflare Workers AI. It adds no new service or dependency.
