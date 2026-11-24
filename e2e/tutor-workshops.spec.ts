import {expect,test} from '@playwright/test';
import {openSection} from './helpers';

test('the built-in tutor answers and handles follow-ups while the optional provider is unreachable',async({page})=>{
  await page.route('**/api/tutor',route=>route.abort());
  await openSection(page,'tutor');
  await page.getByLabel('Tutor mode').selectOption('built-in');
  await page.getByRole('button',{name:'Use example question',exact:true}).click();
  await page.getByRole('button',{name:'Ask tutor',exact:true}).click();
  await expect(page.getByText(/Andare and reflexive verbs use essere/)).toBeVisible();
  await page.getByRole('textbox',{name:'Your question or answer',exact:true}).fill('Give another example');
  await page.getByRole('button',{name:'Ask tutor',exact:true}).click();
  await expect(page.getByText('Sara ha mangiato una mela.',{exact:true})).toBeVisible();
});

test('an unknown offline question can reach the online teacher and survive a failed request',async({page})=>{
  let requests=0;
  await page.route('**/api/tutor',async route=>{
    if(route.request().method()==='GET')return route.fulfill({json:{state:'ready',provider:'Cloudflare Workers AI'}});
    requests++;
    expect(route.request().postDataJSON()).toMatchObject({prompt:'Can you write me a new story about astronauts learning Italian?'});
    if(requests===1)return route.fulfill({status:502,json:{error:'The AI provider could not be reached. Please retry.'}});
    await route.fulfill({json:{provider:'Cloudflare Workers AI',reply:{feedback:'Alla stazione spaziale, Lina studia l’italiano.',example:'',nextQuestion:'',uncertain:false}}});
  });
  await openSection(page,'tutor');
  const mode=page.getByLabel('Tutor mode');
  const input=page.getByRole('textbox',{name:'Your question or answer'});
  const send=page.getByRole('button',{name:'Ask tutor',exact:true});
  await expect(mode).toHaveValue('ai');
  await mode.selectOption('built-in');
  const prompt='Can you write me a new story about astronauts learning Italian?';
  await input.fill(prompt);
  await send.click();
  await expect(mode).toHaveValue('ai');
  await expect(input).toHaveValue(prompt);
  await expect(send).toBeDisabled();
  expect(requests).toBe(0);
  await page.getByLabel('Allow sending my question to Cloudflare Workers AI').check();
  await send.click();
  await expect(page.getByText(/could not be reached.*question is still in the box/i)).toBeVisible();
  await expect(input).toHaveValue(prompt);
  await send.click();
  await expect(page.getByText('Alla stazione spaziale, Lina studia l’italiano.',{exact:true})).toBeVisible();
  expect(requests).toBe(2);
});

test('the AI teacher reports missing setup and routes signed-out users to account settings',async({page})=>{
  let state='unconfigured';
  await page.route('**/api/tutor',route=>route.fulfill({json:{state}}));
  await openSection(page,'tutor');
  await expect(page.getByText(/deployment needs Cloudflare Workers AI configuration/)).toBeVisible();
  state='sign-in-required';
  await page.getByRole('button',{name:'Check connection again'}).click();
  await expect(page.getByText('Sign in to your study account to use the AI teacher.')).toBeVisible();
  await page.getByRole('link',{name:'Open sign-in settings'}).click();
  await expect(page).toHaveURL(/#settings$/);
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
