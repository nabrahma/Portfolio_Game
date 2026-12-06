# How it works

## The room

`src/art/` draws each object as SVG in one shared space, 2000 by 1080. Every layer has a distance `d`; the monitor glass sits at 1000.

Scrolling moves a camera forward by `c`. A layer at distance `d` grows by `d / (d - c)`, which is ordinary perspective, so near things rush past and the sky barely moves. `scripts/room/camera.ts` does this with one transform per layer and no 3D engine.

The desktop is real HTML at full window size, scaled down to sit on the glass. When the camera arrives its scale reaches exactly 1, so text stays sharp and everything is clickable.

### Add an object

1. Return a `Layer` from a file in `src/art/`, wrapping the part people touch in `toy('my-id', 'What a screen reader says', svg)`.
2. Add it to the paint order in `src/art/index.ts`.
3. Add a `my-id` reaction in `scripts/room/toys.ts`.

The achievement counter picks it up by itself.

## The desktop

`scripts/os/wm.ts` runs the windows. To add a program:

1. Add it to `src/content/apps.ts`.
2. Write `src/components/apps/MyApp.astro` around `<Window id="my-app">`.
3. Put it in `components/os/Desktop.astro`.
4. If it needs code, call `registerApp('my-app', { start, stop, resize })`.

Anything on the page with `data-open="my-app"` launches it, and `/#my-app` links straight to it.

## Sound

There are no audio files. `audio/songs.ts` holds chords, melodies and drum patterns as data, and `audio/engine.ts` schedules them on a synth. Clicks in the room play notes from the current chord, so they stay in key.

## Labs

Three.js loads only when a lab is opened. The VFX lab keeps every particle in one instanced buffer: the CPU writes a particle once, when it spawns, and the vertex shader moves it from then on.
