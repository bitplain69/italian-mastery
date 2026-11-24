import {expect,test} from '@playwright/test';
import {openSection} from './helpers';

test('the built-in tutor answers and handles follow-ups while the optional provider is unreachable',async({page})=>{
  await page.route('**/api/tutor',route=>route.abort());
  await openSection(page,'tutor');
  await page.getByRole('button',{name:'Use example question',exact:true}).click();
  await page.getByRole('button',{name:'Ask tutor',exact:true}).click();
  await expect(page.getByText(/Andare and reflexive verbs use essere/)).toBeVisible();
  await page.getByRole('textbox',{name:'Your question or answer',exact:true}).fill('Give another example');
  await page.getByRole('button',{name:'Ask tutor',exact:true}).click();
  await expect(page.getByText('Sara ha mangiato una mela.',{exact:true})).toBeVisible();
});

test('a lesson explains in Bangla without changing the study language',async({page})=>{
  await openSection(page,'path');
  await page.getByRole('button',{name:'Open day 1',exact:true}).click();
  await page.getByRole('button',{name:'Explain this',exact:true}).click();
  await page.getByRole('combobox',{name:'Explanation type',exact:true}).selectOption('bangla');
  await expect(page.getByText(/বন্ধুকে ciao বলো/)).toBeVisible();
  await expect(page.getByRole('combobox',{name:'Study language',exact:true})).toHaveValue('en');
});

test('mobile shortcuts and the More menu navigate to study tools',async({page,isMobile})=>{
  test.skip(!isMobile,'The shortcut bar is shown on narrow screens.');
  await page.goto('/');
  await page.getByRole('navigation',{name:'Study shortcuts'}).getByRole('link',{name:'Path',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Learning path',exact:true,level:1})).toBeVisible();
  await page.getByRole('button',{name:'More study tools',exact:true}).click();
  await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'School Italian',exact:true}).click();
  await expect(page.getByRole('heading',{name:'School Italian',exact:true,level:1})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});
