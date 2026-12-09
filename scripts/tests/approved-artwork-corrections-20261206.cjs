const { chromium, expect } = require('@playwright/test');
const assert = require('node:assert/strict');
const { readFileSync, mkdirSync } = require('node:fs');
const { resolve } = require('node:path');
const root = resolve(__dirname, '../..');
const offline = process.argv.includes('--offline');
const chapter = Number(process.argv.find(a=>a.startsWith('--chapter='))?.slice(10));
if (![4,5].includes(chapter)) throw Error('Supply --chapter=4 or --chapter=5');
const slots = chapter===4 ? [1,7,8,9] : [1,6,8,9];
const roles = process.argv.find(a=>a.startsWith('--roles='))?.slice(8).split(',');
const directory = resolve(root, `output/chapter${chapter}-artwork/corrections-2026-12-06`, offline ? 'offline' : '.');
const artwork = JSON.parse(readFileSync(resolve(root, `output/chapter${chapter}-artwork/assets.json`), 'utf8')).assets;
const localMedia = new Map(artwork.map(a => [new URL(a.url).pathname, a.localWebp]));
const lessons = slots.map(n => JSON.parse(readFileSync(resolve(directory, `lesson-${n}.json`), 'utf8')));
const output = resolve(directory, 'screenshots');
mkdirSync(output, { recursive: true });
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  try {
    const configs = [['dashboard',1440,'light',slots],['tutor',1440,'dark',slots],['student',390,'dark',slots]];
    for (const [role,width,theme,selected] of configs.filter(c=>!roles||roles.includes(c[0]))) {
      const context = await browser.newContext({ viewport: { width, height: 1000 }, colorScheme: theme });
      await context.addInitScript(({ lessons, theme }) => {
        localStorage.setItem('csve-theme', theme);
        localStorage.setItem('theme-storage', JSON.stringify({ state: { themeMode: theme, isDarkMode: theme === 'dark' }, version: 2 }));
        for (const lesson of lessons) sessionStorage.setItem(`preview-${lesson.id}`, JSON.stringify(lesson));
      }, { lessons, theme });
      let lesson;
      await context.route(/^(https:\/\/api\.fluentxverse\.(?:com|xyz)|http:\/\/(?:localhost|127\.0\.0\.1):(?:8765|8780|8782))\//, route => {
        const request = route.request(), path = new URL(request.url()).pathname;
        if (path.includes('/lesson/files/')) {
          if (offline && localMedia.has(path)) return route.fulfill({contentType:'image/webp',body:readFileSync(localMedia.get(path))});
          return route.continue();
        }
        if (request.method() !== 'GET') return route.fulfill({ status: 403, json: { error: 'No test writes' } });
        const user = { userId: 'art-' + role, id: 'art-' + role, role: role === 'dashboard' ? 'superadmin' : role, firstName: 'Test', givenName: 'Test' };
        const json = { success: true, lesson, user, data: [], lessons: [] };
        if (path === '/proof/tutor-certification/me') json.data = { snapshot: { writtenPassed: true, speakingPassed: true, profileApproved: true, interviewPassed: true, missingRequirements: [] } };
        if (path === '/notifications') json.data = { notifications: [], unreadCount: 0 };
        return route.fulfill({ json });
      });
      for (lesson of lessons.filter(l=>selected.includes(l.lessonNumber))) {
        const page = await context.newPage(), errors = [];
        page.on('pageerror', error => errors.push(error.message));
        const path = role === 'dashboard' ? '/conversational-skills-preview/' : '/materials/conversational-skills/';
        await page.goto(`https://${role}.fluentxverse.com${path}${lesson.id}?theme=${theme}`, { waitUntil: 'domcontentloaded' });
        try { await expect(page.locator('.csp-fullpage')).toContainText(lesson.lessonName, {timeout:20000}); } catch (e) { await page.screenshot({path:resolve(output,`load-failure-${role}-${lesson.lessonNumber}.png`)}); console.error(JSON.stringify({role,url:page.url(),body:(await page.locator('body').innerText()).slice(0,1600),errors})); throw e; }
        for (const [section, selector, url] of [
          ['introduce', '.csp-intro-image img', lesson.introductionData.introImage],
          ['apply', '.csp-apply-image img', lesson.applyData.situationImage],
          ['challenge1', '.csp-mission-section .csp-mission-image img, .csp-mission-section .csp-reading-image', lesson.missionData.image],
        ]) {
          const image = page.locator(selector).first();
          await expect(image).toHaveAttribute('src', url);
          await image.scrollIntoViewIfNeeded();
          await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth === 1536 && img.naturalHeight === 1024)).toBe(true);
          const box = await image.boundingBox();
          assert(box && box.width > 100 && box.height > 80, 'Artwork must have visible dimensions');
          if ((role === 'dashboard' && width === 1440 && theme === 'light') || (role === 'student' && width === 390 && theme === 'dark')) await image.screenshot({ path: resolve(output, `lesson${lesson.lessonNumber}-${section}-${role}-${width}-${theme}.png`) });
        }
        if (true) {
          const items = lesson.learnData.steps.find(step => step.stepType === 'vocabulary').vocabularyItems;
          await expect(page.locator('.csp-vocab-card')).toHaveCount(6);
          for (const [index, item] of items.entries()) {
            const card = page.locator('.csp-vocab-card').nth(index), image = card.locator('img');
            await expect(card).toContainText(item.englishText);
            await expect(image).toHaveAttribute('src', item.image);
            await image.scrollIntoViewIfNeeded();
            await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth === 1536 && img.naturalHeight === 1024)).toBe(true);
            const box = await image.boundingBox();
            assert(box && box.width > 100 && box.height > 80, 'Vocabulary photo must be visible');
          }
          if ((role === 'dashboard' && width === 1440 && theme === 'light') || (role === 'student' && width === 390 && theme === 'dark')) {
            await page.locator('.csp-vocab-grid').screenshot({ path: resolve(output, `lesson${lesson.lessonNumber}-vocabulary-${role}-${width}-${theme}.png`) });
          }
        }
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Horizontal overflow');
        assert.deepEqual(errors, []);
        console.log(`PASS ${offline?'OFFLINE LOCAL MEDIA':'SAVED LIVE MEDIA'} Lesson ${lesson.lessonNumber}: 3 watercolor scenes + 6 vocabulary photos, ${role} ${width} ${theme}`);
        await page.close();
      }
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
