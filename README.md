# MasterPrep

A learning platform for master's courses, built with React, TypeScript, Vite, Tailwind CSS v4, and Motion. The course library is shared. Guests keep progress and notes in their browser; signed-in students (username + PIN) sync private study data through D1.

## Start locally

```sh
npm ci
npm run dev
```

Open the printed local URL. Use a current Node.js LTS release; Cloudflare's CLI requires Node 22.23+, 24.22+, or 26.12+ within those major releases.

```sh
npm run check
npm test
npm run build
```

## Included

- Three courses: ITI41020, ITI41225, and ITI41720, with links to the official Autumn 2026 course descriptions.
- Eight Complex Systems lectures imported from the supplied course export, including 89 questions with explanations and hints; one illustrative starter lesson each for Machine Learning and Scientific Methods.
- Clickable header stages allow skipping ahead and going back without marking a lesson complete. Four-stage learning: reading in sections → interactive exploration → lecture quiz with feedback, retry, and first-attempt summary → written, self-assessed recall.
- Course topic outlines; topics without lessons are explicitly labelled as awaiting materials.
- Guest browser-local and authenticated cloud progress and notes, Markdown note export, and recall cards scheduled one day after lesson completion. Reviewing a card schedules another review in ten minutes or three days.
- Responsive navigation, keyboard-operable exercises, reduced-motion support, and feedback when browser persistence fails.
- Light, Dark, and System display options, with a saved browser preference, live system-theme updates, and an early theme script to avoid a light flash on reload. Fonts are self-hosted.
- Motion transitions for navigation and theme selection, cards, buttons, reading sections, quiz feedback, lesson steps, and interactive diagrams. System reduced-motion preferences are respected.

- AI recall checker: in the recall step, "Check my recall with AI" sends your text and that lesson's material to a Worker route (`/api/recall-check`), where Claude judges whether the recall is good enough and lists what is covered, missing, or wrong. Feedback is advisory and does not change progress. Requires sign-in, a D1 binding, and `ANTHROPIC_API_KEY`: on Cloudflare Pages, add it as a secret under the project's Settings → Variables and Secrets (the Pages Function in `functions/api/recall-check.ts` serves the route); on a Workers deployment, `npx cf workers secrets update ANTHROPIC_API_KEY`; locally, a `.dev.vars` file and `npm run dev:ai`. If the Pages build or runtime complains about `node:` modules, enable the `nodejs_compat` flag under Settings → Runtime; it was not needed in a local `wrangler pages dev` run. Without a backend the button reports that the checker is unavailable.

Guest progress is local to the browser and origin. Signed-in accounts use a username + PIN identity and D1 storage for cross-device sync, with revision checks to prevent silent overwrites. Browser-local guest data is imported only when the student chooses Import browser notes & progress. Account data has a separate recovery cache, and sync conflicts offer a backup download before loading the cloud version. Quiz completion requires working through every question; recall is self-assessed, not automatically marked. First-attempt quiz scores appear during the session; completion dates and total answer attempts persist, but score history is not yet stored.

The Complex Systems source is Claude-authored lecture review material, not an independently audited curriculum. Lectures 1–4 have slide-text sources in the supplied export; Lectures 5–8 are chat-derived and need the original slides for verification. Its exam-format discrepancy, the Lecture 3 alpha-masking correction, and the Lecture 5 adaptive-SIS uncertainty remain visible. Original slide images and videos were not included. See [content provenance](src/content/complex-systems/README.md).

## Cloudflare

### Pages (static deployment)

Connect this repository in Cloudflare Pages:

| Setting          | Value                                             |
| ---------------- | ------------------------------------------------- |
| Framework        | React (Vite)                                      |
| Build command    | `npm run build`                                   |
| Output directory | `dist`                                            |
| Node version     | Set `NODE_VERSION` to a supported current release |

No API keys or environment variables are required by the frontend. `npm run preview` serves the static build locally. Do not put private materials into `public/` or compiled content if you intend to host this publicly.

### Workers + Static Assets

`cloudflare.config.ts` and the Cloudflare Vite integration provide an alternative Workers deployment. The plugin is enabled only for the `cloudflare` build mode, so regular builds retain the Pages-compatible `dist` output and unit tests do not start a Worker runtime.

```sh
npx cf auth login
npm run cf:build
npm run deploy
```

The Workers command deploys the verified Cloudflare build output. Authentication and remote deployment are separate from local build verification. The D1 binding defaults to the existing masterprep-study production database; MASTERPREP_D1_ID selects a different database for staging or previews. Local builds do not provision remote resources.

## Adding your lecture materials

Course and lesson types live in `src/content.ts`; lesson presentation is in `src/App.tsx` and interactive diagrams in `src/Illustration.tsx`. Export the relevant presentations and notes from Claude; there is no automatic Claude connection or upload processor.

For each topic, add source references (file name, lecture, page/slide), focused explanations, an appropriate illustration, an interactive exercise, several quiz items with explanations, and recall prompts. Courses support a `lessons` collection; preserve stable lesson IDs so progress remains meaningful. `scripts/import-complex-systems.mjs` transforms the supplied lecture Markdown and quiz JSON into the committed content data, without shipping the personal group-project summary or raw combined export.

D1 stores authenticated progress and notes. Private source-document uploads and R2 storage are not implemented; bundled course material remains shared.

Official references: [Scientific Methods](https://www.hiof.no/english/studies/courses/iio/itk/2026/autumn/iti41020.html), [Complex Systems](https://www.hiof.no/english/studies/courses/iio/itk/2026/autumn/iti41225.html), [Machine Learning](https://www.hiof.no/english/studies/courses/iio/itk/2026/autumn/iti41720.html).

## Sign-in, sync, and course assistant setup

1. Accounts are username + PIN (4–6 digits) and live in the D1 `players` table. There is no email, phone or third-party identity provider, so nothing needs configuring beyond the `DB` binding. Sign-in needs HTTPS because the session cookie is `__Host-` prefixed and Secure.
2. Each account gets a one-time recovery code (12 characters) when it is created. It is shown once and is the only way to reset a forgotten PIN; using it issues a new one.
3. The production D1 database `masterprep-study` is provisioned in Western Europe with ID `3b83e0d6-824c-4596-abd9-9db6a2c6147b`; `0001_study.sql` has been applied and recorded in `d1_migrations`. Workers use this database by default through `DB` in `cloudflare.config.ts`; set `MASTERPREP_D1_ID` to override it with a separate staging/preview database. The `masterprep` Pages production environment is also configured with this database as `DB`; this binding is picked up on the next production deployment. Preview databases remain separate and are not provisioned by this setup. Apply pending tracked migrations with `npm run db:migrate -- <DATABASE_ID>` (add `--local` for local data). Apply the schema before deploying the login build: `0003_players.sql` is additive (new `players` and `app_sessions` tables, the old `auth_sessions` table is untouched), so it is safe to run first and the previous build keeps working until you deploy. Accounts from the old Cloudflare Access sign-in are not migrated: study data was keyed by Access subject, so students start fresh under their new username.
4. Add `ANTHROPIC_API_KEY` as a runtime secret. `AI_MODEL` optionally selects the model; the default matches the existing recall checker. Model access depends on your provider account. Questions, recent conversation, and bundled course material go to Anthropic; personal notes are never included automatically. Both AI routes require sign-in and share a per-user limit of ten requests per minute.
5. Build/deploy through the existing Pages or Workers workflow, then verify with two accounts: sign in, import guest data if desired, edit a note, reload on another device, and confirm the other account cannot see the note. Also check sign-out, expired sessions, and a simultaneous-edit conflict. Avoid sharing the production D1 binding with preview deployments.

`POST /api/auth` handles `register`, `login` and `recover`. Protected API routes require an opaque application session; data queries bind the session's username and ignore client-supplied user IDs. JSON mutations require a matching Origin and a per-session CSRF token sent through the shared API client. Unconfigured services fail closed. There is no authentication bypass for local development: sessions need HTTPS, so use unit tests for authenticated behavior or a deployed preview.

The **Ask MasterPrep** panel supports course questions, alternate explanations, worked examples, and practice prompts. It automatically uses the current course/lesson, has a course selector outside a lesson, keeps follow-up context in tab memory, and offers Stop and Clear conversation. It does not change grades or progress. Source gaps and course caveats are included in its context. The existing recall checker remains available in the recall step.

Cloud saves debounce by 800 ms. In-flight writes are serialized; revision conflicts stop sync and preserve local edits. Download local copy exports the full study JSON. Loading the cloud version first downloads a backup and then replaces the current account view. Reloading recovers unsynced account edits from this browser. Guest data is not automatically merged into accounts. Sign-out reloads into guest data; cached account data remains available for recovery on that browser, so use a private browser session on shared devices.

Display theme remains a browser preference. In-progress quiz answers and unsent recall text are session-only; completed lessons, review scheduling, total attempts, and notebook notes sync. Chat history is tab-only.

References: [Cloudflare configuration](https://developers.cloudflare.com/cf/projects/cloudflare-config/).

## Login security: three layers

This is defense in depth, not multi-factor authentication. A PIN has only 10^4–10^6 values, so the attempt limits below, not the hash, are what stop guessing. The design follows SpillArena's accounts.

1. **Username + PIN:** the PIN is hashed with PBKDF2-SHA-256 (100,000 rounds, per-account random salt) and compared in constant time. Names are case-insensitive and unique; reserved names (admin, masterprep, …) and trivially guessable PINs (0000, 1234, 4321, repeats, straight runs) are rejected server-side. Unknown names and wrong PINs return the same answer, so the form cannot list accounts. PIN attempts are throttled per username (hashed) before any account lookup, so real and unknown names get identical behavior: at most 5 attempts per 15 minutes and 20 per day across all IPs, then the same 429 `locked` answer. Each check is one atomic upsert, so parallel guesses cannot outrun it. Slow guessing is bounded by the daily budget (about 20 guesses a day against 10⁴–10⁶ PINs); an owner who gets locked out can still reset the PIN with the recovery code, which has its own counter and lock. The recovery code (60 bits) is stored only as a salted SHA-256, is single-use, has its own counter and lock (ten failures, one hour), so it still works while PIN attempts are throttled, and a successful recovery ends all existing sessions.
2. **Revocable sessions and authorization:** a successful sign-in rotates a cryptographically random 256-bit application session. Only its SHA-256 hash is stored in D1, and at most the five newest sessions per account are kept. The host-only `__Host-masterprep_session` cookie is Secure, HttpOnly, and SameSite=Lax. Both the cookie and the server session expire 30 days after sign-in. Mutations require the matching Origin and a per-session CSRF header. Logout is a protected POST that deletes the server session. Every data query uses the authenticated username. CSRF and session tokens are never stored in browser persistence, and PIN fields are cleared after every attempt.
3. **Abuse and browser defenses:** D1 counters (keys are hashed, never raw IPs or names) limit `/api/auth` to 20 requests per IP per minute, login and recovery to 10 attempts per username per minute across all IPs (stops distributed guessing), account creation to 10 per IP per day, authenticated API requests to 120 per user per minute, and AI requests to ten per user per minute. Expired counters of every bucket are swept on each limited request, and per-name buckets are only created for valid usernames. Request size and content validation run server-side. Static Pages headers restrict scripts, frames, browser permissions, and transport; account responses are never cached. These controls supplement each other; they do not promise immunity from abuse or compromise. A CAPTCHA (e.g. Cloudflare Turnstile) is not included.

`0002_sessions.sql` adds the session and request-limit tables; `0003_players.sql` adds `players` and `app_sessions` (keyed by username). Preview and production use separate D1 bindings.

Session expiry keeps account recovery data separate from guest data and offers Sign in again; it does not silently copy private notes into guest storage.

Rollback: redeploy the previous build. `players` and `app_sessions` can remain; `auth_sessions` is untouched, so the old Access-based build works unchanged.
