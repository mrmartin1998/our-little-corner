# Our Little Corner — Product Requirements Document

**Version:** 1.0  
**Status:** Ready for initial implementation  
**Product type:** Private, mobile-first couples web application  
**Product owner:** Martin  
**Working title:** Our Little Corner (editable)  
**Audience:** Codex / implementation agent

---

## 1. Product vision

Build a small, beautifully designed web app for two people who started as friends and unexpectedly became something more. The first experience is a personal, playful invitation to make the relationship official. Once both people choose to participate, it becomes a shared space for making memories, discovering activities, getting to know each other, and planning time together.

The app begins as a Christmas surprise presented through a QR code or private link. It should remain useful well beyond Christmas. It must feel like something one person lovingly built specifically for the other, not a generic dating app, social network, or project-management dashboard.

**Product promise:** Less time wondering what to do together; more time actually enjoying each other's company.

### Real-world context

- Martin and his partner were friends first; their relationship developed naturally, without formal dates or an official girlfriend invitation.
- Martin plans to ask her out on a proper restaurant date upon returning from holiday.
- They will also celebrate their own Christmas together.
- They want more activities to enjoy together, including at home during cold or rainy weather.
- Martin is a web developer, so creating the app itself is part of the gift.

Do not invent personal memories, messages, dates, photographs, names, private details, or relationship milestones. The owner will supply those later.

## 2. Objectives and scope

### Goals

1. Deliver a memorable, intimate invitation experience that works on a phone.
2. Provide an immediately usable library of games and date ideas, even before many personal memories have been uploaded.
3. Enable both people to contribute equally to their shared space.
4. Make it easy to decide on an activity, plan a date, cook a meal, or save a memory.
5. Keep all personal content private and accessible only to the intended people.
6. Keep the system easy for Martin to maintain and extend.

### Non-goals

- Public profiles, matchmaking, social feeds, messaging platforms, friend discovery, or monetization.
- Relationship scoring, compatibility scores, streak pressure, location tracking, surveillance, or reminders that shame either person.
- AI-generated personal memories or automatic imports from private accounts.
- Native iOS/Android apps, push notifications, complex integrations, or multiplayer infrastructure in the initial release.
- Requiring the recipient to accept the relationship invitation in order to dismiss it or leave the page.

### Success criteria

- The surprise can be configured, rehearsed, and opened smoothly from a QR code on a real mobile device.
- The intended recipient can answer freely, without forced UX or deceptive buttons.
- Both users can privately join the same shared space.
- Both can choose a suitable activity and convert it into a plan in under a minute.
- At least six meaningful game/activity types are available over the initial two releases.
- Users can add a memory, recipe, or bucket-list item without technical knowledge.
- No personal content is exposed to anonymous visitors or unrelated accounts.

## 3. Product principles

- **Playful, not cheesy:** humorous copy, subtle affection, interesting interactions.
- **Personal, not generic:** customizable words, colors, photos, and activities.
- **Useful, not performative:** every major feature helps the couple do or remember something together.
- **Equal participation:** neither person is merely an audience once the shared space is activated.
- **Low friction:** prioritize good defaults, short forms, and large touch targets.
- **Consent and privacy:** no public indexing, hidden analytics, invasive permissions, or pressure to share.

## 4. Users and access model

| Role | Capabilities |
| --- | --- |
| Owner (Martin) | Configure and preview the surprise, manage invitation access, create the private space, and use all shared features. |
| Invited recipient | View the private invitation through its intended link; choose how to respond; accept a separate invitation to join the shared app. |
| Shared-space member | Create and edit shared dates, activities, recipes, and memories; manage their own preferences and content. Both members have equal everyday participation. |
| Anonymous visitor | See only an uninformative private-access screen; never see photos, answers, names, or shared content. |

The initial product supports one couple with a maximum of two member accounts. The data model may support multiple independent spaces later, but do not build public multi-tenant onboarding for this gift.

## 5. Experience A — The invitation

**Priority: P0 (gift launch)**

The invitation is a standalone, story-driven experience. It should not look like a dashboard or require the recipient to register before seeing the surprise.

### 5.1 Owner setup

- Configure a preferred title, recipient display name, intro copy, optional story chapters and images, and the final question.
- Add, reorder, preview, and remove chapters.
- Publish a private, revocable invitation link with a configurable expiration; generate a QR code locally for a physical Christmas card.
- Preview the entire flow, including each response, without recording a real response or activating a shared account.
- Display clearly whether the owner is in draft, preview, or published mode.
- Allow password/PIN protection for the invitation if personal photos or identifiable story details are included. Share the PIN separately; never put it in the URL.
- Do not expose the invitation or story media publicly. A link is a bearer credential: do not include it in analytics, logs, external requests, or open-graph previews.

### 5.2 Recipient journey

| Screen | Purpose | Example placeholder copy |
| --- | --- | --- |
| Welcome | Create curiosity, easy start | “I've been working on a little project…” |
| Our beginning | Describe the beginning of the friendship | “It started with two people becoming friends.” |
| The plot twist | Acknowledge the unexpected development | “And then the requirements changed.” |
| Memories | Show 2–5 owner-supplied photos or notes | Owner-editable captions and dates |
| Funny reveal | Small developer-themed joke | “One feature seems to be missing.” |
| The question | Ask directly and sincerely | “Will you be my girlfriend?” |
| Response | Respect the choice and reveal the app if appropriate | “I made something for us to enjoy together.” |

- Chapters may be skipped if the owner has not supplied material.
- Each chapter has explicit next/back navigation; never auto-advance important text.
- The final question offers meaningful choices: **Yes**, **Let's talk first**, and **Not right now**.
- A “Yes” may trigger subtle confetti and a warm message, with an explicit optional “Explore our app” CTA.
- Other answers show a kind, neutral acknowledgment and a way to leave or revisit; never move the buttons, nag, shame, or force another attempt.
- No answer needs to be transmitted or stored by default. This is a face-to-face gift; preserve the real conversation. Any future response-sharing mechanism must be disclosed and opt-in.
- Joining the shared app is a separate, optional authenticated onboarding step. A click on a reaction button must not create an account or grant access.
- Keep the experience accessible even with animations or images disabled.

### 5.3 Acceptance criteria

- A valid invitation link loads on mobile without an account; invalid, revoked, or expired links reveal no personal information.
- PIN verification, when enabled, is server-enforced and rate-limited.
- A recipient can proceed through all chapters, return to previous chapters, exit, or choose any response.
- Owner preview cannot publish, consume links, create memberships, or store responses.
- No “No” trick, hidden answer tracking, or forced signup.
- Private images require authorized access or a short-lived URL issued after invitation authorization.
- QR code resolves to the current published invitation URL.

## 6. Experience B — The private couples app

### 6.1 Home (P0)

An inviting, lightweight home screen, optimized for quick decisions rather than statistics.

- Shared name, greeting, and optional cover image.
- Prominent **What shall we do?** button opening the date roulette.
- Quick access to games, memories, date ideas, cookbook, and bucket list.
- Next planned date, if one exists.
- Recent memory, if one exists.
- Empty states with one useful action (e.g., “Add our first memory”).
- No decorative counters, relationship ratings, productivity charts, or unnecessary widgets.

### 6.2 Date ideas and roulette (P0)

The app's primary repeat-use feature.

- Shared library of built-in and custom activity ideas.
- Filter by indoor/outdoor/either, free/low/moderate/higher budget, duration, and optional mood (relaxed, playful, adventurous, romantic).
- Display a friendly animated wheel with a manageable set of matching candidates; each eligible candidate must have a fair chance of being selected.
- Respect reduced-motion settings and offer a quick, non-animated pick.
- Show a result with its description and any suggested supplies.
- Actions: **Let's do it**, **Spin again**, **Save for later**, and **Back to ideas**.
- “Let's do it” opens a plan form with the activity prefilled; it must not automatically commit either person to a scheduled event.
- Favorites, enable/disable, edit, and add custom activities. Disable inappropriate or unwanted ideas without deleting starter content.
- If filters return zero matches, explain why and allow clearing filters.
- Do not mock real-time weather; weather preference is user-selected for MVP.

Starter activity seed examples:

| Indoor / home | Going out |
| --- | --- |
| Blind chocolate or snack tasting | Try a new restaurant |
| Indoor picnic and movie | Coffee and a bookstore |
| Cook a recipe neither has tried | Bowling or billiards |
| Blind drawing challenge | Museum or exhibition |
| Build a blanket fort | Evening walk with hot drinks |
| Make homemade pizzas and rate them | Visit a local market |
| Create a shared photo album | Discover a new town |
| Board game or trivia tournament | Indoor climbing or mini golf |
| Exchange playlists privately | Take a cooking class |
| Recreate a favorite childhood meal | Thrift-store outfit challenge |

Starter items are editable suggestions, not claims about local businesses or actual availability.

### 6.3 Games for two (P0 / P1)

Games should work primarily in **pass-the-phone mode** so both people can play together with one device. Use simple, self-contained interactions; no forced account-level answer collection or realtime multiplayer in MVP.

| Game | Rules / UX | Priority |
| --- | --- | --- |
| Would You Rather? | Draw a playful scenario; both choose and discuss. | P0 |
| Get To Know You | Draw a light, funny, or deeper question; optional skip. | P0 |
| How Well Do You Know Me? | One answers a question privately, then the other guesses before the reveal; ephemeral answers and optional local session score. | P0 |
| Who Is More Likely To? | Both pick a person, then discuss; no permanent scoring. | P1 |
| Two Truths and a Lie | One writes three statements; the other guesses the lie. | P1 |
| Mini Challenges | Draw a silly task with clear instructions and optional time limit. | P1 |

Game requirements:
- Categories: funny, light, thoughtful, relationship, childhood, preferences, future dreams.
- Provide at least 15 original starter prompts per P0 game (45 total), with no duplicates.
- Support shuffle, skip, next, end session, and restart without repetition within one deck cycle.
- Do not require answers to intimate or sensitive questions.
- User-supplied prompts are optional in P1; do not generate or retain private answers automatically.
- Copy should invite conversations, not label or diagnose the relationship.

Example prompts:
- “If we had to open a ridiculous business together, what would it be?”
- “What childhood snack would you make me try?”
- “What small gesture makes a normal day better for you?”
- “What would your ideal rainy Sunday look like?”
- “Would you rather let me choose your dinner for a week or your outfits for a week?”
- “What is something you'd love for us to learn together?”

### 6.4 Plans and shared calendar (P0)

- Simple upcoming/past lists; optional month calendar in P1.
- Create a plan with title, optional activity, date/time, location or link, notes, estimated budget, and status (idea, planned, done, cancelled).
- Both members can create and edit plans; show author and last update when helpful.
- Only a deliberately confirmed date/time becomes a scheduled plan.
- Convert a completed plan into an optional memory draft.
- Use timezone-aware timestamps; display in user-local time. All-day plans use standalone calendar dates.
- External calendar export (.ics) may be added in P1 after basic scheduling works; no automatic calendar sync.

### 6.5 Memories / photo book (P0)

- Visually editorial timeline or scrapbook, sorted by memory date with an optional undated section.
- Add title, caption, optional date, one or more photos, and author.
- View full-screen image gallery; group multiple photos under a single memory.
- Edit and delete own entries; allow explicit shared editing with revision metadata. A member can remove their own contributed photos.
- Both can browse the shared album and download their own contributions.
- Handle uploads, errors, orientation, reasonable file size limits, image compression, and loading thumbnails.
- Strip EXIF location metadata before saving/re-serving photos where practicable.
- No public photo links, third-party image analytics, or unapproved photo sourcing.
- No generated filler couple portraits; use attractive illustrated or typographic empty states.
- Seed no personal photos or fictional relationship memories.

### 6.6 Cookbook (P0 basic; P1 enhanced)

- Shared collection of recipes to try, tried recipes, and favorites.
- Recipe fields: title, source link (optional), ingredients, instructions, servings, prep/cook time (optional), notes, image (optional), and status.
- Add and edit recipes manually; show ingredient checklist and a clear cooking view.
- Add recipe as a date idea or attach one to a plan.
- After cooking, optionally add a photo/note and mark as tried.
- P1: servings scaling, meal memories, aggregated shopping list, and personal ratings of recipes only (not each other).
- Do not scrape third-party recipe sites or require an external recipe API.

### 6.7 Bucket list (P0 basic; P1 enhanced)

- Add shared experiences to try, from tiny weekend plans to trips.
- Categories: at home, food, outdoors, travel, learning, and other.
- Status: want to do, planned, done.
- Optional notes and priority.
- Convert an item to a plan and optionally associate a memory upon completion.
- P1: each member can vote or express interest without forced agreement.

### 6.8 Settings and account management (P0)

- Change display name, shared-space name, cover, and accessibility preferences.
- Owner: manage invitation lifecycle and preview.
- Both: sign out, access privacy notes, request/export own and explicitly shared data, leave the shared space.
- Leaving removes that member's ongoing access; do not silently delete the other person's contributions.
- Deletion of private invitation content and own uploads is supported. Shared-space deletion requires a clear confirmation and a documented ownership/retention policy; never add a one-click destructive action without confirmation.
- No location, contacts, camera, or notification permissions unless a specific feature actually requires them.

## 7. Information architecture

Suggested routes (adapt to framework conventions):

| Route | Screen / access |
| --- | --- |
| / | Private entry or authenticated home |
| /invite/[token] | Published invitation, authorized bearer token and optional PIN |
| /join/[token] | Separate authenticated membership invitation |
| /login | Secure account sign-in |
| /app | Home |
| /app/activities | Ideas and filters |
| /app/roulette | Date wheel |
| /app/games | Game selection |
| /app/games/[slug] | Play session |
| /app/plans | Upcoming plans |
| /app/memories | Photo book |
| /app/cookbook | Recipes |
| /app/bucket-list | Things to experience |
| /app/settings | Account and shared preferences |
| /owner/invitation | Owner-only surprise editor and preview |

Mobile navigation: **Home · Dates · Games · Memories · More**. Dates includes ideas, roulette, and plans; More contains cookbook, bucket list, settings. Desktop uses a compact side navigation with equivalent destinations. Keep deep links and back navigation functional.

## 8. Visual direction

The app should feel like a modern private scrapbook with a little humor, not a business dashboard or an exaggerated Valentine's Day template.

- Base palette: warm ivory (#F7F1E8), charcoal (#242622), muted olive (#788875), dusty rose (#C08178), and warm clay (#A36B54). Verify all actual text/background contrasts.
- Typography: elegant serif for story headlines, clear modern sans-serif for controls and body.
- Rounded cards, generous spacing, soft subtle shadows, natural photo framing.
- Large, clear controls and minimal copy. No random heart icons everywhere, neon gradients, decorative counters, or generic SaaS hero sections.
- Invitation: cinematic full-screen chapters, small transitions, light confetti after an affirmative answer only.
- Main app: practical, warm, responsive. Preserve photographic details and support both portrait and landscape images.
- Use a single icon library (e.g., Lucide) and reusable components/tokens. Choose local or bundled fonts to avoid unnecessary third-party requests.
- Accessible defaults: keyboard navigation, visible focus, meaningful labels, accessible modal/dialog behavior, meaningful alt text, reduced motion, WCAG 2.2 AA target.
- Design for a 360px mobile viewport through desktop widths; no horizontal overflow.
- Avoid music or automatic audio; the surprise should work silently.

## 9. Recommended architecture

These are proposed defaults, not mandates to replace an existing suitable repository.

| Layer | Recommendation |
| --- | --- |
| Frontend | Next.js App Router, React, TypeScript (strict) |
| Styling | Tailwind CSS, accessible primitives, custom design tokens |
| Backend | Next.js server-side handlers/actions plus Supabase |
| Persistence | PostgreSQL via Supabase; versioned SQL migrations |
| Authentication | Supabase Auth using a supported email-based sign-in flow; two separately managed accounts |
| Media | Private Supabase Storage bucket, guarded uploads and authorized reads |
| Validation | Shared schemas (e.g., Zod), with server-side validation regardless of client checks |
| Hosting | HTTPS web deployment (e.g., Vercel) with a Supabase project |
| Testing | Vitest or equivalent; Playwright or equivalent for key mobile/auth flows |
| QR | Locally generated QR code; no third-party QR tracking service |

Martin already uses React, TypeScript, PostgreSQL and Supabase; this stack avoids unnecessary infrastructure. Confirm the repository and dependency versions before implementation. Use stable compatible versions rather than assuming specific release numbers.

### Structure

- Domain modules: invitation, membership, activities, games, plans, memories, recipes, bucket list, settings.
- Shared components: app shell, cards, filters, wheel, dialogs, forms, gallery, empty/loading/error states.
- Separate server-only data-access and privileged operations from client code.
- Use repository conventions; if starting fresh, use `src/app`, `src/features`, `src/components`, `src/lib`, `supabase/migrations`, and `tests`.
- Provide `.env.example` with placeholders, local setup instructions, and seed scripts. Do not commit credentials, private links, recipient data, or images.
- Keep the invitation's editable content in the database, not hardcoded in shipped client bundles.

### Data model (logical)

| Entity | Core fields |
| --- | --- |
| profiles | user_id, display_name, avatar_path, preferences |
| spaces | id, name, created_by, cover_path, created_at |
| space_members | space_id, user_id, role, joined_at |
| invitations | id, space_id, purpose (story/join), token_hash, expires_at, revoked_at, pin_hash (optional), status |
| invitation_chapters | id, invitation_id, sort_order, type, title, body, media_path, updated_at |
| activities | id, space_id, title, description, setting, budget_band, duration_minutes, mood, enabled, created_by |
| activity_favorites | activity_id, user_id |
| plans | id, space_id, activity_id?, recipe_id?, title, scheduled_at?, all_day_date?, location?, notes, budget_estimate?, status, created_by, updated_at |
| memories | id, space_id, plan_id?, title, caption, memory_date?, created_by, updated_at |
| memory_media | id, memory_id, storage_path, alt_text?, sort_order, uploaded_by |
| recipes | id, space_id, title, source_url?, servings?, steps, prep_minutes?, cook_minutes?, notes, status, image_path?, created_by |
| recipe_ingredients | id, recipe_id, name, quantity_text, sort_order |
| bucket_items | id, space_id, title, category, notes, priority?, status, plan_id?, created_by |
| game_prompts | id, space_id? (null for shared generic seeds), game_type, category, prompt_text, enabled |

UUID identifiers, foreign keys, explicit deletion rules, creation/update timestamps, and indexes for membership, space scope, planned dates and memory dates. Use database constraints for membership limits and uniqueness; validate invitation redemption atomically. Game session answers stay ephemeral by default. Generic seed content must contain no personal information.

## 10. Privacy and security requirements

- Require authenticated membership for all shared-space operations, including direct API/database requests.
- Enable and test row-level security on every user-scoped table and storage object; use membership checks for reads and appropriate per-author/owner controls for modifications.
- Deny-by-default access for unauthenticated or unrelated accounts.
- A separate, cryptographically random, hashed, expiring membership invite must be bound to the intended space and consumed atomically after authentication. Restrict redemption to the intended recipient's verified email if configured.
- Story invite authorization is separate from authentication and membership; exchange a valid link for a short-lived, protected invitation session where feasible. Restrict storage access to the matching story or shared space.
- Do not leak credentials in logs, referrers, URL previews, metadata, or client bundles; use noindex and appropriate no-referrer/cache policies as additional safeguards, not authentication.
- Rate-limit token/PIN checks, sign-in-sensitive routes, uploads, and invitation creation/redemption.
- Validate uploads (type and size), avoid executable content, and keep storage private.
- Escape user content; avoid raw untrusted HTML. Validate external URLs and prevent arbitrary server-side URL fetching.
- Prefer no analytics. Operational error logging must redact personal content and secrets.
- Document data export/deletion, account recovery, membership removal, and cleanup of orphaned media.
- Never ask Codex to upload real photos or personal details to a public demo or repository.

## 11. Implementation roadmap

### Milestone 0 — Foundation
- Inspect existing repository and preserve applicable conventions.
- Initialize project, design tokens, responsive shell, environments, migrations, auth, space membership, storage policies, seed data, and baseline tests.
- Implement two test identities and unrelated identity using synthetic data only.

### Milestone 1 — Christmas surprise (first shippable slice)
- Story editor, preview, publication/revocation, private link/PIN, chapter renderer, question and response branches, QR export.
- Separate join flow and a functional authenticated home.
- Rehearse invitation and acceptance on a phone.
- Run privacy/access tests before real images are inserted.

### Milestone 2 — Everyday couples app (gift MVP)
- Activities, filtered roulette and favorites.
- Three P0 games with seeded prompts.
- Basic plans, photo book, cookbook, and bucket list.
- Forms, permissions, empty/error/loading states, and mobile polish.
- Complete E2E tests; prepare deployment instructions and owner setup checklist.

### Milestone 3 — Enhancements (post-Christmas)
- Additional three games, custom prompt decks, calendar view, richer cookbook and shopping list, optional mutual interest on ideas.
- Optional PWA installability and offline support for nonsensitive static assets only; do not cache private photos or responses unintentionally.
- Consider English/Spanish localization after confirming the couple's language preference.
- Optional shared theme choices and anniversary milestones only after both want them.

Keep milestone 1 releasable independently. If time is limited, prioritize a reliable private invitation and a useful date wheel/games over partially implemented secondary sections. Hide unfinished navigation rather than shipping broken buttons or fake functionality.

## 12. Acceptance test matrix

| Test | Expected outcome |
| --- | --- |
| Anonymous direct URL to /app and API | Access denied, no private data in response |
| Unrelated authenticated account | Cannot access even guessed space IDs or storage paths |
| Expired or revoked story link | Neutral error, no story content |
| Preview each question branch | All work; zero live membership or response side effects |
| Membership redemption twice or by concurrent requests | Only authorized successful redemption; no third member |
| Member signs in on second device | Same shared plans, activities and memories load |
| Roulette with only indoor/free filter | Every possible result matches both filters |
| Roulette with no eligible ideas | Clear empty state and reset option |
| Game play, skip, restart, exit | Valid flow; private answers not retained after session |
| Create/edit/done plan and convert to memory | Changes persist and link correctly |
| Photo upload valid/invalid files | Valid accepted; invalid rejected; private read enforced |
| Cookbook and bucket list CRUD | Records persist; membership scope enforced |
| Leave space / revoke invitation | Previous access is blocked appropriately |
| 360px, 390px, tablet, desktop | Responsive layout; no clipping or horizontal overflow |
| Keyboard/reduced-motion usage | Entire essential experience remains operable |

### Release definition of done
- Relevant lint, type check, unit, integration, and E2E tests pass.
- Production build succeeds and migrations can be applied from scratch.
- Authentication and storage permissions verified using separate accounts and direct negative tests.
- Every visible primary button performs its stated action; no dead-end demo interactions.
- No committed secrets, private media, fake personal data, or identifying default copy.
- README includes local setup, environment variables, migration/seed steps, build/test commands, deployment and rollback, backup/export and owner rehearsal instructions.
- Real-device check completed or explicitly listed as pending for Martin.

## 13. Owner checklist before giving the gift

- [ ] Choose the app name and preferred language.
- [ ] Add her name only if desired.
- [ ] Write the real story chapters in your own words.
- [ ] Select photographs appropriate to share with her.
- [ ] Customize final question and response messages.
- [ ] Add a few actual date experiences and inside-joke prompts.
- [ ] Create accounts / secure intended-recipient join link and confirm private access policies.
- [ ] Deploy with HTTPS; verify email sign-in and invite expiration.
- [ ] Preview the entire invitation with a test link.
- [ ] Try the QR code on a second phone using a fresh browser session.
- [ ] Print or place the QR code in a handwritten Christmas card; share any PIN separately.
- [ ] Be present and let the invitation lead naturally to a real conversation.

## 14. Open product decisions

These are intentionally not invented; the implementation should use reversible defaults and owner-editable content.

- Final app name, personal copy, dates, photos, and inside jokes.
- Language: English, Spanish, or bilingual.
- Whether to present the invitation during the restaurant date or private Christmas celebration. Default assumption is the Christmas surprise, but the timing is Martin's choice.
- Preferred hosting/domain and sign-in email addresses.
- Whether both people want a shared photo archive and the exact shared-content deletion/export arrangement.
- Whether the first gift launch needs all P0 everyday modules or should release the surprise slice first.

## 15. Instructions to Codex

Treat this document as the product brief. First inspect the repository, report existing stack and conflicts, then create a short implementation plan mapped to the milestones. Start with the smallest shippable, secure vertical slice (private invitation → optional authenticated join → app home), followed by the everyday MVP.

Make assumptions explicit, keep user-configurable content out of source, and preserve existing work. Do not introduce paid dependencies, change production infrastructure, make a private repository public, or deploy personal content without Martin's approval. Implement actual working features rather than static mockups; when configuration or assets are missing, use clearly marked placeholders in owner-only setup and sensible empty states for the recipient.

Use synthetic data for development, migration tests, and screenshots. Test access isolation before uploading personal media. At the end of each milestone, summarize changed files, migration/setup steps, executed tests and results, unfinished items, and any privacy or product decisions requiring Martin's input.

---

**The spirit of the product:** It started as a little surprise. It should become a place for the two of us to create more stories together.
