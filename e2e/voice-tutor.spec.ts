import {expect,test} from "@playwright/test";

test("ten mocked voice turns keep context, speak in Italian, and handle denied microphone",async({page})=>{
  await page.addInitScript(()=>{
    class Recognition {
      static count=0;
      onresult?: (event: unknown)=>void;
      onerror?: (event: unknown)=>void;
      onend?: ()=>void;
      start(){
        const count=++Recognition.count;
        queueMicrotask(()=>{
          if(count===11) this.onerror?.({error:"not-allowed"});
          else this.onresult?.({results:[{isFinal:true,0:{transcript:"Risposta "+count}}]});
          this.onend?.();
        });
      }
      stop(){this.onend?.();}
      abort(){this.stop();}
    }
    const spoken:{text:string;lang:string;rate:number}[]=[];
    Object.defineProperty(window,"SpeechRecognition",{value:Recognition,configurable:true});
    Object.defineProperty(window,"__spoken",{value:spoken});
    Object.defineProperty(window,"speechSynthesis",{value:{
      getVoices:()=>[],cancel:()=>{},
      speak:(line:SpeechSynthesisUtterance)=>{
        spoken.push({text:line.text,lang:line.lang,rate:line.rate});
        queueMicrotask(()=>line.dispatchEvent(new SpeechSynthesisEvent("end",{utterance:line})));
      },
    },configurable:true});
  });
  const requests: {prompt:string;language:string;voice:{level:string;history:{learner:string;italian:string}[]}}[]=[];
  await page.route("**/api/tutor",async route=>{
    if(route.request().method()==="GET"){
      return route.fulfill({json:{state:"ready",provider:"Cloudflare Workers AI",voice:true}});
    }
    const body=route.request().postDataJSON();
    requests.push(body);
    const spokenItalian="Domanda italiana "+requests.length+"?";
    await route.fulfill({json:{reply:{spokenItalian,feedback:body.language==="bn"?"এটি একটি ব্যাখ্যা।":spokenItalian,example:"",nextQuestion:"",uncertain:false}}});
  });
  await page.goto("/#tutor");
  await page.getByRole("button",{name:"Voice conversation",exact:true}).click();
  await expect(page.getByRole("button",{name:"Start conversation"})).toBeDisabled();
  await page.getByLabel("Level",{exact:true}).selectOption("A2");
  await page.getByLabel("Speaking speed").selectOption("0.65");
  await page.getByLabel("I agree to use these services for this conversation").check();
  await page.getByRole("checkbox",{name:"Automatic turns"}).uncheck();
  await page.getByRole("button",{name:"Start conversation"}).click();
  for(let i=1;i<=10;i++){
    await page.getByRole("button",{name:"Speak Italian"}).click();
    await expect(page.getByRole("textbox",{name:"Transcript or typed reply"})).toHaveValue("Risposta "+i);
    await page.getByRole("button",{name:"Send reply"}).click();
    await expect(page.getByText("Domanda italiana "+i+"?",{exact:true})).toBeVisible();
  }
  expect(requests[9].voice).toMatchObject({level:"A2",history:[...Array.from({length:9},(_,i)=>({
    learner:"Risposta "+(i+1),italian:"Domanda italiana "+(i+1)+"?",
  }))]});
  await page.getByRole("button",{name:"Speak Italian"}).click();
  await expect(page.getByRole("status").filter({hasText:"Microphone access was blocked"})).toBeVisible();
  await page.getByLabel("Explanations",{exact:true}).selectOption("bn");
  await page.getByRole("button",{name:"Explain last reply"}).click();
  await expect(page.getByText("এটি একটি ব্যাখ্যা।",{exact:true})).toBeVisible();
  expect(requests[10].prompt).toContain("Domanda italiana 10?");
  expect(requests[10].voice.history).toHaveLength(10);
  const spoken=await page.evaluate(()=>Reflect.get(window,"__spoken"));
  expect(spoken).toHaveLength(12);
  expect(spoken[0]).toMatchObject({lang:"it-IT",text:"Ciao! Che cosa hai fatto oggi?"});
  expect(spoken[0].rate).toBeCloseTo(.65);
});
