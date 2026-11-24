import {expect,test} from "@playwright/test";

test("a C2 pilot, a saved checkpoint and a writing draft coexist with the original course",async({page})=>{
  await page.goto("/#curriculum");
  await page.getByRole("button",{name:"C2",exact:true}).click();
  await expect(page.getByText("Pilot unit",{exact:true})).toBeVisible();
  const answers=[
    "Scambia l’ordine del cartello per l’adempimento della promessa, con ironia",
    "Rende ambigua la promessa mettendo in discussione chi controlli il tempo",
    "La promessa era impeccabile: avevano persino raddrizzato il cartello.",
    "spiccava",
  ];
  for(let i=0;i<answers.length;i++){
    if(i===1)await page.getByRole("button",{name:"Show transcript"}).click();
    await page.getByRole("button",{name:answers[i],exact:true}).click();
    await page.getByRole("button",{name:i===3?"Save checkpoint":"Next question"}).click();
  }
  await expect(page.getByText("4 / 4",{exact:true})).toBeVisible();
  await page.getByRole("textbox",{name:/Writing prompt/}).fill("L’ordine del cartello sottolinea il contrasto.");
  await page.getByRole("button",{name:"Save draft"}).click();
  await page.reload();
  await page.getByRole("button",{name:/^C2/}).click();
  await expect(page.getByRole("textbox",{name:/Writing prompt/})).toHaveValue("L’ordine del cartello sottolinea il contrasto.");
  await page.getByRole("link",{name:"Ask for writing feedback"}).click();
  await expect(page.getByRole("textbox",{name:/Your question or answer/})).toHaveValue(/C2 Italian writing task/);
  await page.goto("/#path");
  await expect(page.getByRole("button",{name:"Open day 1",exact:true})).toBeVisible();
});
