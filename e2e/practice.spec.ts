import { expect, test } from "@playwright/test";
import { openSection, readBackup } from "./helpers";

test("Italian-to-English recall survives a refresh and a due card is rescheduled after an error", async ({page}) => {
  await openSection(page, "vocabulary");
  await page.getByLabel("Your answer", {exact:true}).fill("Hello!");
  await page.getByRole("button", {name:"Check answer",exact:true}).click();
  await expect(page.getByText("Correct.",{exact:true})).toBeVisible();
  await page.reload();
  const learned = (await readBackup(page)).filter(event => event.kind === "review");
  expect(learned).toHaveLength(1);
  expect(learned[0].data.correct).toBe(true);
  const dueTime = Date.parse(String(learned[0].data.due));
  expect(dueTime).toBeGreaterThan(Date.parse(learned[0].at));
  const later = new Date(dueTime + 60_000);
  await page.clock.setFixedTime(later);
  await openSection(page, "reviews");
  await page.getByLabel("Your answer", {exact:true}).fill("washing machine");
  await page.getByRole("button",{name:"Check answer",exact:true}).click();
  await expect(page.getByText(/model answer/i).first()).toBeVisible();
  const reviewed = (await readBackup(page)).filter(event => event.kind === "review");
  expect(reviewed).toHaveLength(2);
  expect(reviewed[1].key).toBe(learned[0].key);
  expect(reviewed[1].data.correct).toBe(false);
  expect(Date.parse(String(reviewed[1].data.due))).toBeGreaterThan(later.getTime());
});

test("the verb laboratory shows the correct conjugation for an incorrect response",async({page})=>{
  await openSection(page,"verbs");
  await page.getByLabel("Your answer",{exact:true}).fill("avete");
  await page.getByRole("button",{name:"Check answer",exact:true}).click();
  await expect(page.getByText(/model answer/i).first()).toBeVisible();
  const attempts=(await readBackup(page)).filter(event=>event.kind==="attempt");
  expect(attempts.some(event=>event.data.correct===false && String(event.data.expected).includes("sono"))).toBe(true);
});
