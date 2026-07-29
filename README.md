# Pour It — Color Sort Puzzle 🧪

A bite-sized, addictive color-sorting puzzle. Pour liquid between tubes until every color is sorted into its own tube. One self-contained HTML file — no build step, no dependencies, works offline.

**▶️ Play:** https://audunhedstein.github.io/pour-it/

## Features

- **Infinite procedurally generated levels** — every level is verified solvable by a built-in solver before you ever see it, so you can never get stuck on an impossible board
- **Daily Challenge** — one fixed puzzle per day, the same for everyone, separate from your main progress
- **Daily streak** — consecutive days completed, with an honest reset if you miss a day
- **Perfect streak** — consecutive 3-star clears
- **14 achievements** across progression, skill and streaks
- **6 unlockable themes** — a new color palette every 5 levels cleared
- **Auto-saved progress** — close it mid-commute, pick up where you left off
- Undo & reset always available; no lives, no timers, no paywalls

## Running it

Open `index.html` in any browser. That's the whole install.

## Deploying with GitHub Pages

Settings → Pages → Source: **Deploy from a branch** → Branch: **main**, folder: **/ (root)** → Save.
Your URL appears at the top of that page after a minute or two.

## How the level generator works

Naively shuffling by simulating pours in reverse doesn't work — reverse pours can only relocate whole same-color blocks, never interleave two colors in one tube, so every "shuffled" board comes out already solved.

Instead the generator deals all color segments randomly into tubes, then runs a greedy best-first search (guided by an "excess color groups" heuristic) to confirm a solution exists. If a deal turns out to be unsolvable it's discarded and re-dealt. Many small fast attempts beat one large search, and a wall-clock cap keeps worst-case generation time bounded on slower phones.

Difficulty ramps via color count rather than by removing empty tubes — with only one empty tube most random deals are mathematically unsolvable, which would break the "always solvable" guarantee.

## Tech

Vanilla HTML, CSS and JavaScript in a single file. No framework, no bundler, no external runtime dependencies.

## License

MIT — see [LICENSE](LICENSE).
