import { expect, test } from "@playwright/test";
import {openSection, readBackup} from "./helpers";
import {courseItems,exerciseFor,listeningFallback,vocabularyOptions} from "../lib/course-practice";

test("lesson practice resumes after refresh, grades varied activities and preserves one completion", async ({page}) => {
  await openSection(page, "path");
  await page.getByRole("button", {name: "Open day 1", exact:true}).click();
  await page.getByRole("button", {name:"Start practice", exact:true}).click();
  for (const name of ["Buongiorno,", "mi", "chiamo", "Sara."]) {
    await page.getByRole("button",{name,exact:true}).click();
  }
  await page.getByRole("button",{name:"Check sentence",exact:true}).click();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await page.reload();
  await page.getByRole("button",{name:"Resume practice",exact:true}).click();
  await page.getByLabel("Missing Italian", {exact:true}).fill("chiamo");
  await page.getByRole("button",{name:"Check answer",exact:true}).click();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await page.getByRole("button",{name:"Buongiorno!",exact:true}).click();
  await page.getByRole("button",{name:"Continue",exact:true}).click();

  const [, , ,matchId,flashId,translationId,listenId] = courseItems(1,0,'standard');
  for(const pair of exerciseFor(matchId)!.pairs!){
    await page.getByRole("combobox",{name:pair.en,exact:true}).selectOption(pair.it);
  }
  await page.getByRole("button",{name:"Check matches",exact:true}).click();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await page.getByRole("button",{name:vocabularyOptions(exerciseFor(flashId)!,'en')[0],exact:true}).click();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await page.getByLabel("Your Italian answer",{exact:true}).fill(exerciseFor(translationId)!.expected[0]);
  await page.getByRole("button",{name:"Check answer",exact:true}).click();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await page.getByRole("button",{name:"Show transcript for reading practice",exact:true}).click();
  await page.getByRole("button",{name:listeningFallback(exerciseFor(listenId)!,'en')[0],exact:true}).click();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await page.getByRole("button",{name:"Reveal speaking model",exact:true}).click();
  await page.getByRole("button",{name:"I said it",exact:true}).click();
  await page.getByRole("button",{name:"Finish session",exact:true}).click();
  await expect(page.getByText("7 / 7 correct", {exact:true})).toBeVisible();
  const records = await readBackup(page);
  expect(records.filter(e=>e.kind==="lesson"&&e.key==="1")).toHaveLength(1);
  expect(records.some(e=>e.kind==="reflection"&&e.data.assessment==="self-check")).toBe(true);
  expect(records.some(e=>e.kind==="attempt"&&e.data.skill==="Reading"&&e.data.transcript===true)).toBe(true);
});

test("a unit checkpoint is reachable and resumes an unfinished session", async ({page}) => {
  await openSection(page, "path");
  await page.getByRole("button",{name:"Open checkpoint",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Fill the gap",exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:"Show a hint",exact:true})).toHaveCount(0);
  await page.getByRole("button",{name:"Save and exit",exact:true}).click();
  await page.getByRole("button",{name:"Open checkpoint",exact:true}).click();
  await expect(page.getByRole("progressbar",{name:"Session progress",exact:true})).toBeVisible();
});
