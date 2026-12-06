# Updating the site

Everything you will normally change is in `src/content/`.

| To change | Edit |
| --- | --- |
| Name, email, links, availability | `site.ts` |
| A game | `games.ts`, with screenshots in `src/assets/games/` |
| A tool or add-on | `tools.ts` |
| A 3D render | Drop it in `3d for protfolio/`, add it to `scripts/import-assets.mjs`, run `npm run assets`, then add a line to `renders.ts` |
| A skill | `skills.ts` |
| Experience on the résumé | `resume.ts` |

## Work that isn't finished yet

The site was built ahead of the learning plan, so it describes some skills and one project as done before they are. Each of those has `done: false` in `skills.ts` or `games.ts`.

1. Finish the work.
2. Change `done` to `true`.
3. Check the wording still matches what you made.

`npm run claims` prints what's left. To publish an honest version at any point, set `PUBLIC_ONLY_DONE=true` in your host's environment and rebuild: unfinished items disappear from the site and the résumé.

Interviewers open these and ask about them, so get the list to zero, or switch the flag on, before you send the link to a studio.

### When Dealer of Numbers is ready

In `games.ts`, add screenshots as `src/assets/games/dealer-of-numbers-1.webp` and so on, then set `cover`, `shots`, `link`, and `embed` if there's a web build. The embed number is in the itch.io page source, after `html-classic.itch.zone/html/`.

## Publishing

1. At [vercel.com/new](https://vercel.com/new), import `nabrahma/Portfolio_Game`.
2. Press **Deploy**. `vercel.json` already holds the settings, and the site finds its own address.

After that, every push to `main` goes live by itself. To hide unfinished work, add `PUBLIC_ONLY_DONE` = `true` under Settings, Environment Variables, then redeploy.

Any static host works too: run `npm run build`, serve `dist/`, and set `SITE_URL`.
