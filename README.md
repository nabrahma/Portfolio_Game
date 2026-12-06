# Nabaskar Brahma, game developer

[![CI](https://github.com/nabrahma/Portfolio_Game/actions/workflows/ci.yml/badge.svg)](https://github.com/nabrahma/Portfolio_Game/actions/workflows/ci.yml)

A portfolio you walk into. Scroll to fly a camera around a monochrome, hand-inked 3D desk and into the TV. Inside is a working desktop: playable games, 3D art, Blender tools, an arcade, a shader lab, a VFX lab and a bug hunt. Everything on the desk reacts when you touch it, including a penalty shoot-out against a frog, and it all runs on a lofi soundtrack played live in the browser.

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
  art/          Flat illustrations for the icons, loader and 404
  components/
    world/      The canvas and the words that float over it
    os/         The desktop and its window frame
    apps/       One file per program
  scripts/
    world/      The 3D room: look, props, camera
    os/         Window manager, wallpaper shader
    gl/         Shader lab and VFX lab
    audio/      Instruments, songs and the player
  pages/        The room, the résumé and the 404
tests/          Playwright
docs/           How it works, and how to update it
```

Start with [docs/updating.md](docs/updating.md) to change content, or [docs/how-it-works.md](docs/how-it-works.md) for the interesting parts.

## Credits

Type: Archivo Black, Michroma, Bricolage Grotesque and Modak, all under the SIL Open Font License. The 3D room, icons and music were made for this site. The frog is a fan drawing of Pepe, a character by Matt Furie. The football corner is a fan's: this site isn't connected to FC Barcelona.
