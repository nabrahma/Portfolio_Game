# Nabaskar Brahma, game developer

[![CI](https://github.com/nabrahma/Portfolio_Game/actions/workflows/ci.yml/badge.svg)](https://github.com/nabrahma/Portfolio_Game/actions/workflows/ci.yml)

A portfolio you walk into. The monitor in an illustrated room turns on, scrolling flies the camera through the glass, and inside is a working desktop: playable games, 3D art, Blender tools, a shader lab, a VFX lab and a bug hunt. Everything in the room reacts when you touch it.

**Built with** Astro, TypeScript, GSAP, Lenis, Three.js, WebGL 2 and the Web Audio API.

## Run it

```sh
npm install
npm run dev       # http://localhost:4321
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks, then builds the static site into `dist/` |
| `npm test` | Runs the Playwright suite against the build |
| `npm run claims` | Lists what the site says is finished but isn't yet |
| `npm run assets` | Converts new renders from `3d for protfolio/` |
| `npm run og` | Retakes the share image (needs `npm run dev` running) |

## Where things are

```
src/
  content/      All the words and data. Edit these to update the site.
  art/          The room. Every object is SVG drawn by code.
  components/
    room/       The poster frame and the room
    os/         The desktop and its window frame
    apps/       One file per program
  scripts/
    room/       Camera, toys, achievements
    os/         Window manager, wallpaper shader
    gl/         Shader lab and VFX lab (Three.js)
    audio/      The synth, sequencer and songs
  pages/        The room, the résumé and the 404
tests/          Playwright
docs/           How it works, and how to update it
```

Start with [docs/updating.md](docs/updating.md) to change content, or [docs/how-it-works.md](docs/how-it-works.md) for the interesting parts.

## Credits

Type: Dela Gothic One, Michroma, Bricolage Grotesque, Gochi Hand and Modak, all under the SIL Open Font License. The room illustration, icons and music were made for this site.
