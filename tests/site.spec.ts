import { expect, test as base, type Page } from '@playwright/test';

// Every test fails if the page logs an error.
const test = base.extend<{ clean: void }>({
  clean: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await use();
    expect(errors).toEqual([]);
  }, { auto: true }],
});

const boot = async (page: Page, path = '/') => {
  await page.goto(path);
  await page.waitForFunction(() => getComputedStyle(document.getElementById('boot')!).visibility === 'hidden');
};
const stepIn = async (page: Page) => {
  await page.locator('#enter').click();
  await page.waitForSelector('body.inside');
};
const apps = ['about', 'games', 'renders', 'tools', 'shaders', 'vfx', 'skills', 'bugs', 'music', 'mail'];

test.describe('the room', () => {
  test('monitor turns on by itself @phone', async ({ page }) => {
    await boot(page);
    await expect(page.locator('.led')).toHaveAttribute('fill', '#6ccb3f');
    await expect(page.locator('h1')).toHaveText('Nabaskar Brahma');
  });

  test('every object reacts, and finding all of them unlocks the achievement', async ({ page }) => {
    await boot(page);
    const toys = page.locator('#scene .toy');
    const n = await toys.count();
    expect(n).toBeGreaterThanOrEqual(18);
    for (let i = 0; i < n; i++) await toys.nth(i).dispatchEvent('click');
    await expect(page.locator('[data-found]')).toHaveText(String(n));
    await expect(page.locator('.toast', { hasText: '100% completion' })).toBeVisible();
  });

  test('a real mouse click reaches the cat, and so does the keyboard', async ({ page }) => {
    await boot(page);
    const box = (await page.locator('[data-toy=cat] .cathead').boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.locator('#tip')).toHaveText('Meow.');
    await page.locator('[data-toy=cat]').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#tip')).toHaveText('Pet count: 2');
  });

  test('first click starts the music, and it makes sound', async ({ page }) => {
    await boot(page);
    await page.locator('[data-toy=pot]').dispatchEvent('click');
    await page.mouse.click(720, 20);
    await expect(page.locator('body')).toHaveClass(/playing/);
    await expect.poll(() => page.evaluate(() => {
      const a = (window as any).__audio.analyser, d = new Uint8Array(128);
      a.getByteFrequencyData(d);
      return Math.max(...d);
    }), { timeout: 8000 }).toBeGreaterThan(40);
    await page.locator('#p-head [data-sound]').click();
    await expect(page.locator('body')).not.toHaveClass(/playing/);
  });
});

test.describe('the desktop', () => {
  test('scrolling enters the monitor and opens the player card', async ({ page }) => {
    await boot(page);
    await page.mouse.move(720, 400);
    for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 200); await page.waitForTimeout(40); }
    await page.waitForSelector('body.inside');
    await expect(page.locator('#win-about')).toBeVisible();
    await page.locator('#step-out').click();
    await page.waitForSelector('body:not(.inside)');
  });

  test('every program opens from its icon and closes', async ({ page }) => {
    await boot(page);
    await stepIn(page);
    await page.locator('#win-about [data-close]').click();
    for (const id of apps) {
      await page.locator(`.icon[data-open=${id}]`).click();
      const win = page.locator(`#win-${id}`);
      await expect(win).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await win.locator('[data-close]').click();
      await expect(win).toBeHidden();
    }
  });

  test('a link with a hash goes straight to that program @phone', async ({ page }) => {
    await page.goto('/#games');
    await expect(page.locator('#win-games')).toBeVisible();
    await expect(page.locator('#gp-customer-service')).toBeVisible();
  });

  test('windows can be dragged and stacked', async ({ page }) => {
    await page.goto('/#mail');
    const win = page.locator('#win-mail');
    await expect(win).toBeVisible();
    await page.waitForTimeout(900);
    const a = (await win.boundingBox())!;
    await page.mouse.move(a.x + 200, a.y + 20);
    await page.mouse.down();
    await page.mouse.move(a.x + 120, a.y + 80, { steps: 5 });
    await page.mouse.up();
    const b = (await win.boundingBox())!;
    expect(Math.round(b.x - a.x)).toBe(-80);
    expect(Math.round(b.y - a.y)).toBe(60);
  });

  test('bug hunt files all seven reports', async ({ page }) => {
    await page.goto('/#bugs');
    await expect(page.locator('#win-bugs')).toBeVisible();
    const bugs = page.locator('#bug-scene [data-bug]');
    for (let i = 0; i < (await bugs.count()); i++) await bugs.nth(i).dispatchEvent('click');
    await expect(page.locator('#bug-count')).toHaveText('All filed. Build rejected.');
    await expect(page.locator('.report:visible')).toHaveCount(7);
  });

  test('both labs draw something', async ({ page }) => {
    for (const id of ['shaders', 'vfx']) {
      await page.goto('about:blank');
      await page.goto(`/#${id}`);
      await expect(page.locator(`[data-lab=${id}] canvas`)).toBeVisible({ timeout: 20_000 });
      const list = page.locator(id === 'shaders' ? '#sh-list button' : '#vfx-list button');
      for (let i = 0; i < (await list.count()); i++) { await list.nth(i).click(); await page.waitForTimeout(250); }
    }
  });

  test('render viewer opens, moves and closes', async ({ page }) => {
    await page.goto('/#renders');
    await page.locator('[data-render="0"]').click();
    await expect(page.locator('#vtitle')).toContainText('1 / 19');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#vtitle')).toContainText('2 / 19');
    await page.keyboard.press('Escape');
    await expect(page.locator('#viewer')).toBeHidden();
    await expect(page.locator('#win-renders')).toBeVisible();
  });
});

test.describe('layout', () => {
  test('nothing overflows sideways @phone', async ({ page }) => {
    for (const path of ['/', '/resume', '/404']) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });

  test('on a phone a window fills the screen @phone', async ({ page, isMobile }) => {
    test.skip(!isMobile);
    await page.goto('/#tools');
    await expect.poll(async () => Math.round((await page.locator('#win-tools').boundingBox())?.width ?? 0)).toBe(page.viewportSize()!.width);
  });

  test('reduced motion still works', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await boot(page);
    await stepIn(page);
    await expect(page.locator('#win-about')).toBeVisible();
  });

  test('the résumé has every game and a real email', async ({ page }) => {
    await page.goto('/resume');
    for (const t of ['Customer Service', 'Hold The Line', 'No Way Out', 'RealWorn']) await expect(page.locator('main')).toContainText(t);
    await expect(page.locator('a[href^=mailto]')).toBeVisible();
  });
});

test('playing a game swaps the screenshot for the game', async ({ page }) => {
  await page.route(/itch\.io|itch\.zone/, (r) => r.fulfill({ contentType: 'text/html', body: '<h1>game</h1>' }));
  await page.goto('/#games');
  await page.locator('#gp-customer-service [data-play]').click();
  await expect(page.frameLocator('#gp-customer-service iframe').locator('h1')).toBeVisible();
  await expect(page.locator('#gp-customer-service [data-big]')).toBeHidden();
  await page.locator('#win-games [data-close]').click();
  await expect(page.locator('#win-games iframe')).toHaveCount(0);
});
