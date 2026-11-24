import { expect, test } from "@playwright/test";
import {openSection, readBackup} from "./helpers";

test("a learner builds, recalls, and completes the first lesson exactly once", async ({page}) => {
  await openSection(page, "path");
  await page.getByRole("button", {name: "Open day 1", exact:true}).click();
  await page.getByRole("button", {name:"Start practice", exact:true}).click();
  for (const name of ["Buongiorno,", "mi", "chiamo", "Sara."]) {
    await page.getByRole("button",{name,exact:true}).click();
  }
  await page.getByRole("button",{name:"Check sentence",exact:true}).click();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await page.getByLabel("Missing Italian", {exact:true}).fill("chiamo");
  await page.getByRole("button",{name:"Check answer",exact:true}).click();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await page.getByRole("button",{name:"Buongiorno!",exact:true}).click();
  await page.getByRole("button",{name:"Finish lesson",exact:true}).click();
  await page.reload();
  const records = await readBackup(page);
  expect(records.filter(e=>e.kind==="lesson" && e.key==="1")).toHaveLength(1);
});
