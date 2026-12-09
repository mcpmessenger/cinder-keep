# Cinder Keep

A HeroQuest-style dungeon crawler in a single HTML file — 4 heroes, dice movement, room-by-room exploration, popup battles. No build step, no dependencies: open `Cinder_Keep.html` in a browser and play.

- `Cinder_Keep.html` — the whole game (art is embedded as data URIs; the file is ~26 MB — do not rewrite or truncate the embedded assets, edit around them)
- `CHANGELOG.md` — version history; the version string lives in the file (`const VERSION`)
- `playtest/` — jsdom/node-canvas probes and render harnesses used to verify each version

Quests: I. The Goblin Cellar · II. The Ashen Crypt · III. The Keep
