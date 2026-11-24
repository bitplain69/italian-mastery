# Connect your own cloud accounts

You can use the entire built-in study course in local mode first. Guest progress belongs to the current browser. Export a backup from Settings before clearing browser data. The project does not contain credentials.

## 1. Put the project in your private GitHub repository

1. Create a GitHub account at https://github.com/signup and confirm your email.
2. Install GitHub Desktop from https://desktop.github.com/ and sign in.
3. Extract the project ZIP. If the download contains a Git bundle, the main README explains how to recover its history. Otherwise create a repository from the extracted project folder and commit its files in GitHub Desktop.
4. When you decide to publish the source, select **Publish repository** and enable **Keep this code private**. Keep .env.local outside Git.

## 2. Prepare Supabase

1. Sign in at https://supabase.com/dashboard and create a project you control. Choose a region near you. Store your database password in a password manager.
2. Open the SQL Editor in that project. Run the SQL file in supabase/migrations/202611230001_learning.sql once, on a new database. The migration creates per-user study events, row security policies and the tutor request quota. Review the SQL before applying it. For an existing project, apply the migration through its normal migration history.
3. Under **Authentication**, enable the email provider, allow sign-ups, and keep email confirmation enabled. Keep the default **Magic Link** and **Confirm signup** email templates. The default sender is suitable for testing with your Supabase team email. Supabase restricts its recipients and rate-limits sends.
4. Copy your Project URL and **publishable** API key from the project's Connect dialog to the private environment settings described below. Use the publishable key with row security. The application does not need a Supabase secret key, service-role key or database password.

## 3. Connect Vercel

1. Sign in at https://vercel.com and import your private GitHub repository. Select the project folder containing package.json, with the Next.js preset.
2. In the project's environment variables, add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. For local development put them in .env.local using .env.example. The server reads both variables.
3. The built-in tutor works with `TUTOR_PROVIDER=off`. With approval, a Workers Free account can use the optional server-side provider by setting `TUTOR_PROVIDER=workers-ai`, `WORKERS_AI_ACCOUNT_ID`, `WORKERS_AI_API_TOKEN` and `TUTOR_ALLOWED_EMAILS` (a comma-separated list). Give the token Workers AI access to the chosen account only. Add the values to the intended Vercel environment and use server-only variables. Follow the [voice tutor setup](voice-tutor.md) for the supported model and Preview configuration. Workers Free has a daily usage quota. Check the [current Cloudflare pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/). The separately billed OpenAI API path is disabled unless both `TUTOR_PROVIDER=openai` and `OPENAI_TUTOR_ENABLED=true` are explicitly configured, along with a valid key and allowlist. ChatGPT Plus and API billing are separate.
4. Deploy when ready, then copy the stable production HTTPS URL. In Supabase, open **Authentication → URL Configuration** and set **Site URL** to that origin, such as `https://your-project.vercel.app`. Add `https://your-project.vercel.app/api/account/callback` under **Redirect URLs**, using your actual production origin. For local sign-in testing, also add the exact callback for the local origin you use, such as `http://localhost:3000/api/account/callback`. Use the same host in the browser and in the allowlist.
5. In **Settings → Account & sync** on the live site, enter your email and choose **Email me a sign-in link**. Open the newest link in the same browser profile on the device where you requested it. If your email app opens an embedded browser, open the link in the browser you used to request it. Request a separate link from each device when signing in on both.
6. To move your existing local progress into your new account, sign in from the browser and site you studied in and choose **Bring device-only practice into this account**. Guest and account notebooks are separate. On a different browser or domain, export a backup from the old notebook and import it in the new account.

## 4. Verify the real deployment

- Open the live URL on your phone. Sign in and complete a lesson or change a setting. Wait for the account sync status.
- Open the same URL on your laptop, sign in with the same email and check the same record. A sync runs on sign-in, on refocusing the app, after local changes, on reconnection and every 30 seconds while a signed-in tab is visible.
- Disconnect on one device after opening the app, perform an activity and reconnect. Verify it on the other device.
- A different account should have its own notebook. Guest data is imported only on request. Signing out preserves the account cache on this device for its next sign-in. Use a private browser on shared computers.
- If you enabled AI, try one question with the authorized email; an unauthorized account should not be able to make a provider request.

The tutor uses up to 30 requests per authorized account per UTC day, with a four-second interval. Once the database reserves a request, a provider failure still consumes that reservation. The app stores validated tutor feedback separately from scored practice. The app uses the same immutable event IDs during retries and import so repeated sync does not create extra study records. The next full pull reconciles concurrent additions from another device.
