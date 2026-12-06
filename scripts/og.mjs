// Takes the share image (public/og.jpg) from the running site. Start `npm run dev` first, then: npm run og
import { chromium } from '@playwright/test';
const b = await chromium.launch({ channel: 'chromium' });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto('http://localhost:4321/');
await p.waitForTimeout(8000);
await p.addStyleTag({ content: '.hud-tags, .hello, .hud-top nav { display: none !important }' });
await p.waitForTimeout(300);
await p.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 });
await b.close();
