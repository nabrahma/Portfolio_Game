// Lists everything the site presents as finished that is still marked `done: false`.
// Run it before you send the link to anyone: npm run claims
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../src/content/${f}`, import.meta.url), 'utf8');
const open = [];
for (const m of read('skills.ts').matchAll(/name: '([^']+)', proof: '((?:[^'\\]|\\.)*)', done: false/g)) open.push(['skill', m[1], m[2]]);
for (const chunk of read('games.ts').split('slug: ').slice(1)) {
  if (/done: false/.test(chunk)) open.push(['game', chunk.match(/title: '([^']+)'/)[1], 'The whole entry: code, tech art and QA points.']);
}
for (const [kind, name, proof] of open) console.log(`[ ] ${kind.padEnd(5)} ${name.padEnd(26)} ${proof}`);
console.log(open.length ? `\n${open.length} claims to finish before you apply.` : 'Every claim on the site is true. Go apply.');
