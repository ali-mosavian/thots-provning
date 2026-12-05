# Thots prövning

A math game for grade 4, in Swedish. Six floors of a pyramid, one for each chapter of the textbook. Each chamber teaches the method before it asks for practice.

Play: https://ali-mosavian.github.io/thots-provning/

- Progress and stars are saved in the browser.
- `#3d` opens the first-person view. `?mute` starts without sound. `?fresh` starts without saved progress.

## Run

```bash
python3 serve.py 8791
```

Then open http://localhost:8791/.

## Test

```bash
node test-thot.mjs
```

With the server running, http://localhost:8791/test-gang.html plays the game in the browser and prints `ok` or the failures.

## Layout

- `thot/js/levels/` holds the floors as data: chambers, their lessons and the obstacles on the way.
- `thot/js/math/` makes the problems and `thot/js/game/` runs a chamber.
- `thot/js/engine/` draws the halls and `thot/js/ui/` the tablet, the map and the keys.
