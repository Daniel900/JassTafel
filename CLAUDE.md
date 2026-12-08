# CLAUDE.md – notes for AI sessions on the Jass Tafel

Read `README.md` first: it has the features, the **complete rules as implemented**, development commands,
Docker and CI/CD. This file adds what the README doesn't say: how we work, wording and style decisions,
why some rules are the way they are, and technical pitfalls.

## What this is
A Jass score board (Schieber) for a group of friends with **their own house rules**, used as a home-screen
web app (PWA) on phones lying on the table between the teams. React 19 + TypeScript + Vite, tests with
Vitest + Testing Library. The game state lives only in `localStorage` (no backend). Shipped as a static
nginx Docker image (`ghcr.io/daniel900/jasstafel`).

## Working agreement (follow this)
- Work on branch `claude/jass-tafel-webapp-40zhiq`, starting from the latest `origin/main`.
- Every change goes through a pull request to `main`. **Merge only when the user explicitly says so**
  (usually "create a MR and merge it if the pipeline passes"). If the user says "wait", don't merge.
- GitHub access: use `gh api` (REST). The old GitHub MCP tools are gone and GraphQL / `gh pr …` don't work.
  - Create PR: `gh api repos/Daniel900/JassTafel/pulls -f title=… -f head=claude/jass-tafel-webapp-40zhiq -f base=main -F body=@file.md`
  - CI status: `gh api repos/Daniel900/JassTafel/commits/<sha>/check-runs`
  - Merge: `gh api -X PUT repos/Daniel900/JassTafel/pulls/<n>/merge -f merge_method=merge -f sha=<head sha>`
- After merging, watch the push run on `main` until it finishes (it publishes the image) and report
  the result with the run link. A background loop polling
  `gh api "repos/Daniel900/JassTafel/actions/runs?branch=main&event=push&per_page=1"` works well.
- For visible UI changes: show the user screenshots (Playwright, emulated phone) or a PDF preview first.
  Ask before guessing on rules; the user answers quickly.
- Don't commit preview files (PDFs, screenshots) into the repo.

## Checks before pushing
```bash
npm run typecheck && npm test           # must stay green
npm run check:layout                    # for any CSS/layout change (see scripts/layout-check.cjs)
```
`check:layout` builds the app and checks 15 emulated devices (portrait, with/without safe areas, colour
and black mode, two rows of Meldungen), landscape rotation, and the iPhone home-screen height bug.
It needs Playwright with Chromium (preinstalled in Claude Code cloud sessions).

## Wording and style (user decisions – keep them)
- UI language **German (Swiss usage)**, code, comments, commits and PRs in **English**.
- Use **"Meldung / melden / Meldepunkte"**, never "Weis/Weisen" (the user's own terms). "Steck", "Stich",
  "Match", "Trumpf", "Bauer" (not "Bube"), "Siege", "Jass-Abend".
- Rules screen (`RulesDialog.tsx`): **no bold or italics in running text** – only chapter headings,
  table headers and the small heading "Was ist höher?" are bold. Correct German articles
  (die Meldung, das Fünfblatt, ein Dreiblatt).
- Button names: end screen **"Nächstes Spiel"** (keeps Siege), menu **"Neuer Jass-Abend"** (resets
  everything), **"Letzte Runde rückgängig"** / **"Runde X wiederherstellen"** (both close the menu).
- Card pictures: French (international) deck, corner letters **B** (Bauer) and **D** (Dame) instead of
  J/Q, as on a German Skat deck.
- Black outline mode uses **white** (`--idle-fg: #ffffff`), chosen over grey by the user.

## House rules and why (don't "fix" these back)
The full rules are in the README; these are the non-obvious decisions:
- 157 total = 152 card points + 5 for the last trick. **157 : 0 is not a Match**: the other team won a
  trick without points. A Match (all tricks) is entered with the **Match (257)** button only.
- Meldepunkte need **at least one Stich**, not one card point. So only a Match against a team takes its
  Meldepunkte away; then the other team's Meldungen count (if it has any). Steck always counts.
- Only the team with the highest single Meldung scores (all its Meldungen). Higher points first, then
  Fünfblatt > Vierling, then the higher card; **suit never matters**. Exact tie → the **team with Trumpf**.
- The highest card is **only asked when both teams' highest Meldung is the same kind** (split screen,
  each team on its half, `TieDialog`). It can be postponed, but must be answered before entering points.
- There is **no trump suit selection**: only "which team has Trumpf" matters (badge on the team half).
  Trumpf alternates every round; after "Nächstes Spiel" the **losing team** has Trumpf first.
- Game to **1000**. Winner gets **2 Siege** if the loser has **< 500** points (exactly 500 → 1 Sieg).
  The win is only booked on "Nächstes Spiel", so undo on the end screen removes it again.
- Vierling only for 10, Dame, König, Ass (9s = Vier Nell, Bauern = Vier Buur). No sequences > 5 cards.
- Only Schieber for now; `GameState.mode` exists so a future **Steiger** can reuse the rules.

## Code map
- `src/domain/` – pure rules, fully unit-tested: `cards.ts`, `scoring.ts` (157/257), `melds.ts`
  (comparison, `findMeldTie`, `evaluateMelds`), `game.ts` (reducer: rounds, undo/redo, Trumpf, Siege).
- `src/state/` – `storage.ts` (localStorage + **migrations for older saved games – keep them when the
  state shape changes**), `useGame`, `useWakeLock`, `useIdle` (30 s → black mode), `usePixelShift`,
  `usePortraitLock`.
- `src/components/` – UI. `CardImage.tsx` + `cardDeck.ts` (card pictures), `TieDialog`, `RulesDialog`, …
- `scripts/layout-check.cjs`, `scripts/smoke-test.sh` (Docker image smoke test, used in CI).

## Technical pitfalls (learned the hard way)
- **iPhone home-screen app** reports the viewport without the status bar (~59 pt) on start → a gap at
  the bottom. Fix: `.app-frame` gets the real `screen.height` when `navigator.standalone` (see
  `usePortraitLock.ts`), and `.tafel` fills the frame (`position: absolute; inset: 0`). Don't go back to
  `100dvh` / `position: fixed` on the board.
- Safe areas are CSS variables `--inset-*` on `.app-frame` (swapped when the board is rotated for a
  landscape phone). Left/right insets are padded inside the halves and the round bar.
- Landscape phones: iOS can't lock orientation, so the frame is rotated back by 90° (tablets stay
  landscape). Android home-screen app uses the manifest/`screen.orientation.lock`.
- Team halves use container query units (`cqh`) so they fit short screens; Meldungen chips never shrink
  (two rows visible, more scroll). The "Siege" label has a reserved strip next to the round bar.
- Card pictures (`@letele/playing-cards`, CC0, pinned to 0.1.0) only declare a `module` field → Vite alias
  in `vite.config.ts` and a type declaration in `src/types/`. Only the 32 Skat cards are imported, and
  they're loaded as a separate chunk in the background after start (keeps the main bundle ~80 KB gzip).
- The `latest` image tag is only pushed from the default branch (`main`).
- Headless Chromium refuses the Screen Wake Lock; it can only be verified on a real phone over HTTPS.
