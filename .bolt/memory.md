# Project memory

## Product intent & audience

- Web app "Dementia Care Brain Games" for people living with dementia (plus their caregivers/supporters).
- Core features: 8 games, profile dashboard with progress tracking, support resources section, scientific research documentation.
- Auth is optional, not a gate: anonymous visitors can play all games immediately; sign-in unlocks only private features (progress dashboard, saved progress).
- Game roster (all with real, distinct gameplay): Picture Pair Match (memory card flip, 2/4/6 pairs), Gentle Word Search (tap pictured word's letters in order, 3–7 letters), Color & Shape Sequence (watch pattern, rebuild it, 2–6 shapes), Everyday Category Sort (sort items into 2–4 baskets), Spot the Different Tile (odd-one-out in 4/9/16 grids), Familiar Phrase Builder (tap word tiles in order), Number Path Order (tap 1–5/1–10/1–15 ascending), Daily Routine Sequencer (order daily steps).

## Brand personality & voice

- Name applied consistently across header, footer, profile, research section, and browser tab title.
- Tone inferred: warm, accessible, trustworthy — blends playfulness with clinical credibility.

## Visual design & UX direction

- Built with Vite + React, Tailwind CSS, lucide-react icons, `@/` path alias (global instructions live in `.bolt/prompt`).
- Game library cards each carry distinct theme artwork matching their content (animals, word tiles, geometric shapes, household objects, patterns, phrases, numbers, daily routines).
- Games play inside a large in-page square play box (the old popup-panel pattern was removed). Box embeds the game's artwork so play mode stays visually connected to its library card, overlaid with title and level indicator.
- Per-game shared UI: live stats bar (correct answers, attempts, hints), gentle sound effects, spoken instructions/hints, encouraging feedback animations, completion screen with round score.
- Three difficulty levels per game; touch-friendly choices and progress indicators throughout.
- Emphasis on readability and simplicity; compact layout keeps site name legible in header/footer.
- Auth flow: dedicated sign-in/registration screen; small loading animation during auth/state loads; sign-out control in header.
- Anonymous mode hides (rather than disables) private facilities: progress dashboard and saved-progress UI removed from navigation; games, support, and research remain fully available.
- When Supabase connection is unavailable: app runs in "guest mode" — sign-in option tucked away/hidden, games fully playable, round scores shown on screen for the session only.

## Decisions, constraints & rationale

- Game artwork is the source of truth for each game's visuals, reused from library card into the play box for continuity.
- Generic multiple-choice game engine replaced with bespoke gameplay per game; generic card artwork was replaced with game-specific visuals.
- Each game uses three difficulty levels (the previous shared 30-level board approach was superseded); leftover color helper from the old game set was removed as dead code.
- Auth architecture: private per-account progress table; legacy shared demo progress preserved untouched. All progress reads/writes scoped to the signed-in account.
- Anonymous users must not trigger protected-data requests (no fetches to progress endpoints when signed out).
- Signing out explicitly closes the sign-in panel to prevent auto-reopening.
- Completed rounds auto-save to the signed-in player's account progress.
- The name entered at registration is shown throughout the profile experience (not just the email handle).
- App must not crash on startup when Supabase env vars (e.g. `.env` missing) are absent: connection is detected at runtime and the app degrades gracefully to guest mode; sign-in and saved progress auto-restore when the connection is active.
- Supabase database tables exist; in preview sessions the connection keys may be missing from the environment — this is an environment issue, not a schema issue.
- Avoid dependency additions for UI themes/icons unless necessary (per `.bolt/prompt`).

## Open questions & assumptions

- Assumed dashboard, resources, and research docs remain scaffolded; their design details are not yet in memory.
- Unconfirmed: dementia-specific accessibility requirements; whether spoken instructions cover all languages/voice quality needs.
- Unconfirmed: whether anonymous progress should persist locally (e.g. localStorage) or be discarded; currently anonymous play leaves no trace (session-only in guest mode).
- No password-reset or account-recovery flow discussed yet.
- Unclear whether anonymous users should be prompted to sign in after an engagement threshold.
- Unconfirmed: whether difficulty levels should also carry distinct themes/artwork per level, and whether sounds (Web Audio vs. files) need tuning.