/**
 * Headless smoke test for StudyFlow AI.
 *
 * Prerequisites: `npm run dev` in another terminal.
 * Run with: npm run test:smoke
 *
 * Uses the locally installed Chrome / Edge (no browser download needed).
 */
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const URL = process.env.APP_URL || 'http://localhost:5173';
const shotDir = process.env.SHOT_DIR || path.join(os.tmpdir(), 'studyflow-shots');
fs.mkdirSync(shotDir, { recursive: true });

const executableCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const executablePath = executableCandidates.find((candidate) => fs.existsSync(candidate));
if (!executablePath) throw new Error('No local Chrome/Edge found. Set CHROME_PATH.');

const browser = await chromium.launch({ executablePath, headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
const page = await context.newPage();
const consoleErrors = [];
const pageErrors = [];
page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text());
});
page.on('pageerror', (error) => pageErrors.push(error.message));

let step = 0;
const log = (message) => console.log(`  ✓ ${message}`);

try {
  // ---------------------------------------------------------------- load
  step += 1;
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('h1');
  assert.match(await page.title(), /StudyFlow AI/);
  await page.screenshot({ path: path.join(shotDir, '01-dashboard.png'), fullPage: true });
  log('App loads and dashboard renders');

  // ------------------------------------------------------------- tasks CRUD
  step += 1;
  await page.locator('aside').getByRole('button', { name: 'Tasks' }).click();
  await page.getByRole('heading', { name: 'Your study tasks' }).waitFor();
  assert.ok(await page.getByText('Integration by parts — practice set').first().isVisible());
  log('Task page renders seeded tasks');

  // Validation on an empty form
  await page.getByRole('button', { name: 'Add task', exact: true }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await dialog.getByRole('button', { name: 'Add task', exact: true }).click();
  await dialog.getByText('Give your task a clear title.').waitFor();
  log('Task form validation works');

  const originalTitle = 'Playwright calculus task';
  await dialog.getByLabel('Task title').fill(originalTitle);
  await dialog.getByLabel('Subject').fill('Mathematics');
  await dialog.getByRole('button', { name: 'High' }).click();
  await dialog.getByLabel('Estimated time').fill('70');
  await dialog.getByRole('button', { name: 'Add task', exact: true }).last().click();
  await dialog.waitFor({ state: 'hidden' });
  await page.getByRole('heading', { name: originalTitle }).waitFor();
  log('Task created');

  // Edit
  const editedTitle = 'Playwright calculus task (edited)';
  await page.getByRole('button', { name: `Edit ${originalTitle}` }).click();
  await dialog.waitFor();
  await dialog.getByLabel('Task title').fill(editedTitle);
  await dialog.getByRole('button', { name: 'Save changes' }).click();
  await dialog.waitFor({ state: 'hidden' });
  await page.getByRole('heading', { name: editedTitle }).waitFor();
  log('Task edited');

  // Complete
  const taskCard = page
    .locator('div.group')
    .filter({ has: page.getByRole('heading', { name: editedTitle }) })
    .first();
  await taskCard.getByRole('button', { name: 'Mark task as complete' }).click();
  await page.getByText('Nice work — task completed!').waitFor();
  log('Task completion logs focus time');

  // Delete
  await page.getByRole('button', { name: `Delete ${editedTitle}` }).click();
  await page.getByRole('button', { name: 'Delete task' }).click();
  await page.getByRole('heading', { name: editedTitle }).waitFor({ state: 'detached' });
  log('Task deleted');

  // Persistence across reload
  const persistedTitle = 'Persisted study task';
  await page.getByRole('button', { name: 'Add task', exact: true }).first().click();
  await dialog.getByLabel('Task title').fill(persistedTitle);
  await dialog.getByLabel('Subject').fill('Computer Science');
  await dialog.getByRole('button', { name: 'Add task', exact: true }).last().click();
  await dialog.waitFor({ state: 'hidden' });
  await page.reload({ waitUntil: 'networkidle' });
  await page.locator('aside').getByRole('button', { name: 'Tasks' }).click();
  await page.getByRole('heading', { name: persistedTitle }).waitFor();
  log('Tasks persist in localStorage after reload');
  await page.screenshot({ path: path.join(shotDir, '02-tasks.png'), fullPage: true });

  // ------------------------------------------------------------- timetable
  step += 1;
  await page.locator('aside').getByRole('button', { name: 'Timetable' }).click();
  await page.getByRole('heading', { name: 'Daily timetable' }).waitFor();
  await page.getByRole('button', { name: 'Add session' }).first().click();
  await dialog.waitFor();
  const blockTitle = 'Playwright focus block';
  await dialog.getByLabel('Session title').fill(blockTitle);
  await dialog.getByLabel('Subject').fill('Physics');
  await dialog.getByRole('button', { name: 'Add session', exact: true }).last().click();
  await dialog.waitFor({ state: 'hidden' });
  await page.getByRole('heading', { name: blockTitle }).waitFor();
  log('Timetable session created');

  await page.getByRole('button', { name: `Edit ${blockTitle}` }).click();
  await dialog.waitFor();
  await dialog.getByLabel('Session title').fill('Playwright focus block edited');
  await dialog.getByRole('button', { name: 'Save changes' }).click();
  await dialog.waitFor({ state: 'hidden' });
  await page.getByRole('heading', { name: 'Playwright focus block edited' }).waitFor();
  log('Timetable session edited');

  // AI planner
  const generatedBefore = await page.evaluate(() => {
    const raw = localStorage.getItem('studyflow.ai.planner.v1');
    return raw ? JSON.parse(raw).blocks.filter((block) => block.generated).length : 0;
  });
  await page.getByRole('button', { name: 'Auto-plan week' }).first().click();
  await page.getByText(/study sessions? added to your week/).waitFor();
  const generatedAfter = await page.evaluate(() => {
    const raw = localStorage.getItem('studyflow.ai.planner.v1');
    return raw ? JSON.parse(raw).blocks.filter((block) => block.generated).length : 0;
  });
  assert.ok(generatedAfter > generatedBefore, 'AI planner should add generated sessions');
  assert.ok(await page.getByText('AI', { exact: true }).first().isVisible());
  log(`AI planner generated ${generatedAfter} sessions (replacing ${generatedBefore})`);
  await page.screenshot({ path: path.join(shotDir, '03-timetable.png'), fullPage: true });

  // Delete a session
  await page.getByRole('button', { name: 'Delete Playwright focus block edited' }).click();
  await page.getByRole('button', { name: 'Remove session' }).click();
  await page.getByRole('heading', { name: 'Playwright focus block edited' }).waitFor({ state: 'detached' });
  log('Timetable session deleted');

  // ------------------------------------------------------------- subjects
  step += 1;
  await page.locator('aside').getByRole('button', { name: 'Subjects' }).click();
  await page.getByRole('heading', { name: 'Subjects', exact: true }).waitFor();
  await page.getByText('Mathematics', { exact: true }).first().waitFor();
  await page.getByText('Computer Science', { exact: true }).first().waitFor();
  await page.screenshot({ path: path.join(shotDir, '04-subjects.png'), fullPage: true });
  log('Subject progress page renders');

  // ------------------------------------------------------------- analytics
  step += 1;
  await page.locator('aside').getByRole('button', { name: 'Analytics' }).click();
  await page.getByRole('heading', { name: 'Your learning, quantified' }).waitFor();
  await page.getByText('Weekly focus rhythm').waitFor();
  await page.getByText('Consistency map').waitFor();
  await page.getByText('Subject focus share').waitFor();
  await page.screenshot({ path: path.join(shotDir, '05-analytics.png'), fullPage: true });
  log('Analytics page renders charts and insights');

  // ------------------------------------------------------------- dashboard
  step += 1;
  await page.locator('aside').getByRole('button', { name: 'Dashboard' }).click();
  await page.getByText("Today's timetable").waitFor();
  await page.screenshot({ path: path.join(shotDir, '06-dashboard-final.png'), fullPage: true });
  log('Dashboard navigation works');

  // ------------------------------------------------------------- mobile
  step += 1;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: /scholar/ }).waitFor();
  await page.screenshot({ path: path.join(shotDir, '07-mobile-dashboard.png'), fullPage: true });
  const mobileNav = page.locator('nav[aria-label="Mobile navigation"]');
  assert.ok(await mobileNav.isVisible());
  await mobileNav.getByRole('button', { name: 'Tasks' }).click();
  await page.getByRole('heading', { name: 'Your study tasks' }).waitFor();
  await page.getByRole('button', { name: 'New task' }).click();
  await page.getByRole('dialog').getByLabel('Task title').fill('Mobile responsive task');
  await page.getByRole('dialog').getByLabel('Subject').fill('Biology');
  await page.getByRole('dialog').getByRole('button', { name: 'Add task', exact: true }).last().click();
  await page.getByRole('heading', { name: 'Mobile responsive task' }).waitFor();
  await page.screenshot({ path: path.join(shotDir, '08-mobile-tasks.png'), fullPage: true });
  await mobileNav.getByRole('button', { name: 'Timetable' }).click();
  await page.getByRole('heading', { name: 'Daily timetable' }).waitFor();
  await page.screenshot({ path: path.join(shotDir, '09-mobile-timetable.png'), fullPage: true });
  log('Mobile layout, nav and task creation work');

  // ------------------------------------------------------------- console
  await page.waitForTimeout(400);
  assert.deepEqual(pageErrors, [], `Uncaught page errors: ${pageErrors.join(' | ')}`);
  assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join(' | ')}`);
  log('No console or page errors');

  console.log(`\nAll ${step} checks passed. Screenshots: ${shotDir}\n`);
} catch (error) {
  console.error(`\n✗ Failed during step ${step}: ${error.message}\n`);
  await page.screenshot({ path: path.join(shotDir, 'failure.png'), fullPage: true }).catch(() => {});
  console.error('Page URL:', page.url());
  console.error('Console errors:', consoleErrors);
  console.error('Page errors:', pageErrors);
  process.exitCode = 1;
} finally {
  await browser.close();
}
