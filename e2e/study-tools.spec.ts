import {expect,test} from '@playwright/test';
import {openSection,readBackup} from './helpers';

test('a restored practice record appears once in the mistake notebook',async({page})=>{
  await openSection(page,'settings');
  const event={
    id:'ccc55c41-8d53-4f4b-8472-2d4bb278dd67',kind:'attempt',key:'io-essere',at:'2025-01-15T09:45:00Z',
    data:{skill:'verbs',correct:false,prompt:'Conjugate essere for io.',expected:'sono',answer:'sei'}
  };
  const file={name:'practice.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'italian-mastery-backup',version:1,records:[event]}))};
  const input=page.getByLabel('Restore a backup',{exact:true});
  await input.setInputFiles(file);
  await expect(page.getByText('1 saved record restored.',{exact:true})).toBeVisible();
  await input.setInputFiles(file);
  await expect(page.getByText('Your saved data already includes every record from this backup.')).toBeVisible();
  await openSection(page,'progress');
  await expect(page.getByText('Conjugate essere for io.',{exact:true})).toBeVisible();
  await expect(page.getByText('Reference answer: sono',{exact:true})).toBeVisible();
  const exported=await readBackup(page);
  expect(exported.filter(e=>e.id===event.id)).toHaveLength(1);
});

test('planner respects a short study window and keeps changed settings',async({page})=>{
  await openSection(page,'planner');
  await page.getByLabel('Start time',{exact:true}).fill('08:00');
  await page.getByLabel('Finish time',{exact:true}).fill('08:15');
  await page.getByRole('button',{name:'Save study schedule'}).click();
  await expect(page.getByText('15 minutes of study · 0 minutes of breaks · 08:00–08:15')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Finish time',{exact:true})).toHaveValue('08:15');
  await page.getByLabel('Finish time',{exact:true}).fill('07:00');
  await page.getByRole('button',{name:'Save study schedule'}).click();
  await expect(page.getByText('Choose a finish time later than your start time.')).toBeVisible();
});

test('focus mode preserves a running timer on refresh and can be exited',async({page})=>{
  await openSection(page,'planner');
  const toggle=page.locator('.focus-launch');
  await toggle.click();
  const dialog=page.getByRole('dialog',{name:'Focus timer'});
  await dialog.getByRole('button',{name:'Start timer',exact:true}).click();
  await expect(dialog.getByRole('button',{name:'Pause timer'})).toBeVisible();
  await dialog.getByRole('checkbox',{name:'Hide navigation while studying'}).check();
  await dialog.getByRole('button',{name:'Close',exact:true}).click();
  await expect(page.locator('body')).toHaveClass(/focused/);
  await page.reload();
  await expect(page.locator('body')).toHaveClass(/focused/);
  await toggle.click();
  await dialog.getByRole('button',{name:'Pause timer'}).click();
  await dialog.getByRole('checkbox',{name:'Hide navigation while studying'}).uncheck();
  await dialog.getByRole('button',{name:'Close',exact:true}).click();
  await expect(page.locator('body')).not.toHaveClass(/focused/);
});
