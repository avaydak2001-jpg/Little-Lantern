# Little Lantern — Student AI Teacher (Prototype v1)

A mobile-first PWA prototype for an AI learning companion. It has a class/board/language profile, teacher-style instructions, text chat, optional browser speech input, and spoken answers.

## Important safety boundary
This is an adult-only prototype for testing with fictional profiles. Do not give access to schoolchildren or enter children's personal data. Before any child-facing launch, complete provider eligibility and Zero Data Retention requirements where applicable, legal/privacy review, parental-consent and age-assurance design, age-appropriate safeguards, and academic review.

## Files
- `index.html`, `styles.css`, `app.js`: mobile application
- `worker.js`: Cloudflare Worker API proxy
- `manifest.webmanifest`, `sw.js`: installable PWA support

## Deployment outline
1. Create a GitHub repository and upload these files.
2. Create a Cloudflare Pages project connected to the repository.
3. Configure the Worker/API route `/api/teach` using `worker.js` (Cloudflare Worker module).
4. In Worker Settings → Variables and Secrets, add secret `OPENAI_API_KEY`. Never put the key in browser code or GitHub.
5. Optionally set `OPENAI_MODEL` to a model available in your API account. Default is `gpt-6-luna`; verify model availability before deployment.
6. Deploy and open the Pages URL in iPhone Safari. Use Share → Add to Home Screen.

## Local testing
The UI can be previewed without the AI backend, but questions will not receive live AI answers until `/api/teach` is deployed and configured.

## Current prototype limitations
- Voice input depends on browser speech-recognition support. On iPhone, if unavailable, use the microphone button on the iOS keyboard.
- Speech playback uses the device's speech engine and installed voices.
- Profile is stored locally in the browser.
- Chat history is kept only in memory and is cleared on page reload.
- No accounts, analytics, student tracking, photo uploads, web search, or persistent server-side memory.
- Add rate limits, abuse controls, model availability checks and appropriate safety review before public deployment.

## Creator
Created by D Abhaya Kumar. The underlying AI model, when connected, is provided by its respective provider.
