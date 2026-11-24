import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {createHash} from "node:crypto";
import * as account from "../app/api/account/route";
import * as callback from "../app/api/account/callback/route";
import * as sync from "../app/api/sync/route";
import * as tutor from "../app/api/tutor/route";

const learner={id:"21a52ab6-cd9d-4f04-a63c-bf78f98aff50",email:"student@example.test"};
const event={id:"b30544bf-d03c-440b-a178-3bc515547063",kind:"review",key:"ciao",at:"2026-08-12T10:00:00.000Z",data:{correct:true}};
const origin="https://study.example.test";
const upstream=vi.fn<typeof fetch>();
const reply=(body:unknown,status=200)=>Response.json(body,{status});
const testSession={access_token:"test-access",refresh_token:"test-refresh",expires_in:3600,user:learner};
function request(endpoint:string, body?:unknown, signedIn=true) {
  return new Request(origin+"/api/"+endpoint,{
    method:body===undefined?"GET":"POST",
    headers:{"Origin":origin,"Content-Type":"application/json",...(signedIn?{Cookie:"im_access=test-access"}:{})},
    body:body===undefined?undefined:JSON.stringify(body),
  });
}
beforeEach(()=>{
  vi.stubGlobal("fetch",upstream);
  vi.stubEnv("SUPABASE_URL","https://db.example.test");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY","example-publishable");
  vi.stubEnv("TUTOR_PROVIDER","openai");
  vi.stubEnv("OPENAI_TUTOR_ENABLED","true");
  vi.stubEnv("OPENAI_API_KEY","example-provider-key");
  vi.stubEnv("TUTOR_ALLOWED_EMAILS",learner.email);
});
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();upstream.mockReset();});

describe("Magic Link sign-in routes with a controlled provider",()=>{
  it("returns device-only status when unset and does not contact a provider",async()=>{
    vi.stubEnv("SUPABASE_URL","");
    const res=await account.GET(request("account"));
    expect(await res.json()).toEqual({configured:false,user:null,tutor:false});
    expect(upstream).not.toHaveBeenCalled();
  });
  it("validates email before asking a provider to send a link",async()=>{
    const res=await account.POST(request("account",{action:"request",email:"invalid"}));
    expect(res.status).toBe(400);
    expect(upstream).not.toHaveBeenCalled();
  });
  it("blocks cross-origin requests from starting a sign-in",async()=>{
    const res=await account.POST(new Request(origin+"/api/account",{
      method:"POST",headers:{Origin:"https://unrelated.example.test","Content-Type":"application/json"},
      body:JSON.stringify({action:"request",email:learner.email}),
    }));
    expect(res.status).toBe(403);
    expect(upstream).not.toHaveBeenCalled();
  });
  it("keeps a loopback redirect on the browser's original host",async()=>{
    upstream.mockResolvedValueOnce(reply({}));
    const res=await account.POST(new Request("http://localhost:3000/api/account",{
      method:"POST",headers:{Host:"127.0.0.1:3000",Origin:"http://127.0.0.1:3000","Content-Type":"application/json"},
      body:JSON.stringify({action:"request",email:learner.email}),
    }));
    expect(res.status).toBe(200);
    expect(new URL(String(upstream.mock.calls[0][0])).searchParams.get("redirect_to"))
      .toBe("http://127.0.0.1:3000/api/account/callback");
  });
  it("handles a provider delay without reporting a successful email",async()=>{
    upstream.mockResolvedValueOnce(reply({},429));
    const res=await account.POST(request("account",{action:"request",email:learner.email}));
    expect(res.status).toBe(429);
    expect((await res.json()).error).toMatch(/wait/i);
    expect(res.headers.getSetCookie()).toEqual([]);
  });
  it("requests the default link using PKCE and exchanges the callback in the requesting browser",async()=>{
    upstream.mockResolvedValueOnce(reply({})).mockResolvedValueOnce(reply(testSession)).mockResolvedValueOnce(reply(learner));
    const start=await account.POST(request("account",{action:"request",email:learner.email,
      redirect_to:"https://unrelated.example.test"},false));
    expect(await start.json()).toEqual({ok:true});
    const [pending]=start.headers.getSetCookie();
    const browserCookie=pending.split(";")[0];
    const verifier=browserCookie.slice("im_pkce=".length);
    expect(pending).toMatch(/^im_pkce=[A-Za-z0-9_-]{43}; Path=\/api; HttpOnly; SameSite=Lax; Max-Age=3600; Secure$/);
    expect(upstream.mock.calls[0][0]).toBe("https://db.example.test/auth/v1/otp?redirect_to="+encodeURIComponent(origin+"/api/account/callback"));
    expect(JSON.parse(String(upstream.mock.calls[0][1]?.body))).toEqual({
      email:learner.email,create_user:true,code_challenge_method:"s256",
      code_challenge:createHash("sha256").update(verifier).digest("base64url"),
    });
    const res=await callback.GET(new Request(origin+"/api/account/callback?code=once&next=https://unrelated.example.test",{
      headers:{Cookie:browserCookie},
    }));
    expect(upstream.mock.calls[1][0]).toBe("https://db.example.test/auth/v1/token?grant_type=pkce");
    expect(JSON.parse(String(upstream.mock.calls[1][1]?.body))).toEqual({auth_code:"once",code_verifier:verifier});
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("/#settings");
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(res.headers.get("referrer-policy")).toBe("no-referrer");
    expect(await res.text()).toBe("");
    const cookies=res.headers.getSetCookie();
    expect(cookies).toHaveLength(3);
    expect(cookies.slice(0,2).every(s=>s.includes("HttpOnly")&&s.includes("Secure")&&s.includes("SameSite=Strict"))).toBe(true);
    expect(cookies[2]).toMatch(/^im_pkce=;.*Max-Age=0/);
    const active=await account.GET(new Request(origin+"/api/account",{headers:{Cookie:cookies[0].split(";")[0]}}));
    expect(await active.json()).toMatchObject({user:learner});
  });
  it("rejects a callback in a different browser without contacting Supabase",async()=>{
    const res=await callback.GET(new Request(origin+"/api/account/callback?code=elsewhere"));
    expect(res.headers.get("location")).toBe("/#settings?auth=link-failed");
    expect(res.headers.getSetCookie()).toEqual([]);
    expect(upstream).not.toHaveBeenCalled();
  });
  it("ignores a provider error and rejects ambiguous codes without exchanging them",async()=>{
    const headers={Cookie:"im_pkce="+"a".repeat(43)};
    for(const query of ["error=access_denied&error_code=otp_expired","code=one&code=two"]){
      const res=await callback.GET(new Request(origin+"/api/account/callback?"+query,{headers}));
      expect(res.headers.get("location")).toBe("/#settings?auth=link-failed");
      expect(res.headers.getSetCookie()).toEqual([]);
    }
    expect(upstream).not.toHaveBeenCalled();
  });
  it("rejects an expired or replayed exchange without replacing an existing session",async()=>{
    upstream.mockResolvedValueOnce(reply({},400));
    const res=await callback.GET(new Request(origin+"/api/account/callback?code=expired",{
      headers:{Cookie:"im_pkce="+"a".repeat(43)+"; im_access=test-access"},
    }));
    expect(res.headers.get("location")).toBe("/#settings?auth=link-failed");
    expect(res.headers.getSetCookie()).toEqual([]);
  });
  it("refreshes the verified account when the access cookie expires",async()=>{
    upstream.mockResolvedValueOnce(reply(testSession));
    const res=await account.GET(new Request(origin+"/api/account",{headers:{Cookie:"im_refresh=previous-refresh"}}));
    expect(upstream.mock.calls[0][0]).toBe("https://db.example.test/auth/v1/token?grant_type=refresh_token");
    expect(JSON.parse(String(upstream.mock.calls[0][1]?.body))).toEqual({refresh_token:"previous-refresh"});
    expect(await res.json()).toMatchObject({user:learner});
    expect(res.headers.getSetCookie()).toHaveLength(2);
  });
  it("revokes the signed-in session and clears both session cookies and any pending link",async()=>{
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(new Response(null,{status:204}));
    const res=await account.POST(request("account",{action:"logout"}));
    expect(res.status).toBe(200);
    expect(upstream.mock.calls[1][0]).toBe("https://db.example.test/auth/v1/logout?scope=local");
    const cookies=res.headers.getSetCookie();
    expect(cookies.map(cookie=>cookie.split(";")[0])).toEqual(["im_access=","im_refresh=","im_pkce="]);
    expect(cookies.every(cookie=>cookie.includes("Max-Age=0"))).toBe(true);
  });
});

describe("sync route with a controlled database transport",()=>{
  it("requires a session and verifies the intended owner before syncing",async()=>{
    const body={owner:learner.id,events:[event]};
    expect((await sync.POST(request("sync",body,false))).status).toBe(401);
    upstream.mockResolvedValueOnce(reply(learner));
    expect((await sync.POST(request("sync",{...body,owner:"previous-owner"}))).status).toBe(409);
    expect(upstream).toHaveBeenCalledTimes(1);
  });
  it("maps rows, uses deduplicating uploads, and returns the saved learning record",async()=>{
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(new Response(null,{status:201})).mockResolvedValueOnce(reply([{
      id:event.id,kind:event.kind,event_key:event.key,happened_at:event.at,data:event.data,
    }]));
    const res=await sync.POST(request("sync",{owner:learner.id,events:[event]}));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({events:[event],next:null});
    const options=upstream.mock.calls[1][1]!;
    expect(new Headers(options.headers).get("prefer")).toContain("resolution=ignore-duplicates");
    expect(JSON.parse(String(options.body))[0].user_id).toBe(learner.id);
  });
  it("reports an upload failure so the client can keep its pending batch",async()=>{
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(reply({},503));
    const res=await sync.POST(request("sync",{owner:learner.id,events:[event]}));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/queued/i);
  });
});
describe("tutor route with a controlled AI transport",()=>{
  const body={mode:"Translate",prompt:"What does “aspetto” mean?"};
  function configureWorkersAI() {
    vi.stubEnv("TUTOR_PROVIDER","workers-ai");
    vi.stubEnv("WORKERS_AI_ACCOUNT_ID","a".repeat(32));
    vi.stubEnv("WORKERS_AI_API_TOKEN","mock-provider-token");
  }
  it("does not enable the separately billed provider from a key alone",async()=>{
    vi.stubEnv("OPENAI_TUTOR_ENABLED","false");
    expect(await (await tutor.GET(request("tutor"))).json()).toEqual({state:"unconfigured",settings:["OPENAI_TUTOR_ENABLED"]});
    expect(upstream).not.toHaveBeenCalled();
  });
  it("reports unconfigured tutoring explicitly",async()=>{
    vi.stubEnv("OPENAI_API_KEY","");
    expect(await (await tutor.GET(request("tutor"))).json()).toEqual({state:"unconfigured",settings:["OPENAI_API_KEY"]});
    expect((await tutor.POST(request("tutor",body))).status).toBe(503);
    expect(upstream).not.toHaveBeenCalled();
  });
  it("reports invalid configuration by setting name without revealing values",async()=>{
    configureWorkersAI();
    vi.stubEnv("WORKERS_AI_ACCOUNT_ID","mistaken-sensitive-value");
    vi.stubEnv("TUTOR_ALLOWED_EMAILS"," , ");
    expect(await (await tutor.GET(request("tutor",undefined,false))).json()).toEqual({
      state:"unconfigured",settings:["WORKERS_AI_ACCOUNT_ID","TUTOR_ALLOWED_EMAILS"],
    });
    expect(upstream).not.toHaveBeenCalled();
  });
  it("distinguishes sign-in, account access, and a configured Cloudflare connection",async()=>{
    configureWorkersAI();
    const res=await tutor.GET(request("tutor",undefined,false));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({state:"sign-in-required",provider:"Cloudflare Workers AI"});
    expect((await tutor.POST(request("tutor",body,false))).status).toBe(401);
    upstream.mockResolvedValueOnce(reply({...learner,email:"another@example.test"})).mockResolvedValueOnce(reply(learner));
    expect(await (await tutor.GET(request("tutor"))).json()).toEqual({state:"restricted",provider:"Cloudflare Workers AI"});
    expect(await (await tutor.GET(request("tutor"))).json()).toEqual({state:"ready",provider:"Cloudflare Workers AI",voice:true});
    expect(upstream).toHaveBeenCalledTimes(2);
  });
  it("passes a Bangla question and recent turns to Cloudflare and returns its validated answer",async()=>{
    configureWorkersAI();
    const result={feedback:"Aspetto মানে আমি অপেক্ষা করি।",example:"Aspetto il treno.",nextQuestion:"",uncertain:false};
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(reply(true)).mockResolvedValueOnce(reply({
      choices:[{finish_reason:"stop",message:{content:JSON.stringify(result)}}],
    }));
    const conversation=["Learner: Come si dice aspettare?","Tutor: It means to wait."];
    const res=await tutor.POST(request("tutor",{...body,language:"bn",context:{conversation},detailed:true}));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({reply:result,provider:"Cloudflare Workers AI"});
    const [url,options]=upstream.mock.calls[2];
    expect(String(url)).toBe("https://api.cloudflare.com/client/v4/accounts/"+"a".repeat(32)+"/ai/v1/chat/completions");
    expect(new Headers(options?.headers).get("Authorization")).toBe("Bearer mock-provider-token");
    const payload=JSON.parse(String(options?.body));
    expect(JSON.parse(payload.messages[1].content)).toMatchObject({
      language:"bn",learnerMessage:body.prompt,context:{conversation},detail:expect.stringContaining("worked example"),
    });
  });
  it("describes a rejected Cloudflare token without echoing the upstream error",async()=>{
    configureWorkersAI();
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(reply(true)).mockResolvedValueOnce(reply({
      errors:[{message:"Sensitive upstream diagnostic"}],
    },403));
    const res=await tutor.POST(request("tutor",body));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({error:expect.stringContaining("rejected the server credentials")});
  });
  it("does not call the AI provider once the daily budget is exhausted",async()=>{
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(reply(false));
    expect((await tutor.POST(request("tutor",body))).status).toBe(429);
    expect(upstream).toHaveBeenCalledTimes(2);
  });
  it("discards unusable provider feedback",async()=>{
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(reply(true)).mockResolvedValueOnce(reply({
      status:"completed",output:[{content:[{type:"output_text",text:"an unexpected response"}]}],
    }));
    const res=await tutor.POST(request("tutor",body));
    expect(res.status).toBe(502);
    expect((await res.json()).error).toMatch(/verifiable/);
  });
  it("requires explicit Workers AI configuration and fails safely at quota",async()=>{
    vi.stubEnv("TUTOR_PROVIDER","workers-ai");
    vi.stubEnv("WORKERS_AI_ACCOUNT_ID","a".repeat(32));
    vi.stubEnv("WORKERS_AI_API_TOKEN","mock-provider-token");
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(reply(true)).mockResolvedValueOnce(reply({},429));
    const res=await tutor.POST(request("tutor",{...body,language:"both"}));
    expect(res.status).toBe(429);
    const [url,options]=upstream.mock.calls[2];
    expect(String(url)).toMatch(/^https:\/\/api.cloudflare.com\/client\/v4\//);
    expect(options?.redirect).toBe("error");
    const sent=JSON.parse(String(options?.body));
    expect(sent.model).toBe("@cf/qwen/qwen3.8-27b");
    expect(sent.messages[1].content).toContain('"language":"both"');
    expect(await res.text()).not.toContain("mock-provider-token");
  });
  it("validates a spoken turn and sends only bounded recent context to Workers AI",async()=>{
    vi.stubEnv("TUTOR_PROVIDER","workers-ai");
    vi.stubEnv("WORKERS_AI_ACCOUNT_ID","a".repeat(32));
    vi.stubEnv("WORKERS_AI_API_TOKEN","mock-provider-token");
    const result={spokenItalian:"Vai spesso in biblioteca?",feedback:"গ্রন্থাগার মানে biblioteca।",example:"",nextQuestion:"",uncertain:false};
    const history=Array.from({length:12},(_,i)=>({learner:"Turn "+i,italian:"c".repeat(510),privateData:"discard me"}));
    const payload={mode:"Conversation",prompt:"Sono andato in biblioteca.",language:"bn",voice:{level:"A2",corrections:true,history}};
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(reply(true)).mockResolvedValueOnce(reply({
      choices:[{finish_reason:"stop",message:{content:JSON.stringify(result)}}],
    }));
    const res=await tutor.POST(request("tutor",payload));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({reply:result,provider:"Cloudflare Workers AI"});
    const sent=JSON.parse(String(upstream.mock.calls[2][1]?.body));
    const input=JSON.parse(sent.messages[1].content);
    expect(sent.response_format.json_schema.schema.required).toContain("spokenItalian");
    expect(input).toMatchObject({language:"bn",voice:{level:"A2",corrections:true,opening:"Ciao! Che cosa hai fatto oggi?"}});
    expect(input.voice.recentTurns).toHaveLength(10);
    expect(input.voice.recentTurns[0]).toEqual({learner:"Turn 2",italian:"c".repeat(500)});
  });
  it("rejects invalid voice settings before quota and never sends a voice request to OpenAI",async()=>{
    const payload={mode:"Conversation",prompt:"Ciao!"};
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(reply(learner));
    expect((await tutor.POST(request("tutor",{...payload,voice:{level:"C2",corrections:true}}))).status).toBe(400);
    expect((await tutor.POST(request("tutor",{...payload,voice:{level:"A1",corrections:true}}))).status).toBe(503);
    expect(upstream).toHaveBeenCalledTimes(2);
  });
  it("validates all three translations and does not include study history",async()=>{
    const result={italian:"Ho fame.",english:"I am hungry.",bangla:"আমার ক্ষুধা লেগেছে।",breakdown:"fame = hunger",grammar:"Ho is present tense.",feedback:"Translated.",example:"",nextQuestion:"",uncertain:false};
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(reply(true)).mockResolvedValueOnce(reply({
      status:"completed",output:[{content:[{type:"output_text",text:JSON.stringify(result)}]}],
    }));
    const res=await tutor.POST(request("tutor",{mode:"Translate",translation:"bn",prompt:result.bangla,context:{currentLesson:"private"}}));
    expect(res.status).toBe(200);
    expect((await res.json()).reply).toEqual(result);
    const body=JSON.parse(String(upstream.mock.calls[2][1]?.body));
    expect(JSON.parse(body.input)).toEqual({mode:"Translate",language:"en",learnerMessage:result.bangla,sourceLanguage:"bn"});
  });
  it("returns the validated tutor output with no fabricated performance points",async()=>{
    const result={feedback:"Aspetto can mean “I wait” or “appearance”, depending on context.",example:"Aspetto il treno.",nextQuestion:"Which use fits the example?",uncertain:false};
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(reply(true)).mockResolvedValueOnce(reply({
      status:"completed",output:[{content:[{type:"output_text",text:JSON.stringify(result)}]}],
    }));
    const res=await tutor.POST(request("tutor",body));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({reply:result,provider:"OpenAI"});
  });
});
