import {expect,test} from "@playwright/test";

test("course selection reaches its chapter without altering legacy lesson IDs",async({page})=>{
  await page.goto("/#curriculum");
  await page.getByRole("button",{name:"A2",exact:true}).click();
  await page.getByRole("link",{name:/Life in Italy/}).click();
  await expect(page.getByRole("heading",{name:"Life in Italy",exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Open day 16",exact:true}).click();
  await expect(page).toHaveURL(/day=16/);
});

test("previews an editable prompt and stores a private destination locally",async({page})=>{
  await page.goto("/#grammar");
  await page.getByRole("button",{name:"Ask ChatGPT",exact:true}).first().click();
  const dialog=page.getByRole("dialog",{name:"Ask ChatGPT"});
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("textbox",{name:"Prompt to copy"})).toHaveValue(/Help me learn Italian/);
  await dialog.getByRole("textbox",{name:"Prompt to copy"}).fill("Please explain the congiuntivo in Bangla.");
  await expect(dialog.getByRole("link",{name:"Copy & open ChatGPT"})).toHaveAttribute("href","https://chatgpt.com/");
  await dialog.getByRole("button",{name:"Close ChatGPT prompt"}).click();
  await expect(dialog).toBeHidden();
  await page.goto("/#settings");
  const field=page.getByRole("textbox",{name:"ChatGPT conversation URL"});
  await field.fill("https://chatgpt.com.example.test/c/12345678-1234-1234-1234-123456789abc");
  await page.getByRole("button",{name:"Save shortcut"}).click();
  await expect(page.getByText(/Use a private conversation URL/)).toBeVisible();
  const url="https://chatgpt.com/c/12345678-1234-1234-1234-123456789abc";
  await field.fill(url);
  await page.getByRole("button",{name:"Save shortcut"}).click();
  await page.reload();
  await expect(page.getByRole("link",{name:"Open saved conversation"})).toHaveAttribute("href",url);
});
