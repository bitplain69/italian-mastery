import {expect,test} from '@playwright/test';

test('the installed shell reloads offline and keeps new practice',async({page,context})=>{
  test.skip(process.env.APP_TEST_PRODUCTION!=='1','Requires a production server with the service worker enabled.');
  await page.goto('/#vocabulary');
  await expect(page.getByLabel('Your answer',{exact:true})).toBeVisible();
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  await context.setOffline(true);
  await page.reload();
  await page.getByLabel('Your answer',{exact:true}).fill('hello');
  await page.getByRole('button',{name:'Check answer',exact:true}).click();
  await expect(page.getByText('Correct.',{exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByText('Learning',{exact:true})).toBeVisible();
  await context.setOffline(false);
});
