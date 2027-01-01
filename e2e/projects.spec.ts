import { expect, test } from '@playwright/test';

const locales = ['es', 'en', 'ja'] as const;

for (const locale of locales) {
  test(`${locale} connects home, catalogue and the JaponesApp recording`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    await page.locator(`#work a[href="/${locale}/projects/"]`).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/projects/$`));
    await expect(page.locator('main article h2')).toHaveText(['LogLens', 'JaponesApp']);
    await page.getByRole('link', { name: 'JaponesApp', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/projects/japonesapp/$`));
    await page.locator('main a[href="#recording"]').click();
    await expect(page).toHaveURL(/#recording$/);
    await expect(page.getByRole('heading', { name: 'JaponesApp', exact: true })).toBeVisible();
    const video = page.locator('video');
    await expect(video).toHaveAttribute('controls', '');
    await expect(video).toHaveAttribute('preload', 'metadata');
    await expect(video).not.toHaveAttribute('autoplay');
    await expect(video.locator('source')).toHaveAttribute('src', '/kinetic/project-showcase.mp4');
    await page.locator('main a[href="/' + locale + '/projects/"]').first().click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/projects/`));
    await expect(page.locator('main article h2')).toHaveText(['LogLens', 'JaponesApp']);
  });

  test(`${locale} opens LogLens in the portfolio language and analyzes locally`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    await page.locator(`#work a[href="/${locale}/projects/"]`).click();
    await page.getByRole('link', { name: 'LogLens', exact: true }).click();
    await expect(page.locator('main h1')).toHaveText('LogLens');
    await expect(page.locator('main a[href="https://github.com/AiranSchez/loglens"]')).toBeVisible();
    const wasm = page.waitForResponse(response => response.url().endsWith('.wasm'));
    await page.locator(`main a[href="/loglens/?lang=${locale}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/loglens/\\?lang=${locale}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    expect((await wasm).headers()['content-type']).toContain('application/wasm');
    await expect(page.locator('#file')).toBeEnabled();
    await page.locator('#file').setInputFiles({
      name: 'synthetic-release.log', mimeType: 'text/plain',
      buffer: Buffer.from('2026-01-01T10:00:00Z ERROR [api] Synthetic release test'),
    });
    await expect(page.locator('#results')).toBeVisible();
    await expect(page.locator('.diagnosis-stats dd')).toHaveText(['1', '1', '0', '0']);
  });

  test(`${locale} presents the actual project without a quiz`, async ({ page }) => {
    await page.goto(`/${locale}/projects/japonesapp/`);
    await expect(page.locator('[data-kanji-challenge], #experiment')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(/miniquiz|browser experiment|ウェブ実験/);
    await expect(page.locator('main a[href="#recording"]')).toBeVisible();
    await page.locator('main a[href="/japonesapp/"]').click();
    await expect(page.locator('#home-title')).toBeVisible();
  });
}

test('the project remains readable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/es/projects/japonesapp/');
  await expect(page.getByRole('heading', { name: 'JaponesApp', exact: true })).toBeVisible();
  await expect(page.locator('video')).toBeVisible();
  await expect(page.locator('[data-kanji-challenge]')).toHaveCount(0);
  await context.close();
});

test('media is local, has a poster, and plays only on request', async ({ page, request }) => {
  await page.goto('/es/projects/japonesapp/');
  const video = page.locator('video');
  await expect(video).toHaveAttribute('poster', '/kinetic/project-showcase-poster.png');
  const response = await request.get('/kinetic/project-showcase.mp4');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('video/mp4');
  expect((await response.body()).byteLength).toBeLessThan(1_000_000);
  const poster = await request.get('/kinetic/project-showcase-poster.png');
  expect(poster.status()).toBe(200);
  expect(poster.headers()['content-type']).toContain('image/png');
  expect(await video.evaluate((element: HTMLVideoElement) => element.paused)).toBe(true);
  await video.evaluate((element: HTMLVideoElement) => element.play());
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0);
  await video.evaluate((element: HTMLVideoElement) => element.pause());
});

for (const path of ['projects/', 'projects/japonesapp/', 'projects/loglens/']) {
  test(`${path} keeps its alternates and page when switching language`, async ({ page }) => {
    await page.goto(`/es/${path}`);
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(3);
    for (const locale of locales) {
      const link = page.locator(`.lang-switch--header a[hreflang="${locale}"]`);
      await expect(link).toHaveAttribute('href', `/${locale}/${path}`);
    }
    await page.locator('.lang-switch--header summary').click();
    await page.locator('.lang-switch--header a[hreflang="ja"]').click();
    await expect(page).toHaveURL(`/ja/${path}`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  });
}

for (const width of [320, 375, 414, 768, 1280, 1536]) {
  test(`new project surfaces fit ${width}px in every language`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const locale of locales) {
      for (const path of ['projects/', 'projects/japonesapp/', 'projects/loglens/']) {
        await page.goto(`/${locale}/${path}`);
        const overflowing = await page.locator('.dos-catalogue, .dos-catalogue__row, .dos-case, .dos-proof, .footer').evaluateAll(elements => elements.filter(element => {
          const bounds = element.getBoundingClientRect();
          return bounds.left < -1 || bounds.right > window.innerWidth + 1 || element.scrollWidth > element.clientWidth + 1;
        }).map(element => element.className));
        expect(overflowing, `${locale}/${path} at ${width}px`).toEqual([]);
      }
    }
  });
}

test('the case video link opens the recording anchor without autoplay', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/es/projects/japonesapp/');
  await page.getByRole('link', { name: 'Ver vídeo' }).click();
  await expect(page).toHaveURL('/es/projects/japonesapp/#recording');
  await expect(page.locator('#recording video')).toBeInViewport();
  expect(await page.locator('#recording video').evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
});
