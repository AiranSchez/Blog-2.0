import { expect, test } from '@playwright/test';

for (const locale of ['es', 'en', 'ja']) {
  test(`${locale} publishes an RSS feed with real articles`, async ({ request }) => {
    const response = await request.get(`/${locale}/blog/feed.xml`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/rss+xml');
    const body = await response.text();
    expect(body).toContain('<rss version="2.0"');
    expect(body).toContain(`https://www.airanschez.com/${locale}/blog/`);
    expect(body.match(/<item>/g)?.length).toBeGreaterThan(5);
  });

  test(`${locale} legal pages use the current shell`, async ({ page }) => {
    for (const path of ['privacy', 'legal', 'accessibility']) {
      const response = await page.goto(`/${locale}/${path}/`);
      expect(response!.status()).toBe(200);
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('.header')).toBeVisible();
      await expect(page.locator('.footer__legal a[href="/${locale}/privacy/"]'.replace('${locale}', locale))).toHaveAttribute('href', `/${locale}/privacy/`);
    }
  });
}

test('theme menu switches system, light, dark and high contrast', async ({ page }) => {
  await page.goto('/es/');
  const menu = page.locator('.header .theme-menu');
  await menu.locator('summary').click();
  await menu.locator('[data-theme-set="contrast"]').click();
  await expect(page.locator('html')).toHaveClass(/contrast/);
  await menu.locator('summary').click();
  await menu.locator('[data-theme-set="dark"]').click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('html')).not.toHaveClass(/contrast/);
  await menu.locator('summary').click();
  await menu.locator('[data-theme-set="auto"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'auto');
});

test('command palette filters destinations and keeps keyboard access', async ({ page }) => {
  await page.goto('/es/');
  await page.keyboard.press('Control+k');
  const palette = page.locator('[data-palette]');
  await expect(palette).toBeVisible();
  await palette.locator('[data-palette-input]').fill('podcast');
  await expect(palette.locator('[data-palette-link]:visible')).toHaveCount(1);
  await expect(palette.locator('[data-palette-link]:visible')).toContainText('Podcast');
  await page.keyboard.press('Escape');
  await expect(palette).toBeHidden();
});

test('home keeps a short profile and leaves capabilities and activity to the CV', async ({ page }) => {
  await page.goto('/es/');
  await expect(page.locator('#sobre-mi')).toBeVisible();
  await expect(page.locator('#sobre-mi aside')).toBeVisible();
  await expect(page.locator('#actividad')).toHaveCount(0);
  await expect(page.locator('.dos-profile-languages li')).toHaveCount(3);
});

test('CV includes capabilities and language sections linked from the index', async ({ page }) => {
  await page.goto('/es/cv/');
  await expect(page.locator('#capacidades')).toBeVisible();
  await expect(page.locator('.dos-cv__index a[href="#capacidades"]')).toBeVisible();
  await expect(page.locator('#capacidades .skills li')).toHaveCount(5);
  await expect(page.locator('#idiomas .language-list li')).toHaveCount(3);
  await expect(page.locator('#idiomas')).toContainText('N4 certificado');
});

for (const locale of ['es', 'en', 'ja']) {
  test(`${locale} CV shows GitHub activity at a readable size from the first week of the year`, async ({ page }) => {
    await page.goto(`/${locale}/cv/`);
    await expect(page.locator('.dos-cv__index a[href="#actividad"]')).toBeVisible();
    await expect(page.locator('#actividad .activity-chart svg')).toBeVisible();
    const calendar = page.locator('#actividad .activity-calendar');
    const sizes = () => calendar.locator('.activity-cell').evaluateAll(cells => cells.map(cell => cell.getBoundingClientRect().width));
    expect(Math.max(...await sizes())).toBeLessThanOrEqual(20);
    // One week of data is the January case; a complete year must keep the same bounds.
    for (const count of [7, 371]) {
      await calendar.evaluate((element, total) => {
        element.replaceChildren(...Array.from({ length: total }, () => {
          const cell = document.createElement('span');
          cell.className = 'activity-cell activity-cell--l2';
          return cell;
        }));
      }, count);
      const widths = await sizes();
      expect(Math.max(...widths), `${count} days`).toBeLessThanOrEqual(20);
      expect(Math.min(...widths), `${count} days`).toBeGreaterThanOrEqual(11);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    }
  });
}

test('the palette reaches GitHub activity on the CV', async ({ page }) => {
  await page.goto('/es/');
  await page.keyboard.press('Control+k');
  await page.locator('[data-palette-input]').fill('github');
  await page.locator('[data-palette-link]:visible').click();
  await expect(page).toHaveURL(/\/es\/cv\/#actividad$/);
  await expect(page.locator('#actividad')).toBeInViewport();
});

test('blog shows reading time, categories and related posts', async ({ page }) => {
  await page.goto('/es/blog/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(page.locator('.index-filter__tab')).toHaveCount(4);
  await expect(page.locator('.article-lead')).toContainText('min de lectura');
  const before = await page.locator('.article-card:visible').count();
  await page.locator('.index-filter__tab').filter({ hasText: 'Datos' }).click();
  await expect(page.locator('.article-card:visible')).not.toHaveCount(before);
  await page.goto('/es/blog/csrf-xss-cors/');
  await expect(page.locator('.related')).toBeVisible();
});

test('a topic on an article opens the filtered index and can be removed', async ({ page }) => {
  await page.goto('/es/blog/csrf-xss-cors/');
  const topic = page.getByRole('list', { name: 'Temas' }).getByRole('link').first();
  await topic.click();
  await expect(page).toHaveURL(/\?tag=/);
  await expect(page.locator('.tag-active')).toBeVisible();
  await expect(page.locator('.article-card').first()).toBeVisible();
  await page.getByRole('button', { name: 'Limpiar filtros' }).click();
  await expect(page.locator('.tag-active')).toHaveCount(0);
  await expect(page.locator('.article-lead')).toBeVisible();
});

test('the blog index turns pages without losing the chronological list', async ({ page }) => {
  await page.goto('/es/blog/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  const initialTitle = await page.locator('.article-lead h2').textContent();
  const pagination = page.getByRole('navigation', { name: 'Paginación' });
  await pagination.getByRole('button', { name: 'Siguiente' }).click();
  await expect(pagination.locator('[aria-current="page"]')).toHaveText('2');
  await expect(page.locator('.dos-blog-results').getByRole('heading', { name: initialTitle! })).toHaveCount(0);
  await pagination.getByRole('button', { name: 'Anterior' }).click();
  await expect(page.locator('.article-lead h2')).toHaveText(initialTitle!);
});

for (const locale of ['es', 'en', 'ja']) {
  test(`${locale} CV keeps both local downloads and the experience visible`, async ({ page, request }) => {
    await page.goto(`/${locale}/cv/`);
    await expect(page.locator('#experiencia ol > li')).toHaveCount(6);
    for (const href of [`/cv/airan-sanchez-cv-${locale}.pdf`, `/cv/airan-sanchez-resume-${locale}.json`]) {
      const link = page.locator(`main a[download][href="${href}"]`);
      await expect(link).toBeVisible();
      expect((await request.get(href)).ok()).toBe(true);
    }
  });
}

test('the podcast archive exposes real episodes in descending date order and opens its player on demand', async ({ page }) => {
  await page.route('https://www.ivoox.com/**', route => route.fulfill({ body: '<title>iVoox test player</title>' }));
  await page.goto('/es/podcast/');
  const dates = await page.locator('main time').evaluateAll(times => times.map(time => time.getAttribute('datetime')));
  expect(dates.length).toBeGreaterThan(8);
  expect(dates).toEqual([...dates].sort().reverse());
  const player = page.locator('[data-episode-modal]');
  await expect(player.locator('iframe')).toHaveCount(0);
  const episode = page.locator('.dos-podcast__archive a[data-episode]').last();
  const url = await episode.getAttribute('href');
  await episode.press('Enter');
  await expect(player.locator('iframe')).toHaveAttribute('src', url!);
  await page.keyboard.press('Escape');
  await expect(player).toBeHidden();
});

test('case gallery opens a lightbox and closes with Escape', async ({ page }) => {
  await page.goto('/es/projects/japonesapp/');
  const gallery = page.locator('.case-gallery a').first();
  await gallery.click();
  const lightbox = page.locator('[data-lightbox]');
  await expect(lightbox).toBeVisible();
  await expect(lightbox.locator('img')).toHaveAttribute('src', '/kinetic/rail-modes.png');
  await page.keyboard.press('Escape');
  await expect(lightbox).toBeHidden();
  await expect(page.locator('[data-share-copy]')).toBeVisible();
});

test('LogLens proof opens the synthetic screenshot in a keyboard-dismissible lightbox', async ({ page }) => {
  await page.goto('/es/projects/loglens/');
  await expect(page.locator('figcaption')).toContainText('55.000 registros sintéticos');
  const proof = page.getByRole('link', { name: /^Ampliar imagen/ });
  await proof.press('Enter');
  const lightbox = page.getByRole('dialog', { name: 'Ampliar imagen' });
  await expect(lightbox).toBeVisible();
  await expect(lightbox.locator('img')).toHaveAttribute('src', '/dos-orillas/loglens-demo.png');
  await page.keyboard.press('Escape');
  await expect(lightbox).toBeHidden();
  await expect(proof).toBeFocused();
});

for (const width of [320, 375, 1280]) {
  test(`new sections fit ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    for (const path of ['/es/', '/es/cv/', '/es/privacy/', '/es/blog/', '/es/blog/csrf-xss-cors/', '/es/podcast/', '/es/projects/japonesapp/']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), path).toBe(false);
    }
  });
}
