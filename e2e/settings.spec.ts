import { expect, test } from "@playwright/test";
import { openSection, readBackup } from "./helpers";

test("settings persist after refresh and export the same saved choice", async ({ page }) => {
  await openSection(page, "settings");
  await page.getByLabel("Theme", { exact: true }).selectOption({ label: "Dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.getByLabel("Theme", { exact: true })).toHaveValue("dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const records = await readBackup(page);
  const preferences = records.filter(record => record.kind === "setting" && record.key === "theme");
  expect(preferences.at(-1)?.data.value).toBe("dark");
});

test("a backup restores once and rejects a broken import without losing earlier settings",async({page})=>{
  await openSection(page,"settings");
  const entry={id:"ba7d4dc0-c766-4b1a-aa53-07fd949fc208",kind:"setting",key:"theme",at:new Date().toISOString(),data:{value:"dark"}};
  const valid=Buffer.from(JSON.stringify({format:"italian-mastery-backup",version:1,records:[entry]}));
  const upload=page.getByLabel("Restore a backup",{exact:true});
  await upload.setInputFiles({name:"backup.json",mimeType:"application/json",buffer:valid});
  await expect(page.getByText("1 saved record restored.")).toBeVisible();
  await upload.setInputFiles({name:"backup.json",mimeType:"application/json",buffer:valid});
  await expect(page.getByText(/already includes every record/)).toBeVisible();
  await upload.setInputFiles({name:"broken.json",mimeType:"application/json",buffer:Buffer.from("{")});
  await expect(page.getByText(/not a valid JSON backup/)).toBeVisible();
  expect((await readBackup(page)).filter(row=>row.id===entry.id)).toHaveLength(1);
});

test("local practice saves a preference while the network is unavailable",async({page,context})=>{
  await openSection(page,"settings");
  await expect(page.getByLabel("Theme",{exact:true})).toBeVisible();
  await context.setOffline(true);
  try{
    await page.getByLabel("Theme",{exact:true}).selectOption("dark");
    await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  }finally{
    await context.setOffline(false);
  }
  await page.reload();
  await expect(page.getByLabel("Theme",{exact:true})).toHaveValue("dark");
});
