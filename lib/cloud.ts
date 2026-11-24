// Server-only transport. Import solely from Next route handlers.
import { isObject } from "./event-format";

export class ApiIssue extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export function cloudConfig() {
  const base = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!base || !key) return null;
  try {
    const url = new URL(base);
    if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) return null;
  } catch { return null; }
  return {base,key};
}
export function tutorEnabled() {
  return Boolean(cloudConfig() && process.env.OPENAI_API_KEY?.trim() && process.env.TUTOR_ALLOWED_EMAILS?.trim());
}
export function tutorAllowed(email: string) {
  return Boolean(email && process.env.TUTOR_ALLOWED_EMAILS?.split(",").some(s=>s.trim().toLowerCase()===email.toLowerCase()));
}
export function checkOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (origin !== new URL(req.url).origin || !req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    throw new ApiIssue(403,"Open the app and try again.");
  }
}
export async function readBody(req: Request, maxBytes: number) {
  checkOrigin(req);
  if (Number(req.headers.get("content-length")) > maxBytes) throw new ApiIssue(413,"The request is too large.");
  const reader = req.body?.getReader();
  if (!reader) throw new ApiIssue(400,"The request is empty.");
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const {done,value} = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length>maxBytes) { await reader.cancel(); throw new ApiIssue(413,"The request is too large."); }
    chunks.push(value);
  }
  const merged = new Uint8Array(length); let offset=0;
  for (const chunk of chunks) {merged.set(chunk,offset); offset+=chunk.length;}
  try { const data: unknown = JSON.parse(new TextDecoder().decode(merged)); if (isObject(data)) return data; }
  catch { /* Report a safe client-facing message. */ }
  throw new ApiIssue(400,"The request could not be read.");
}
export function json(data: unknown,status=200,cookies: string[] = []) {
  const r = Response.json(data,{status,headers:{"Cache-Control":"no-store, private","Vary":"Cookie","X-Content-Type-Options":"nosniff"}});
  for (const cookie of cookies) r.headers.append("Set-Cookie",cookie);
  return r;
}
export function errorReply(e: unknown, cookies: string[] = []) {
  return e instanceof ApiIssue ? json({error:e.message},e.status,cookies) :
    json({error:"The cloud service could not be reached. Your saved practice is available on this device."},503,cookies);
}

export async function service(path: string, opts: RequestInit={}, jwt?:string) {
  const config=cloudConfig();
  if (!config) throw new ApiIssue(503,"Cloud accounts have not been configured for this site.");
  const headers = new Headers(opts.headers);
  headers.set("apikey",config.key); headers.set("Content-Type","application/json");
  if (jwt) headers.set("Authorization","Bearer "+jwt);
  return fetch(config.base+path,{...opts,cache:"no-store",headers,signal:AbortSignal.timeout(14000)});
}

function getCookie(req:Request,name:string) {
  return (req.headers.get("cookie")||"").split(";").map(c=>c.trim()).find(c=>c.startsWith(name+"="))?.slice(name.length+1) || "";
}
function cookie(req:Request,name:string,value:string,age:number) {
  if (!/^[\x21-\x2b\x2d-\x3a\x3c-\x7e]*$/.test(value)) throw new ApiIssue(502,"Sign-in returned an invalid session.");
  return name+"="+value+"; Path=/api; HttpOnly; SameSite=Strict; Max-Age="+age+
    (new URL(req.url).protocol==="https:" || process.env.VERCEL ? "; Secure" : "");
}
export function clearCookies(req:Request) { return ["im_access","im_refresh"].map(k=>cookie(req,k,"",0)); }
export function sessionCookies(req:Request,tokens:unknown) {
  if (!isObject(tokens)||typeof tokens.access_token!=="string"||typeof tokens.refresh_token!=="string") throw new ApiIssue(502,"The sign-in response was incomplete.");
  return [cookie(req,"im_access",tokens.access_token,Math.max(1,Math.min(Number(tokens.expires_in)||3600,86400))),cookie(req,"im_refresh",tokens.refresh_token,60*60*24*30)];
}
export interface CloudUser {id:string; email:string;}
interface Session {user:CloudUser; jwt:string;}
function asUser(raw:unknown):CloudUser {
  if (!isObject(raw)||typeof raw.id!=="string"||typeof raw.email!=="string") throw new ApiIssue(502,"Could not confirm the signed-in account.");
  return {id:raw.id,email:raw.email};
}
export async function session(req:Request,cookies:string[]):Promise<Session|null> {
  let jwt=getCookie(req,"im_access");
  if (jwt) {
    const res=await service("/auth/v1/user",{},jwt);
    if (res.ok) return {jwt,user:asUser(await res.json())};
    if (![401,403].includes(res.status)) throw new ApiIssue(503,"Could not verify the account. Try again when online.");
  }
  const refresh=getCookie(req,"im_refresh"); if (!refresh) return null;
  const res=await service("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:JSON.stringify({refresh_token:refresh})});
  if (!res.ok) {
    if (![400,401,403].includes(res.status)) throw new ApiIssue(503,"Could not refresh sign-in. Try again when online.");
    cookies.push(...clearCookies(req)); return null;
  }
  const tokens = await res.json(); cookies.push(...sessionCookies(req,tokens)); jwt=tokens.access_token;
  return {jwt,user:asUser(tokens.user)};
}
export async function requireSession(req:Request,cookies:string[]) {
  const s=await session(req,cookies);
  if (!s) throw new ApiIssue(401,"Sign in to your study account to continue.");
  return s;
}
