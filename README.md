# Jass Tafel

A digital Jass Tafel (score board) for the **Schieber**, built for our own house rules.
It runs as a web app on a mobile phone. You can add it to the home screen as a PWA.
The whole game state lives **only in the browser** (localStorage), so a page reload keeps the current game.

## Features

- Split screen: each team has its own half. By default the top half is rotated 180° so the phone can lie between the teams (you can turn this off in the menu).
- **Melden** with card images: one tap adds the meld (Meldung). The highest card is only asked when it matters: if both teams' highest meld is of the same kind (e.g. both a Dreiblatt), a split screen appears and each team picks its highest card on its own half. It can be postponed with "Später", but must be answered before the points are entered: tapping "Punkte" brings the question back first, and the points screen opens by itself once both teams have chosen.
- **Punkte**: one team enters its card points and the other team's points are calculated automatically. Melds are added according to the rules when the round is confirmed.
- **Trumpf indicator**: shows which team has Trumpf (chose trump) this round. It switches sides after every round, and you can tap it to correct it. The trump suit itself isn't entered: you count the card points yourself, and only the team with Trumpf matters for the rules.
- **Target 1000**: each side shows how many points are still missing. As soon as a team reaches 1000, the winner is shown.
- **Win counter ("Siege")** per team for the whole Jass evening. The winner of a game gets 1 win, or **2 wins** if the other team has fewer than 500 points.
  - End screen **"Nächstes Spiel"**: books the win and starts the next game. The win counter is kept, and the losing team has Trumpf first in the new game.
  - Menu **"Neuer Jass-Abend"**: starts completely fresh. Points and win counter are reset.
- Round counter, history, team names, and **undo / redo** of rounds in the menu ("Letzte Runde rückgängig" / "Runde X wiederherstellen", several steps; a new round or change clears the redo list).
- **Regeln & Anleitung** in the menu: the complete rules and how to use the Tafel, in German.
- **Screen stays on** while the app is open (Screen Wake Lock API). This needs HTTPS and a browser with support (Chrome/Android, Safari on iOS 16.4+; as a home-screen app on iOS 18.4+).
- **Always portrait on phones:** the home-screen app asks for portrait (Android honours this). Where the orientation can't be locked (e.g. iPhone), a phone held in landscape shows the board rotated back, so it stays exactly the same relative to the phone. Tablets may use landscape.
- **OLED protection**: after 30 s without a tap (and no dialog open) the board switches to a black outline mode (black background, thin white lines and text). All buttons keep working, and any tap brings the colours back. The whole board also shifts by a few pixels every minute (±3 px, ±6 px in outline mode). The outline colour is the CSS variable `--idle-fg` in `src/styles.css`.

## Rules (as implemented)

**Cards:** a Skat deck from 7 to Ass, with no jokers.

| Card   | Normal | Trump |
| ------ | -----: | ----: |
| 7, 8   | 0      | 0     |
| 9      | 0      | 14    |
| 10     | 10     | 10    |
| Bauer  | 2      | 20    |
| Dame   | 3      | 3     |
| König  | 4      | 4     |
| Ass    | 11     | 11    |

The cards add up to 152 points, and the last trick adds 5, so a round is worth **157** points.
The other team's points are always 157 minus the entered value, so 157 : 0 is possible if the other team only won tricks without points.
If one team won **all tricks**, tap the **Match** preset next to the input field to give that team **257** points; the other team gets 0.

**Melden**

| Meld                  | Points | Asked on a tie |
| --------------------- | -----: | -------------- |
| Dreiblatt             | 20     | highest card   |
| Vierblatt             | 50     | highest card   |
| Fünfblatt             | 100    | highest card   |
| Vierling (10/D/K/A)   | 100    | card type      |
| Vier Nell (all 9s)    | 150    | –              |
| Vier Buur (all Bauern)| 200    | –              |
| Steck (D+K trump)     | 20     | –              |

- Only the team with the **highest single meld** gets its melds counted (all of them), and only if that team won at least one trick (Stich) – a trick without points is enough. So a team gets no Meldepunkte only if the other team made a Match.
- If that team won **no** trick (Match of the other team), the **other team** gets its melds counted instead (if it has any).
- Melds are compared by points first. When the points are equal, Fünfblatt beats Vierling. After that, the higher card wins. The suit never matters: if two melds are exactly equal, the **team with Trumpf** (the team that chose trump this round) wins.
- **Steck** always counts, even if the team made no points.
- Sequences longer than five cards are not handled.

**End of game:** the first team to reach **1000** points wins. If both teams pass 1000 in the same round, the higher total wins; on an exact tie, the team with Trumpf in that round wins.

The rules are in `src/domain/` (`cards.ts`, `scoring.ts`, `melds.ts`, `game.ts`). The game has a `mode` field (`'schieber'`), so a future **Steiger** can reuse the same rules.

## Development

```bash
npm install
npm run dev        # dev server on http://localhost:5173
npm test           # unit + component tests (Vitest, Testing Library)
npm run typecheck
npm run build      # production build into dist/
npm run check:layout  # builds, then checks on 15 emulated phones/tablets that nothing is cut off (needs Playwright + Chromium)
```

Notes for AI coding sessions (workflow, wording decisions, pitfalls) are in [`CLAUDE.md`](CLAUDE.md).

## Docker

```bash
docker build -t jasstafel .
docker run -p 8080:8080 jasstafel
scripts/smoke-test.sh jasstafel   # checks a running container end to end
```

The image is a static build served by an unprivileged nginx on port **8080**. It includes a `/healthz` endpoint and works with a read-only root filesystem.

### On your server (docker compose)

```bash
curl -O https://raw.githubusercontent.com/daniel900/jasstafel/main/docker-compose.yml
docker compose up -d
```

Optional: create a `.env` file (see `.env.example`) to change the image or port.
No database or other service is needed, because all data stays on the phone.
Put the app behind your reverse proxy (Traefik, Caddy, nginx, …) with HTTPS so it can be installed as a PWA.

> If the GHCR package is private, run `docker login ghcr.io` on the server first, or make the package public in the GitHub package settings.

## CI/CD pipeline (`.github/workflows/ci-cd.yml`)

1. **test**: `npm ci`, typecheck, tests and build (on every push and PR).
2. **docker**: builds the image, runs the smoke test against it, and on `main` or a `v*` tag pushes a multi-arch image (amd64/arm64) to `ghcr.io/daniel900/jasstafel` with the tags `latest`, `sha-…` and the semver version.
3. **deploy** (optional): connects to your server over SSH and runs `docker compose pull && docker compose up -d`.
   To turn it on:
   - Repository variable `DEPLOY_ENABLED=true`
   - Secrets `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_PATH` (the folder that contains `docker-compose.yml`), and optionally `DEPLOY_PORT`
   - An environment called `production`. You can add a manual approval step there if you like.

   If you don't want to use SSH, you can run [Watchtower](https://containrrr.dev/watchtower/) on the server to pull `:latest` automatically instead.

## Credits

Card pictures: French (international) deck by Adrian Kennard (https://www.me.uk/cards/), public domain (CC0 1.0), via the npm package [`@letele/playing-cards`](https://github.com/letele/playing-cards). The corner letters of Bube and Dame are redrawn as **B** (Bauer) and **D** (Dame) as on a German Skat deck. Only the 32 Skat cards are bundled, loaded in the background after the app starts.
