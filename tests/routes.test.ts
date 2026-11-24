import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import * as account from "../app/api/account/route";
import * as sync from "../app/api/sync/route";
import * as tutor from "../app/api/tutor/route";

const learner={id:"21a52ab6-cd9d-4f04-a63c-bf78f98aff50",email:"student@example.test"};
const event={id:"b30544bf-d03c-440b-a178-3bc515547063",kind:"review",key:"ciao",at:"2026-08-12T10:00:00.000Z",data:{correct:true}};
const origin="https://study.example.test";
const upstream=vi.fn<typeof fetch>();
const reply=(body:unknown,status=200)=>Response.json(body,{status});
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
  vi.stubEnv("OPENAI_API_KEY","example-provider-key");
  vi.stubEnv("TUTOR_ALLOWED_EMAILS",learner.email);
});
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();upstream.mockReset();});

describe("email sign-in routes with a controlled provider",()=>{
  it("returns device-only status when unset and does not contact a provider",async()=>{
    vi.stubEnv("SUPABASE_URL","");
    const res=await account.GET(request("account"));
    expect(await res.json()).toEqual({configured:false,user:null,tutor:false});
    expect(upstream).not.toHaveBeenCalled();
  });
  it("validates email before asking a provider to send a code",async()=>{
    const res=await account.POST(request("account",{action:"request",email:"invalid"}));
    expect(res.status).toBe(400);
    expect(upstream).not.toHaveBeenCalled();
  });
  it("handles a provider delay without reporting a successful email",async()=>{
    upstream.mockResolvedValueOnce(reply({},429));
    const res=await account.POST(request("account",{action:"request",email:learner.email}));
    expect(res.status).toBe(429);
    expect((await res.json()).error).toMatch(/wait/i);
  });
  it("keeps the returned session out of the JSON response and sets secure cookies",async()=>{
    upstream.mockResolvedValueOnce(reply({access_token:"test-access",refresh_token:"test-refresh",expires_in:3600}));
    const res=await account.POST(request("account",{action:"verify",email:learner.email,code:"123456"}));
    expect(await res.json()).toEqual({ok:true});
    const cookies=res.headers.getSetCookie();
    expect(cookies).toHaveLength(2);
    expect(cookies.every(s=>s.includes("HttpOnly")&&s.includes("Secure")&&s.includes("SameSite=Strict"))).toBe(true);
  });
  it("reports an expired sign-in code without setting a session",async()=>{
    upstream.mockResolvedValueOnce(reply({},403));
    const res=await account.POST(request("account",{action:"verify",email:learner.email,code:"123456"}));
    expect(res.status).toBe(400);
    expect(res.headers.getSetCookie()).toEqual([]);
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
  it("reports unconfigured tutoring explicitly",async()=>{
    vi.stubEnv("OPENAI_API_KEY","");
    expect(await (await tutor.GET(request("tutor"))).json()).toEqual({state:"unconfigured"});
    expect((await tutor.POST(request("tutor",body))).status).toBe(503);
    expect(upstream).not.toHaveBeenCalled();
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
  it("returns the validated tutor output with no fabricated performance points",async()=>{
    const result={feedback:"Aspetto can mean “I wait” or “appearance”, depending on context.",example:"Aspetto il treno.",nextQuestion:"Which use fits the example?",uncertain:false};
    upstream.mockResolvedValueOnce(reply(learner)).mockResolvedValueOnce(reply(true)).mockResolvedValueOnce(reply({
      status:"completed",output:[{content:[{type:"output_text",text:JSON.stringify(result)}]}],
    }));
    const res=await tutor.POST(request("tutor",body));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({reply:result});
  });
});
