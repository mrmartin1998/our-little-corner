# Our Little Corner

A private, mobile-first space for two people. The first slice builds the personal invitation, private owner setup, and the separate optional path into the shared app.

## First slice

- A private invitation editor with draft saving, preview, reorderable chapters, and separate response copy.
- A public bearer link that stores only a token hash, can expire or be revoked, and can require a separate PIN.
- A gentle invitation flow with **Yes**, **Let’s talk first**, and **Not right now**. Responses live only in browser state and are never submitted.
- A separate, single-use membership invitation with optional verified-email matching.
- Email magic-link sign-in, a two-member limit, a private app shell, and a Supabase migration with row-level security and private storage policies.
- No personal relationship copy or photographs are included. Replace the bracketed starter copy yourself before publishing.

The date planner, games, memories, recipes, and shared list have their database foundation and seed content, but their interactive screens are a later milestone.

## Local setup

Use a fresh Supabase project for local development. This repository does not contain project credentials, and this migration is intended for a fresh database.

1. Copy `.env.example` to `.env.local`.
2. In your Supabase project, copy the Project URL, publishable key, and server-only secret key into `.env.local`:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   SUPABASE_SECRET_KEY=your-secret-key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

   Keep `SUPABASE_SECRET_KEY` server-only. Never add a `NEXT_PUBLIC_` prefix to it or commit `.env.local`.

3. In the Supabase SQL Editor, run [`supabase/migrations/202612240001_core.sql`](supabase/migrations/202612240001_core.sql) once against the fresh project. It creates the tables and policies, private image bucket, invitation functions, and starter activity/game content.
4. In **Authentication → URL Configuration**, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to the redirect URL allow list.
5. In **Authentication → Email Templates**, configure the **Magic Link** template to send the token hash to this app’s callback:

   ```html
   <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=magiclink">Sign in to Our Little Corner</a>
   ```

   Configure **Invite user** similarly, using `type=invite`:

   ```html
   <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=invite">Accept your invitation</a>
   ```

   These links are verified by the server callback before a session is created. The app supplies `/auth/callback` as the redirect URL for both email flows.

6. Add the owner’s email as the first user in **Authentication → Users**. The app has no public sign-up form. After the owner signs in, the first visit to the owner workshop creates the one shared space. The second account is created only through the owner’s separate join invitation.
7. Install packages and run the local app:

   ```powershell
   npm.cmd install
   npm.cmd run dev
   ```

   Open `http://localhost:3000` on a phone-sized viewport or a desktop browser.

The repository can render setup guidance without Supabase values, but sign-in, invitations, and saved drafts require the project setup above. Supabase’s built-in email sender is suitable for trying the flow; configure a mail provider in Supabase before relying on delivery for a real invitation.

## Clickable mockup

With `npm.cmd run dev` running, open `http://localhost:3000/preview` (or use **Explore the clickable mockup** on the entry page). This development-only route skips sign-in and the invitation. It contains the home, date ideas and roulette, pass-the-phone games, story notes, cookbook, and adventure list. Mock interactions stay in page state, with favorites held only for the current browser tab. Production builds return a not-found page for these preview routes.

The mockup uses generic activity and recipe suggestions. It does not contain invented relationship memories or personal photos. Anything typed into the story, recipe, or planning forms is temporary preview content and is not sent to a server.

## Invitation flow

1. The owner signs in, names the shared space, and writes the story in `/owner/invitation`.
2. Preview the story and all three responses. Preview does not create links or save a response.
3. Save a draft, then publish when ready. Publishing creates a random link, replaces an earlier published story link, and displays the raw link once. An optional PIN is stored as a password hash.
4. The recipient can open the story without an account. Their response is not sent or saved.
5. If both people want the shared app, the owner creates a separate join link. The recipient verifies an email address before the one-time invitation can add membership.

## Product direction

The next build slices are the mobile-first shared home and activity/date ideas, followed by pass-the-phone games, shared plans, memories, recipes, and the couple’s list. Each module should use the existing membership checks and private storage rules rather than introduce public access.

## Privacy notes

- Public routes never return story copy until a short-lived invitation session is established.
- Raw story and join tokens are shown to the owner once; the database stores SHA-256 token hashes.
- The invitation answer is not sent to the server.
- Shared tables use row-level security; membership is limited to two accounts; the image bucket is private.
- The app is private by default and has not been deployed.
