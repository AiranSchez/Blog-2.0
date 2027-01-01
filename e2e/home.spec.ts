import { expect, test } from '@playwright/test';

const locales = ['es', 'en', 'ja'] as const;

const headlines = {
  es: 'Soy de Tenerife. Programo desde Tokio.',
  en: 'I’m from Tenerife. I code from Tokyo.',
  ja: 'テネリフェ島出身。東京でコードを書いています。',
};
const sections = ['perfil', 'work', 'escritura', 'escucha', 'sobre-mi', 'trayectoria', 'contact'];

for (const locale of locales) {
  test(`${locale} puts applications, articles and podcast before the supporting sections`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(headlines[locale]);
    await expect(page.locator('.header .wordmark')).toHaveText('Airán Sánchez');
    expect(await page.locator('main section[id]').evaluateAll(elements => elements.map(element => element.id))).toEqual(sections);
    for (const id of [...sections, 'practica', 'testimonio']) {
      await expect(page.locator(`main #${id}`)).toBeVisible();
    }
    await expect(page.locator('#perfil a[href="#contact"]')).toBeVisible();
    await expect(page.locator(`#perfil a[href="/${locale}/cv/"]`)).toBeVisible();
    await expect(page.locator(`footer a[href="/${locale}/podcast/"]`)).toBeVisible();
    await expect(page.locator(`footer a[href="/${locale}/blog/"]`)).toBeVisible();
  });

  test(`${locale} home shows real article links, the paused podcast and experience`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    const articles = page.locator(`#escritura li a[href^="/${locale}/blog/"]`);
    await expect(articles).toHaveCount(3);
    await expect(articles.first()).not.toBeEmpty();
    await expect(page.locator('#escucha h2')).toHaveText('La Techtulia');
    await expect(page.locator('#escucha')).toContainText('21');
    await expect(page.locator(`#escucha a[href="/${locale}/podcast/"]`)).toBeVisible();
    await expect(page.locator('.career li')).toHaveCount(3);
    await expect(page.locator(`#trayectoria a[href="/${locale}/cv/#experiencia"]`)).toContainText('6');
    await expect(page.locator('.career time').first()).not.toBeEmpty();
    await expect(page.locator('[data-testimonial]')).toHaveCount(1);
    await expect(page.locator('main')).not.toContainText('Añade una recomendación');
  });
}

test('home shows two original covers with distinct product and case actions, without video', async ({ page }) => {
  await page.goto('/es/');
  const cards = page.locator('#work article');
  await expect(cards.getByRole('heading')).toHaveText(['LogLens', 'JaponesApp']);
  for (const slug of ['loglens', 'japonesapp']) {
    const card = cards.filter({ has: page.locator(`img[src="/dos-orillas/${slug}.png"]`) });
    await expect(card.getByRole('link')).toHaveCount(3);
    await expect(card.getByRole('heading').getByRole('link')).toHaveAttribute('href', `/es/projects/${slug}/`);
    await expect(card.getByRole('link', { name: /Cómo la hice/ })).toHaveAttribute('href', `/es/projects/${slug}/`);
  }
  await expect(cards.getByRole('link', { name: 'Abrir LogLens' })).toHaveAttribute('href', '/loglens/?lang=es');
  await expect(cards.getByRole('link', { name: 'Abrir JaponesApp' })).toHaveAttribute('href', '/japonesapp/');
  await expect(page.locator('#work video')).toHaveCount(0);
});

test('roles with a description expand in place without moving the CV shortcut', async ({ page }) => {
  await page.goto('/es/');
  const roles = page.locator('#trayectoria .career li');
  await expect(roles.locator('.career__tech')).toHaveCount(3);
  for (const tech of await roles.locator('.career__tech').all()) await expect(tech).toBeVisible();
  for (const toggle of await roles.locator('details').all()) await expect(toggle.locator('.career__context')).not.toBeEmpty();
  const described = roles.locator('details').first();
  await expect(described.locator('.career__context')).toBeHidden();
  await described.locator('summary').press('Enter');
  await expect(described.locator('.career__context')).toBeVisible();
  await expect(page.locator('#trayectoria a[href="/es/cv/#experiencia"]')).toBeVisible();
});

test('the latest episode opens its real player only on request', async ({ page }) => {
  await page.route('https://www.ivoox.com/**', route => route.fulfill({ body: '<title>iVoox test player</title>' }));
  await page.goto('/es/podcast/');
  await expect(page.locator('.dos-podcast__status')).toContainText('En pausa');
  const listen = page.locator('.dos-podcast__latest').getByRole('link', { name: 'Escuchar', exact: true });
  const playerUrl = await listen.getAttribute('href');
  const dialog = page.locator('[data-episode-modal]');
  await expect(dialog.locator('iframe')).toHaveCount(0);
  await listen.press('Enter');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('iframe')).toHaveAttribute('src', playerUrl!);
  await page.keyboard.press('Escape');
  await expect(dialog.locator('iframe')).toHaveCount(0);
  await expect(listen).toBeFocused();
});

test('profile, navigation and case links remain available without scripts', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'dark', viewport: { width: 375, height: 820 } });
  const page = await context.newPage();
  await page.goto('/es/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(headlines.es);
  await expect(page.locator('header nav a[href="/es/projects/"]')).toBeVisible();
  await expect(page.locator('#contact a[href^="mailto:"]')).toBeVisible();
  await expect(page.locator('.dos-train')).toHaveCSS('transform', 'none');
  await expect(page.locator('.dos-landscape > .dos-night')).toHaveCSS('opacity', '1');
  await page.locator('#work a[href="/es/projects/"]').click();
  await page.getByRole('link', { name: 'LogLens', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('LogLens');
  await expect(page.getByRole('link', { name: 'Abrir LogLens' })).toBeVisible();
  await context.close();
});

for (const theme of ['light', 'dark'] as const) {
  for (const width of [320, 375, 414, 768, 1280, 1536]) {
    test(`${theme} kinetic home fits ${width}px in all languages`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
      for (const locale of locales) {
        await page.goto(`/${locale}/`);
        await page.evaluate(() => document.fonts.ready);
        const clipped = await page.locator('main h1, main h2, main h3, .btn, .footer__links a, #contact input:not([type="hidden"]), #contact textarea').evaluateAll(elements => elements.filter(element => {
          const bounds = element.getBoundingClientRect();
          return bounds.left < -1 || bounds.right > innerWidth + 1 || element.scrollWidth > element.clientWidth + 1;
        }).map(element => element.textContent?.trim() || element.id));
        expect(clipped, `${locale} at ${width}`).toEqual([]);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        expect(overflow).toBe(false);
        const covers = await page.locator('#work article img').evaluateAll(elements => elements.map(element => {
          const { x, y } = element.getBoundingClientRect();
          return { x, y };
        }));
        if (width <= 414) expect(covers[1].y).toBeGreaterThan(covers[0].y);
        else expect(covers[1].x).toBeGreaterThan(covers[0].x);
      }
    });
  }
}

test('mobile navigation keeps theme, language and destinations available', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/es/');
  await expect(page.locator('.lang-switch--header')).toBeVisible();
  await page.locator('[data-menu-open]').click();
  await expect(page.locator('.drawer')).toBeVisible();
  await expect(page.locator('.drawer__nav a[href="/es/projects/"]')).toBeVisible();
  await expect(page.locator('.drawer__nav a[href="/es/cv/"]')).toBeVisible();
  await page.locator('.drawer .theme-menu summary').click();
  await page.locator('.drawer [data-theme-set="dark"]').click();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('language switch keeps the home route', async ({ page }) => {
  await page.goto('/es/');
  await page.locator('.lang-switch--header summary').press('Enter');
  await page.locator('.lang-switch--header a[href="/en/"]').click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

for (const theme of ['light', 'dark'] as const) {
  test(`${theme} shared system preserves blog, CV and podcast`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 812 });
      for (const locale of locales) {
        for (const path of ['blog/', 'cv/', 'podcast/']) {
          const response = await page.goto(`/${locale}/${path}`);
          expect(response!.status()).toBe(200);
          await expect(page.locator('main h1')).toHaveCount(1);
          expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
        }
      }
    }
  });
}

test('the train arrives once and keeps its position while the scene changes theme', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 1000 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.goto('/es/');
  const train = page.locator('.dos-train');
  const menu = page.locator('.header .theme-menu');
  const landscape = page.locator('.dos-landscape');

  const start = await train.evaluate((element) => {
    const [animation] = element.getAnimations();
    animation.pause();
    animation.currentTime = 0;
    const x = () => new DOMMatrix(getComputedStyle(element).transform).m41;
    const entrance = x() / element.getBoundingClientRect().width;
    animation.currentTime = 1000;
    return { entrance, travelled: x(), duration: animation.effect?.getTiming().duration, iterations: animation.effect?.getTiming().iterations };
  });
  expect(start.entrance).toBeCloseTo(.47, 2);
  expect(start.travelled).toBeGreaterThan(0);
  expect(start.duration).toBe(3300);
  expect(start.iterations).toBe(1);
  await expect(landscape.locator('.dos-night').first()).toHaveCSS('opacity', '0');

  await menu.locator('summary').click();
  await menu.getByRole('button', { name: 'Oscuro', exact: true }).click();
  await expect(landscape.locator('.dos-night').first()).toHaveCSS('opacity', '1');
  await expect(train.locator('.dos-night')).toHaveCSS('opacity', '1');
  await expect(train.locator('.dos-day')).toHaveCSS('opacity', '0');
  expect(await train.evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).m41)).toBeCloseTo(start.travelled, 2);

  await train.evaluate(async (element) => {
    const [animation] = element.getAnimations();
    animation.play();
    await animation.finished;
  });
  await expect(train).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');

  await menu.locator('summary').click();
  await menu.getByRole('button', { name: 'Claro', exact: true }).click();
  await expect(train.locator('.dos-day')).toHaveCSS('opacity', '1');
  await page.locator('#work').scrollIntoViewIfNeeded();
  await page.setViewportSize({ width: 768, height: 900 });
  expect(await train.evaluate((element) => element.getAnimations().map(animation => animation.playState))).toEqual(['finished']);
  await expect(train).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  expect(await train.evaluate(element => element.getBoundingClientRect().x)).toBe(await landscape.evaluate(element => element.getBoundingClientRect().x));
});

test('automatic, persisted and high-contrast themes select the right final scene without motion', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/es/');
  const root = page.locator('html');
  const train = page.locator('.dos-train');
  const moonlit = page.locator('.dos-landscape > .dos-night');
  const menu = page.locator('.header .theme-menu');

  await expect(root).toHaveAttribute('data-theme', 'auto');
  await expect(moonlit).toHaveCSS('opacity', '1');
  await expect(train).toHaveCSS('transform', 'none');
  await expect(moonlit).toHaveCSS('transition-duration', '0s');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(moonlit).toHaveCSS('opacity', '0');

  await menu.locator('summary').click();
  await menu.getByRole('button', { name: 'Oscuro', exact: true }).click();
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(moonlit).toHaveCSS('opacity', '1');

  await menu.locator('summary').click();
  await menu.getByRole('button', { name: 'Alto contraste', exact: true }).click();
  await expect(root).toHaveClass(/\bcontrast\b/);
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(moonlit).toHaveCSS('opacity', '0');
  await expect(train).toHaveCSS('transform', 'none');
});
