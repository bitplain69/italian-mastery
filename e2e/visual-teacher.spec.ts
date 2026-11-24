import {expect,test} from "@playwright/test";

test("an illustrated café lesson saves a score and retains a teacher conversation",async({page})=>{
  await page.goto("/#curriculum");
  await page.getByRole("button",{name:"Order at a café"}).click();
  await page.getByRole("button",{name:"Espresso cups on a café counter"}).click();
  await page.getByRole("button",{name:"At the counter",exact:true}).click();
  await page.getByRole("button",{name:"Save best result"}).click();
  await expect(page.getByText("Best 2 / 2")).toBeVisible();
  await page.getByRole("button",{name:"Ask AI Teacher"}).first().click();
  const teacher=page.getByRole("dialog",{name:"AI Teacher"});
  await teacher.getByRole("textbox",{name:"Your question or answer"}).fill("Explain lesson 1.");
  await teacher.getByRole("button",{name:"Ask tutor",exact:true}).click();
  await expect(teacher.getByText("Explain lesson 1.",{exact:true})).toBeVisible();
  await teacher.getByRole("button",{name:"Close AI Teacher"}).click();
  await page.getByRole("button",{name:"AI Teacher",exact:true}).click();
  await expect(teacher.getByText("Explain lesson 1.",{exact:true})).toBeVisible();
});
