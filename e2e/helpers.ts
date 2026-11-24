import { expect, type Page } from "@playwright/test";
import type { StudyEvent } from "../lib/types";

export async function openSection(page: Page, section: string) {
  await page.goto("/#" + section);
  await expect(page).toHaveURL(new RegExp("#" + section + "$"));
}

export async function readBackup(page: Page): Promise<StudyEvent[]> {
  await openSection(page, "settings");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download backup", exact: true }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  if (!stream) throw Error("The browser did not return the backup it created.");
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  expect(parsed.format).toBe("italian-mastery-backup");
  expect(parsed.version).toBe(1);
  expect(Array.isArray(parsed.records)).toBe(true);
  return parsed.records;
}
