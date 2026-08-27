# LITR — Color Sort Puzzle

LITR is a quick colour-sorting game from Heddun. Pour colours between tubes until every colour is collected in its own tube.

The game was previously called **Pour It**. The old public address is kept only as a technical fallback while the Heddun address is the primary home:

- Primary: <https://litr.heddun.no/>
- Technical fallback: <https://pour-it.vercel.app/>

## What is included

- Endless, procedurally generated levels that are checked for solvability
- One daily challenge
- Daily and perfect streaks
- 14 achievements
- Six unlockable colour themes
- Local progress storage
- Installable PWA with an offline app shell
- Undo and reset, with no lives, timer or paywall

## Run locally

Serve the repository root with any static web server. Opening the file directly is enough for the core game, but a local server is required to test the service worker and installability.

## Verify

Run:

```text
npm test
```

The verification checks the public identity, canonical address, PWA files, icons and inline JavaScript syntax.

## Technical notes

The game is plain HTML, CSS and JavaScript with no runtime dependencies. The internal storage prefix remains `pourit:` so existing progress on a reused origin is not discarded by the rebrand.

## License

MIT — see [LICENSE](LICENSE).
