# How it works

## The room

A Three.js scene in `src/scripts/world/`. There are no model files: every object is built from simple shapes, and every label is drawn on a canvas.

| File | What it holds |
| --- | --- |
| `kit.ts` | The look: one toon material (three hard tones, ink-black shadows), plus the modelling helpers |
| `print.ts` | The print shop: covers, patterns, posters. Posters are real renders, screen-printed into five inks |
| `props/stage.ts` | The set: sky, table, TV, plant, posters, the name in big letters |
| `props/things.ts` | Everything on the table, and what each thing does when poked |
| `moves.ts` | The shared animation moves |
| `index.ts` | Camera path, pointer, and the loop |

Scrolling moves the camera along keyframes in `path()`. The TV glass cuts a hole in the canvas, and the live desktop is real HTML behind it, warped to match the glass every frame. When the camera arrives the warp is exactly 1:1, so text stays sharp and everything is clickable.

### Add an object

1. Write a function in `props/things.ts` that returns a `makeProp(...)`. Give it a `poke`, and an `app` if it should open a program.
2. Add it to the `props` list in `world/index.ts`.
3. If it opens something, add it to `tags` in `components/world/World.astro`. If it's a toy, add it to `toys` there, so the keyboard can reach it.

## The desktop

`scripts/os/wm.ts` runs the windows. To add a program:

1. Add it to `src/content/apps.ts`.
2. Write `src/components/apps/MyApp.astro` around `<Window id="my-app">`.
3. Put it in `components/os/Desktop.astro`.
4. If it needs code, call `registerApp('my-app', { start, stop, resize })`.

Anything on the page with `data-open="my-app"` launches it, and `/#my-app` links straight to it.

## Sound

There are no audio files. `audio/songs.ts` holds six songs as data. `audio/instruments.ts` computes each instrument note by note: the guitar is a Karplus-Strong string, the hum is a vowel filter. `audio/engine.ts` plays them through a pretend tape machine with wobble, crackle and rain. Clicks in the room pluck notes from the current chord, and the drum machine's cubes jump on real drum hits.

## Labs

Three.js loads only when a lab is opened. The VFX lab keeps every particle in one instanced buffer: the CPU writes a particle once, when it spawns, and the vertex shader moves it from then on.
