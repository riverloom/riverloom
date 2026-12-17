import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const routes = ['/', '/about', '/services', '/services/ai-solutions', '/solutions', '/solutions/ai-engineering', '/work', '/work/chandriva-club', '/contact'];
for (const path of routes) {
  test(`responsive ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route(/googletagmanager|googleadservices|googlesyndication|doubleclick/, route => route.abort());
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    for (const width of [360,390,768,1024,1440,1920]) {
      await page.setViewportSize({width, height:900});
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    expect(errors).toEqual([]);
  });
  test(`accessibility ${path}`, async ({ page }, testInfo) => {
    await page.route(/googletagmanager|googleadservices|googlesyndication|doubleclick/, route => route.abort());
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(path);
    await expect(page.getByRole('dialog', {name:'Cookie and advertising consent'})).toHaveCSS('opacity','1');
    await page.waitForTimeout(1000); // Allow entrance transitions to reach their displayed state.
    const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    await testInfo.attach('axe', { body: JSON.stringify(result), contentType:'application/json' });
    expect(result.violations).toEqual([]);
  });
}
test('contact success, duplicate, and failure conversions', async ({page}) => {
  await page.route(/googletagmanager|googleadservices|googlesyndication|doubleclick/, route=>route.abort());
  await page.goto('/contact');
  await page.evaluate(() => { window.dataLayer = window.dataLayer ?? []; window.gtag = (...args: unknown[]) => { window.dataLayer.push(args); }; });
  const conversions = () => page.evaluate(() => window.dataLayer.filter((item: unknown) => Array.isArray(item) && item[1] === 'conversion').length);
  expect(await conversions()).toBe(0);
  let status = 500;
  let submissionId = "test-submission-1";
  await page.route('**/api/contact', route=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(status===200?{message:'Test accepted',submissionId}:{error:'Test rejected'})}));
  const submit = async () => {
    await page.locator('#name').fill('Local Test'); await page.locator('#email').fill('test@example.invalid');
    await page.locator('#projectType').selectOption('Other'); await page.locator('#message').fill('Mocked local request only');
    const response = page.waitForResponse(response => response.url().endsWith('/api/contact'));
    await page.getByRole('button',{name:'Send Message',exact:true}).click();
    await response;
  };
  const expectConversions = async (expected: number) => {
    await expect.poll(conversions).toBe(expected);
  };
  await submit(); await expect(page.getByText('Test rejected',{exact:true})).toBeVisible(); await expectConversions(0);
  status=200; await submit(); await expect(page.getByText('Test accepted',{exact:true})).toBeVisible(); await expectConversions(1);
  await submit(); await expect(page.getByText('Test accepted',{exact:true})).toBeVisible(); await expectConversions(1);
  submissionId='test-submission-2';
  await submit(); await expect(page.getByText('Test accepted',{exact:true})).toBeVisible(); await expectConversions(2);
});

test('keyboard skip link, mobile navigation and reduced-motion screenshots', async ({page},testInfo) => {
  await page.route(/googletagmanager|googleadservices|googlesyndication|doubleclick/,route=>route.abort());
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
  await page.getByRole('button',{name:'Decline',exact:true}).click();
  await page.getByRole('button',{name:'Open menu',exact:true}).click();
  await expect(page.getByRole('button',{name:'Close menu',exact:true})).toHaveAttribute('aria-expanded','true');
  await page.getByRole('button',{name:'Close menu',exact:true}).press('Escape');
  await expect(page.getByRole('button',{name:'Open menu',exact:true})).toBeVisible();
  await page.screenshot({path:testInfo.outputPath('homepage-mobile.png')});
  await page.setViewportSize({width:1440,height:900});
  await page.screenshot({path:testInfo.outputPath('homepage-desktop.png')});
});

test('project cards and detail dialog are keyboard accessible', async ({page}) => {
  await page.route(/googletagmanager|googleadservices|googlesyndication|doubleclick/,route=>route.abort());
  await page.goto('/work');
  const detailsButton = page.getByRole('button',{name:'View Chandriva Club project details'});
  await detailsButton.focus();
  await expect(detailsButton).toBeFocused();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog',{name:'Chandriva Club'});
  await expect(dialog).toBeVisible();
  await expect(dialog).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button',{name:'Close project details'})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(detailsButton).toBeFocused();
});
