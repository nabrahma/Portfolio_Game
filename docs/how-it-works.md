# How it works

## The room

A Three.js scene in `src/scripts/world/`. There are no model files: every object is built from simple shapes, and every label is drawn on a canvas.

| File | What it holds |
| --- | --- |
| `kit.ts` | The look: one toon material with a halftone dot screen and pen ticks, plus the modelling helpers |
| `ink.ts` | The finishing pass: wobbly ink lines, worn highlights, print grain, room lights |
| `print.ts` | The print shop: every label and cover |
| `props/stage.ts` | The set: wall, table, TV and the name |
| `props/wall.ts` | Posters, the photo string, the football corner, the light switch |
| `props/things.ts` | The main things on the table, most of which open a program |
| `props/toys.ts` | Things to play with: penalties, puzzle cube, dice, record player and more |
| `moves.ts` | The shared animation moves |
| `index.ts` | Camera path, pointer, and the loop |

Scrolling moves the camera along one curve through the stops in `route()`, and the camera trails it on a soft spring. To hang a different render, add its name to the `pics` list in `World.astro` and a line to `POSTERS` in `props/wall.ts`. The TV glass cuts a hole in the canvas, and the live desktop is real HTML behind it, warped to match the glass every frame. When the camera arrives the warp is exactly 1:1, so text stays sharp and everything is clickable.

### Add an object

1. Write a function in `props/things.ts` or `props/toys.ts` that returns a `makeProp(...)`. Give it a `poke`, and an `app` if it should open a program.
2. Add it to the `props` list in `world/index.ts`.
3. If it opens something, add it to `tags` in `components/world/World.astro`. If it's a toy, add it to `toys` there, so the keyboard can reach it.
4. To show it on phones, give it a spot in `TALL` in `world/index.ts`.

## The desktop

`scripts/os/wm.ts` runs the windows. To add a program:

1. Add it to `src/content/apps.ts`.
2. Write `src/components/apps/MyApp.astro` around `<Window id="my-app">`.
3. Put it in `components/os/Desktop.astro`.
4. If it needs code, call `registerApp('my-app', { start, stop, resize })`.

Anything on the page with `data-open="my-app"` launches it, and `/#my-app` links straight to it.

The Arcade's three games are in `scripts/apps/arcade.ts`. Each is one object with `reset`, `step` and `draw`, so adding a fourth means writing one more and adding a button in `Arcade.astro`.

## Sound

There are no audio files. `audio/songs.ts` holds six slow, sad songs as data. `audio/instruments.ts` computes each instrument note by note: the guitar is a Karplus-Strong string, the hum is a vowel filter. `audio/engine.ts` plays them through a pretend tape machine with wobble, crackle and rain. Touching things plays soft piano notes from the current chord, and the sampler's pads glow on real drum hits.

## Labs

Three.js loads only when a lab is opened. The VFX lab keeps every particle in one instanced buffer: the CPU writes a particle once, when it spawns, and the vertex shader moves it from then on.
