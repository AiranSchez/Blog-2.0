import { test, expect } from '@playwright/test';
import legacy from '../src/data/blog-legacy-routes.json' with { type: 'json' };

test('every historical URL redirects once to its canonical article', async ({ request }) => {
  for (const route of legacy) {
    if (route.oldPath === route.newPath) continue;
    const response = await request.get(encodeURI(route.oldPath), { maxRedirects: 0 });
    expect(response.status(), route.oldPath).toBe(301);
    expect(new URL(response.headers().location, response.url()).pathname).toBe(route.newPath);
    const canonical = await request.get(route.newPath, { maxRedirects: 0 });
    expect(canonical.status(), route.newPath).toBe(200);
  }
});

for (const locale of ['en', 'es', 'ja']) {
  test(`${locale} canonical article retains comments and valid language links`, async ({ page }) => {
    const article = legacy.find(route => route.newPath.startsWith(`/${locale}/`) && route.newPath.includes('csrf'))!;
    let requestedKey: string | null = null;
    await page.route('**/api/comments?*', route => {
      requestedKey = new URL(route.request().url()).searchParams.get('slug');
      return route.fulfill({ json: { comments: [], total: 0 } });
    });
    await page.goto(article.newPath);
    await expect.poll(() => requestedKey).toBe(article.commentKey);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://www.airanschez.com${article.newPath}`);
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(3);
    for (const lang of ['en', 'es', 'ja']) {
      const link = page.locator(`.lang-switch--header a[hreflang="${lang}"]`);
      const href = await link.getAttribute('href');
      expect(legacy.some(route => route.newPath === href)).toBeTruthy();
      await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveAttribute('href', `https://www.airanschez.com${href}`);
    }
  });

  test(`${locale} archive links only to canonical articles`, async ({ page, request }) => {
    await page.goto(`/${locale}/blog/`);
    const links = (await page.locator('main a[href*="/blog/"]').evaluateAll(anchors =>
      anchors.map(a => a.getAttribute('href')).filter((href): href is string => typeof href === 'string' && /\/blog\/[^/]+\/$/.test(href)),
    )) as string[];
    expect(links.length).toBeGreaterThan(0);
    for (const href of new Set(links)) {
      expect(href).toMatch(new RegExp(`^/${locale}/blog/[^/]+/$`));
      const response = await request.get(href, { maxRedirects: 0 });
      expect(response.status(), href).toBe(200);
      expect(await response.text(), href).toContain(`rel="canonical" href="https://www.airanschez.com${href}"`);
    }
  });

  test(`${locale} Ishinomaki article has translations and attributed photos`, async ({ page }) => {
    const path = `/${locale}/blog/panda-line-ishinomaki/`;
    await page.goto(path);
    await expect(page.locator('h1.article-title')).not.toBeEmpty();
    for (const lang of ['en', 'es', 'ja']) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveAttribute('href', `https://www.airanschez.com/${lang}/blog/panda-line-ishinomaki/`);
    }
    for (const name of ['ishinomaki-hiyoriyama', 'panda-bambu']) {
      const image = page.locator(`img[src$="/${name}.webp"]`);
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(element => element instanceof HTMLImageElement && element.complete && element.naturalWidth > 0)).toBe(true);
    }
    await expect(page.locator('.article-body a[href="https://creativecommons.org/licenses/by-sa/4.0/"]')).toBeVisible();
    await expect(page.locator('.article-body a[href="https://creativecommons.org/licenses/by/2.0/"]')).toBeVisible();
  });
}
