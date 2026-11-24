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
3. Under **Authentication**, enable the email provider and email sign-ups. Configure a production email sender (custom SMTP) to deliver codes to your users.
4. Open the email templates for **Magic Link** and **Confirm signup**. Include the one-time-code token in both, for example:

       <p>Your Italian Mastery sign-in code is <strong>{{ .Token }}</strong>.</p>

   This app accepts the emailed numeric code. A template containing only a link will not provide that code.
5. In Authentication URL configuration, set the Site URL to your final HTTPS domain.
6. Copy your Project URL and **publishable** API key from the project's settings to the private environment settings described below. Use the publishable key with row security. The application does not need a Supabase secret key, service-role key or database password.

## 3. Connect Vercel

1. Sign in at https://vercel.com and import your private GitHub repository. Select the project folder containing package.json, with the Next.js preset.
2. In the project's environment variables, add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. For local development put them in .env.local using .env.example. The server reads both variables.
3. AI tutoring is optional. To enable it, set OPENAI_API_KEY and TUTOR_ALLOWED_EMAILS on the server. The latter is a comma-separated list of learner email addresses allowed to incur AI requests. OPENAI_MODEL defaults to gpt-4.1-mini; select a model supporting structured outputs in the Responses API. API usage requires billing separate from a ChatGPT subscription. Configure your provider's spend controls before enabling the tutor.
4. Deploy only when ready, then redeploy after changing environment variables. In Settings on the live site, enter your email and type the code from your inbox. Never paste keys, passwords or codes into a conversation.
5. To move your existing local progress into your new account, sign in from the browser you studied in and choose **Bring device-only practice into this account**. Guest and account notebooks are separate. On a different browser or domain, export a backup from the old notebook and import it in the new account.

## 4. Verify the real deployment

- Open the live URL on your phone. Sign in and complete a lesson or change a setting. Wait for the account sync status.
- Open the same URL on your laptop, sign in with the same email and check the same record. A sync runs on sign-in, on refocusing the app, after local changes, on reconnection and every 30 seconds while a signed-in tab is visible.
- Disconnect on one device after opening the app, perform an activity and reconnect. Verify it on the other device.
- A different account should have its own notebook. Guest data is imported only on request. Signing out preserves the account cache on this device for its next sign-in. Use a private browser on shared computers.
- If you enabled AI, try one question with the authorized email; an unauthorized account should not be able to make a provider request.

The tutor uses up to 30 requests per authorized account per UTC day, with a four-second interval. Once the database reserves a request, a provider failure still consumes that reservation. The app stores validated tutor feedback separately from scored practice. The app uses the same immutable event IDs during retries and import so repeated sync does not create extra study records. The next full pull reconciles concurrent additions from another device.
