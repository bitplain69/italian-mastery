import {test,expect} from '@playwright/test';

test('study language persists and a Bengali grammar exercise works',async({page})=>{
  await page.goto('/#grammar');
  await page.getByRole('combobox',{name:'Study language'}).selectOption('both');
  await expect(page.getByRole('heading',{name:'Grammar · ব্যাকরণ'})).toBeVisible();
  await page.getByRole('searchbox',{name:/Search grammar/}).fill('essere or avere');
  await expect(page.getByText('সারা স্কুলে গেছে।',{exact:true})).toBeVisible();
  await page.getByLabel(/Your answer/).fill('è');
  await page.getByRole('button',{name:/Check answer/}).click();
  await expect(page.getByText('Correct. · সঠিক।',{exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('combobox',{name:/Study language/})).toHaveValue('both');
});

test('verb comparison shows two tenses and vocabulary shows Bengali examples',async({page})=>{
  await page.goto('/#verbs');
  await page.getByRole('combobox',{name:'Study language'}).selectOption('both');
  await page.getByLabel(/Find a verb/).fill('andare');
  await page.getByLabel(/^Verb ·/).selectOption('andare');
  await page.getByText(/Show conjugation table/).click();
  await page.getByLabel(/Compare with/).selectOption('Passato prossimo');
  await expect(page.getByRole('cell',{name:'sono andato / sono andata',exact:true})).toBeVisible();
  await expect(page.getByRole('cell',{name:'vado',exact:true})).toBeVisible();
  await page.goto('/#vocabulary');
  await page.getByRole('searchbox').fill('il libro');
  await page.getByText(/Flashcard and word breakdown/).click();
  await expect(page.getByText('বই কোথায়?',{exact:true})).toBeVisible();
});
