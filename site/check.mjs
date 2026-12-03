import { readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
for (const match of html.matchAll(/href="#([^"\s]+)"/g))
  assert.ok(html.includes(`id="${match[1]}"`), `Missing anchor ${match[1]}`);
assert.ok(html.includes('synthetic'));
console.log('Portfolio anchors and publication/provenance checks passed');

for (const match of html.matchAll(/href="(\/projects\/[^"?#]+)"/g))
  await access(
    new URL('./public' + match[1] + (match[1].endsWith('/') ? 'index.html' : ''), import.meta.url),
  );
assert.equal(
  (html.match(/class="project-links"/g) ?? []).length,
  4,
  'Every project needs project/source links',
);

// Keep each recruiter path reachable, with the matching PDF and the other role one click away.
const roles = [
  ['/software-engineering/', '/downloads/Cody-Jones-Developer-Resume.pdf'],
  ['/data-reporting/', '/downloads/Cody-Jones-Reporting-Resume.pdf'],
];
for (const [route, resume] of roles) {
  assert.ok(html.includes(`href="${route}"`), `Homepage must link to ${route}`);
  const roleHtml = await readFile(new URL(`./public${route}index.html`, import.meta.url), 'utf8');
  assert.ok(roleHtml.includes(`href="${resume}"`), `${route} must link to its résumé`);
  const pdf = await readFile(new URL(`./public${resume}`, import.meta.url));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-', `${resume} must be a PDF`);
}
console.log('Verified both role pages and their matching résumé PDFs');
