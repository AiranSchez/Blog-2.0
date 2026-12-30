import { test } from 'node:test';
import assert from 'node:assert/strict';
import { testimonialsByLocale, publishedProjects } from '../../src/data/portfolio-content';

for (const locale of ['en', 'es', 'ja'] as const) {
  test(`${locale} recommendation excerpt is literal evidence, not invented praise`, () => {
    const review = testimonialsByLocale[locale].find(item => !item.placeholder)!;
    assert.ok(review.excerpt);
    assert.ok(review.quote.includes(review.excerpt));
    assert.ok(review.excerpt.length < review.quote.length);
  });
  test(`${locale} catalog only exposes published cases in editorial order`, () => {
    assert.deepEqual(publishedProjects(locale).map(({ slug, href }) => [slug, href]), [
      ['loglens', `/${locale}/projects/loglens/`],
      ['japonesapp', `/${locale}/projects/japonesapp/`],
    ]);
  });

  test(`${locale} project actions lead to the local app and real recording`, () => {
    const projects = publishedProjects(locale);
    const loglens = projects.find((project) => project.slug === 'loglens')!;
    const japonesapp = projects.find((project) => project.slug === 'japonesapp')!;
    assert.equal(loglens.primaryHref, `/loglens/?lang=${locale}`);
    assert.equal(japonesapp.primaryHref, `/${locale}/projects/japonesapp/#recording`);
    assert.equal(japonesapp.proof.kind === 'video' && japonesapp.proof.src, '/kinetic/project-showcase.mp4');
  });
}
