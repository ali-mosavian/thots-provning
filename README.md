# Thots prövning

A math game for grade 4, in Swedish. Six floors of a pyramid, one for each chapter of the textbook. Each chamber teaches the method before it asks for practice.

Play: https://ali-mosavian.github.io/thots-provning/

- Progress and stars are saved in the browser.
- `#3d` opens the first-person view. `?mute` starts without sound. `?fresh` starts without saved progress.

## Run

```bash
npm install
```

```bash
npm run build
```

```bash
npm run serve
```

Then open http://localhost:8791/.

## Check

```bash
npm run check
```

```bash
npm test
```

The browser tests play the game itself. Build them with `npm run build:test`, serve, and open http://localhost:8791/test/. The page prints `ok` or the failures.

## Layout

TypeScript in `src/`, one folder for each layer. A layer only knows the ones below it.

| Folder    | What it holds                                                               |
| --------- | --------------------------------------------------------------------------- |
| `levels/` | The floors as data: chambers, their lessons and the obstacles on the way    |
| `game/`   | The rules: running a chamber's script, tasks, obstacles, progress and stars |
| `ui/`     | The tablet, the pictures, the map and the keys                              |
| `math/`   | The problems: one method for each skill, as pure data                       |
| `engine/` | The clock, input, sound, saving, and the scene that draws the halls         |

`src/main.ts` builds the parts and hands them to each other.

Things that come in kinds are registries: a math method, a picture, an obstacle, a hall, a script command or a floor is a new module and one line where it is registered.

A push to `main` is checked, tested, built and published by `.github/workflows/pages.yml`.
