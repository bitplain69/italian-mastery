import {expect,test} from "@playwright/test";

test("AI tutor explains unavailable service instead of silently disabling Ask",async({page})=>{
  await page.route("**/api/tutor",route=>
    route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({state:"unconfigured"})})
  );
  await page.goto("/#tutor");
  await expect(page.getByText(/AI tutoring is not configured on this website/i)).toBeVisible();
  await page.getByRole("textbox",{name:"Your question or answer"}).fill("Why is andavo different from sono andato?");
  const ask=page.getByRole("button",{name:"Ask tutor"});
  await expect(ask).toBeEnabled();
  await ask.click();
  await expect(page.getByRole("alert")).toContainText(/not configured for this deployment/i);
  await expect(page.getByRole("textbox",{name:"Your question or answer"})).toHaveValue("Why is andavo different from sono andato?");
  await expect(page.getByRole("button",{name:"Check AI connection again"})).toBeVisible();
});

test("AI tutor explains consent, then sends question after approval",async({page})=>{
  const requests:string[]=[];
  await page.route("**/api/tutor",async route=>{
    if(route.request().method()==="GET")return route.fulfill({json:{state:"ready",provider:"Cloudflare Workers AI",voice:true}});
    requests.push(route.request().postDataJSON().prompt);
    await route.fulfill({json:{provider:"Cloudflare Workers AI",reply:{feedback:"Andavo describes an ongoing past habit.",example:"Andavo a scuola.",nextQuestion:"Can you make a sentence?",uncertain:false}}});
  });
  await page.goto("/#tutor");
  const question="When should I use andavo?";
  await page.getByRole("textbox",{name:"Your question or answer"}).fill(question);
  await page.getByRole("button",{name:"Ask tutor"}).click();
  await expect(page.getByRole("alert")).toContainText(/data-sharing checkbox/i);
  expect(requests).toEqual([]);
  await page.getByRole("checkbox",{name:/Send my prompt and this AI conversation/}).check();
  await page.getByRole("button",{name:"Ask tutor"}).click();
  await expect(page.getByText("Andavo describes an ongoing past habit.")).toBeVisible();
  expect(requests).toEqual([question]);
});
