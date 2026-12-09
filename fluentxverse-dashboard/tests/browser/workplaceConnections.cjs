const { chromium, expect } = require('playwright/test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs/promises');
const base = process.env.ADMIN_TEST_URL || 'http://127.0.0.1:5175';
const repo = path.resolve(__dirname, '../../..');
const source = execFileSync('bun', ['-e',
  "import{buildConnectionMaterials}from'./fluentxverse-server/content/workplace-connections/build';console.log(JSON.stringify(buildConnectionMaterials()))"
], { cwd: repo, encoding: 'utf8' });

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  await fs.mkdir(path.join(repo, 'output/workplace-connections/dashboard-verification'), { recursive: true });
  try {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({ viewport: { width, height: 1000 } });
      const lessons = JSON.parse(source).map(lesson => ({ ...lesson, updatedAt: '2026-11-27T00:00:00.000Z' }));
      const errors = [];
      let writes = 0, failSave = false, conflict = false;
      await context.route(/^(https:\/\/api\.fluentxverse\.(com|xyz)|http:\/\/(localhost|127\.0\.0\.1):8765)\//, async route => {
        const request = route.request(), url = new URL(request.url());
        const headers = { 'access-control-allow-origin': base, 'access-control-allow-credentials': 'true', 'access-control-allow-methods': 'GET,PATCH,OPTIONS', 'access-control-allow-headers': 'Content-Type,Authorization' };
        const reply = (json, status = 200) => route.fulfill({ json, status, headers });
        if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
        if (url.pathname === '/admin/me') return reply({ success: true, user: { userId: 'wc-test', username: 'Editor', role: 'superadmin' } });
        if (url.pathname === '/lesson-materials/course/workplace-connections') return reply({ success: true, lessons });
        if (request.method() === 'PATCH' && url.pathname.endsWith('/header')) {
          assert(url.pathname.includes('/wc-'), 'Only Workplace Connections fixtures may be saved');
          if (failSave) return reply({ success: false, error: 'Save unavailable' }, 503);
          if (conflict) return reply({ success: false, error: 'This lesson changed since you opened it. Reload it before saving.' }, 409);
          const lesson = lessons.find(item => url.pathname.includes('/' + item.id + '/'));
          const { expectedUpdatedAt, ...body } = request.postDataJSON();
          assert.equal(expectedUpdatedAt, lesson.updatedAt);
          Object.assign(lesson, body, { updatedAt: new Date().toISOString() });
          writes++;
          return reply({ success: true, lesson });
        }
        return reply({ success: true, data: [], lessons: [], tutors: [], notifications: [], permissions: [] });
      });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + '/lesson-material-maker');
      await page.getByRole('heading', { name: 'Workplace Connections', exact: true }).click();
      await expect(page).toHaveURL(base + '/workplace-connections');
      await expect(page.locator('tbody tr')).toHaveCount(12);
      await page.getByRole('button', { name: 'Intermediate', exact: true }).click();
      await expect(page.locator('tbody tr')).toHaveCount(12);
      await page.getByRole('button', { name: 'Open Ending a Conversation at an Open Day', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Ending a Conversation at an Open Day', exact: true })).toBeVisible();
      await expect(page.locator('.cn-targets > li')).toHaveCount(3);
      await expect(page.getByRole('heading', { name: 'Tutor guide', exact: true })).toHaveCount(4);
      await expect(page.locator('.cn-prompts > li')).toHaveCount(10);
      await expect(page.locator('.fx-section-title h2')).toHaveText(['Workplace Moment', 'Conversation Targets', 'Keep the Conversation Going', 'Tutor Feedback']);
      await page.getByRole('button', { name: 'Student view', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Tutor guide', exact: true })).toHaveCount(0);
      await expect(page.locator('.fx-feedback-topics h3')).toHaveText(['Vocabulary', 'Grammar', 'Pronunciation', 'Response relevance']);
      await page.getByLabel('Appearance', { exact: true }).selectOption('dark');
      assert.equal(await page.locator('#fx-discussion-sample').evaluate(el => getComputedStyle(el).colorScheme), 'dark');
      await page.getByLabel('Appearance', { exact: true }).selectOption('light');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Reader must fit the viewport');
      await page.getByRole('button', { name: 'Edit content', exact: true }).click();
      await page.getByLabel('Lesson objective', { exact: true }).fill('I can close a professional conversation warmly and suggest realistic future contact.');
      failSave = true;
      await page.getByRole('button', { name: 'Save changes', exact: true }).click();
      await expect(page.getByText('Save unavailable', { exact: true })).toBeVisible();
      await expect(page.locator('.wc-header .wc-status')).toHaveText('Unsaved');
      failSave = false; conflict = true;
      await page.getByRole('button', { name: 'Save changes', exact: true }).click();
      await expect(page.getByText('This lesson changed since you opened it. Reload it before saving.', { exact: true })).toBeVisible();
      assert.equal(writes, 0);
      conflict = false;
      await page.getByRole('button', { name: 'Save changes', exact: true }).click();
      await expect.poll(() => writes).toBe(1);
      await page.reload();
      await page.getByRole('button', { name: 'Intermediate', exact: true }).click();
      await page.getByRole('button', { name: 'Open Ending a Conversation at an Open Day', exact: true }).click();
      await page.getByRole('button', { name: 'Edit content', exact: true }).click();
      await expect(page.getByLabel('Lesson objective', { exact: true })).toHaveValue('I can close a professional conversation warmly and suggest realistic future contact.');
      await page.getByRole('button', { name: 'Preview lesson', exact: true }).click();
      await page.screenshot({ path: path.join(repo, 'output/workplace-connections/dashboard-verification', 'reader-' + width + '.png'), fullPage: true });
      await page.getByRole('button', { name: 'All lessons', exact: true }).click();
      await page.getByRole('searchbox', { name: 'Search lessons' }).fill('no matching title');
      await expect(page.getByText('No matching lessons.', { exact: true })).toBeVisible();
      assert.deepEqual(errors, []);
      console.log('PASS ' + width + ' category, levels, reader, notes, appearance, failed save, conflict, save and reopen');
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
