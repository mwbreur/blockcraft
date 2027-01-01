# BlockCraft — Infinite Voxel Sandbox

A single-file Minecraft-like voxel game built with **Three.js**: infinite
procedural terrain, day/night cycles, mob AI, crafting, and building —
all in one HTML file, no build step and nothing to install.

## Play

**Play online:** <https://mwbreur.github.io/blockcraft/> — the GitHub
Pages build of this repo (if that link 404s, Pages has not been enabled
yet; see issue #4 — use the download below, it is the same game).

Or play from a download:

1. Download `blockcraft.html` (or clone this repo).
2. Open it in a modern desktop browser.
3. Click **Play** to lock the mouse and start.

Good to know before you start:

- **Internet required:** Three.js is loaded from a CDN
  (`unpkg.com/three@0.160.0`), so the game does not run fully offline yet.
- **Desktop keyboard + mouse:** there are no touch controls.
- **Your world autosaves:** edits, inventory, position, health and time
  of day are saved to your browser's `localStorage` every 15 seconds (and
  when you pause or close the tab), so reloading picks up where you left
  off. A small "Saved ✓" indicator confirms each save. Saves are per
  browser and per address — the downloaded file and the Pages version keep
  separate worlds. To start over, use **New world / reset save** on the
  start/pause screen. Opening the game with an explicit `?seed=` starts
  that seed without touching your saved world.
- A WebGL-capable browser is required; render distance (4–14 chunks) can
  be lowered on the start screen if the frame rate suffers.

## Features

- **Infinite Chunk Generation** — Procedural terrain using simplex noise
- **Full Crafting System** — 2x2 and 3x3 crafting tables
- **Day/Night Cycle** — Dynamic sky and lighting
- **Mobs** — Passive (cows, pigs, chickens) and hostile (zombies, skeletons)
- **Building & Mining** — Break and place blocks
- **Health & Hunger** — Survival mechanics with hearts and food
- **HUD** — Hearts, hotbar, FPS counter, biome info
- **Inventory Management** — Full inventory grid with drag-and-drop
- **Audio** — Procedural sound effects

## Controls

| Key | Action |
|-----|--------|
| Mouse | Look around (click to lock) |
| WASD | Move |
| Space | Jump (hold in water to swim up) |
| Shift / Ctrl | Sprint (hold Shift, or tap Ctrl while moving) |
| Left Click | Hold to break block / attack |
| Right Click | Place block / use crafting table / eat |
| E | Inventory & crafting |
| 1-9 / Wheel | Hotbar slots |
| Esc | Pause |
| F1 | Toggle debug info |

## Tech Stack

- **Three.js** (via CDN module)
- **Vanilla JavaScript** (ES6+), chunk meshing in Web Workers
- **Procedural Audio** (Web Audio API)

## Debug Hooks

Press `F1` to toggle debug info, or access `window.__game` for live inspection.

## Testing

Run the worker-failure recovery and save-format test suites:

```bash
npm test
```

Or directly:

```bash
node tests/worker-recovery.test.js
node tests/save.test.js
```

The worker tests verify that when Web Workers fail, pending chunks are re-queued and in-flight meshed chunks are marked for rebuild on the main thread, so the game doesn't leave chunks permanently stuck after a worker crash. The save tests extract the shipped save-format code from `blockcraft.html` and verify the serialise/restore round-trip plus corrupt/outdated-save fallback.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

---

Built by [mwbreur](https://github.com/mwbreur)

## Support

BlockCraft is a hobby project and free to use. If you enjoy it and would like to chip in towards development time and hosting, you can [donate via PayPal](https://paypal.me/MichielBreur) — entirely optional, and much appreciated.

## Security

Please see [SECURITY.md](SECURITY.md) for private vulnerability reporting and safe-testing guidance.

## License

[MIT](./LICENSE)
