import { expect, test } from "@playwright/test";
import {readBackup} from "./helpers";

test("a beginner completes placement and receives an evidence-based starting level", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /take placement test/i }).click();
  await page.getByRole("button", { name: "Begin placement", exact: true }).click();
  for (let step = 1; step <= 7; step++) {
    await page.getByLabel("Your answer", { exact: true }).fill("I don't know yet");
    await page.getByRole("button", { name: "Check answer", exact: true }).click();
    await page.getByRole("button", { name: step === 7 ? "See results" : "Next question", exact: true }).click();
  }
  await expect(page.getByText(/Pre-A1/i).first()).toBeVisible();
  await page.getByRole("button", { name: "Save and open dashboard", exact: true }).click();
  await expect(page).toHaveURL(/#dashboard$/);
  await page.reload();
  const records = await readBackup(page);
  const result = records.find(record => record.kind === "placement");
  expect(result?.data.level).toBe("Pre-A1");
  expect(result?.data.weaknesses).toBeInstanceOf(Array);
  expect((result?.data.weaknesses as string[]).length).toBeGreaterThan(0);
});
