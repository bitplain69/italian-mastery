import {expect, test} from "@playwright/test";

const sections = ["path","curriculum","practice","vocabulary","verbs","grammar","tutor","translator","speaking","reading","school","reviews","exams","progress","dictionary","settings","dashboard"];

test("all navigation links open distinct learning sections without horizontal overflow",async({page,isMobile})=>{
  test.setTimeout(90_000);
  const errors:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.goto("/");
  const headings=new Set<string>();
  for(const section of sections){
    if(isMobile) await page.getByRole("button",{name:"Open navigation",exact:true}).click();
    const link=page.locator('a[href="#'+section+'"]:visible').first();
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp("#"+section+"$"));
    await expect(page.getByRole("main").getByRole("heading",{level:1})).toBeVisible();
    headings.add(await page.getByRole("main").getByRole("heading",{level:1}).innerText());
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),
      "Overflow in "+section).toBeLessThanOrEqual(1);
  }
  expect(headings.size).toBe(sections.length);
  expect(errors).toEqual([]);
});

test("speech practice has a working text route when device audio is unavailable",async({page})=>{
  await page.addInitScript(()=>{
    // Exercise the same capability check used on devices without the speech API.
    Reflect.deleteProperty(window,"speechSynthesis");
    Reflect.deleteProperty(window,"SpeechRecognition");
    Reflect.deleteProperty(window,"webkitSpeechRecognition");
  });
  await page.goto("/#speaking");
  await page.getByRole("button",{name:"Listen in Italian",exact:true}).click();
  await expect(page.getByText(/audio is unavailable/i)).toBeVisible();
  await page.getByRole("button",{name:"Dictate in Italian",exact:true}).click();
  await expect(page.getByText(/dictation is unavailable/i)).toBeVisible();
  await page.getByRole("textbox").fill("Vorrei un caffè, per favore.");
  await page.getByRole("button",{name:"Compare with a model answer"}).click();
  await page.getByRole("button",{name:"Meets the goal",exact:true}).click();
  await page.reload();
  await expect(page.getByRole("textbox")).toHaveValue("Vorrei un caffè, per favore.");
  await expect(page.getByText(/saved self-assessment/i)).toBeVisible();
});
