# Contributing

Thanks for helping improve BlockCraft. Bug reports, gameplay feedback and
small, focused pull requests are welcome.

## How the project is laid out

- `blockcraft.html` — the whole game (single file, Three.js from CDN,
  chunk meshing in Web Workers). Keep it single-file: no build step.
- `tests/worker-recovery.test.js` — worker-failure recovery tests.

## Before submitting

```bash
npm test
```

Then open `blockcraft.html` in a desktop browser and actually play for a
minute: spawn, break/place blocks, open the inventory (`E`), and check the
FPS counter. Note your browser and OS in the pull request.

## Pull requests

Explain the problem and the expected behaviour. For gameplay changes,
describe what a player notices. Avoid unrelated reformatting of the big
HTML file — it makes review (and rebasing) painful.
