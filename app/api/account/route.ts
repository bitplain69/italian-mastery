import {createHash,randomBytes} from "node:crypto";
import {ApiIssue,appOrigin,clearCookies,cloudConfig,errorReply,json,readBody,service,session,tutorAllowed,tutorEnabled,verifierCookie} from "../../../lib/cloud";
export const dynamic="force-dynamic";
export async function GET(req:Request) {
  const cookies:string[]=[];
  try {
    if (!cloudConfig()) return json({configured:false,user:null,tutor:false});
    const s=await session(req,cookies);
    return json({configured:true,user:s?.user??null,tutor:tutorEnabled(),tutorAllowed:s?tutorAllowed(s.user.email):false},200,cookies);
  } catch(e){return errorReply(e,cookies);}
}
export async function POST(req:Request) {
  const cookies:string[]=[];
  try {
    const data=await readBody(req,4096);
    if (data.action==="logout") {
      const s=await session(req,cookies);
      if (s) {
        const r=await service("/auth/v1/logout?scope=local",{method:"POST"},s.jwt);
        if (!r.ok && r.status!==401) throw new ApiIssue(503,"Sign-out is pending. Reconnect and try again.");
      }
      return json({ok:true},200,[...clearCookies(req),verifierCookie(req,"")]);
    }
    if (data.action!=="request") throw new ApiIssue(400,"Unknown account action.");
    if (typeof data.email!=="string"||data.email.length>254||!/^\S+@\S+\.\S+$/.test(data.email)) throw new ApiIssue(400,"Enter a valid email address.");
    const email=data.email.trim().toLowerCase();
    const verifier=randomBytes(32).toString("base64url");
    const challenge=createHash("sha256").update(verifier).digest("base64url");
    const callback=new URL("/api/account/callback",appOrigin(req));
    const params=new URLSearchParams({redirect_to:callback.href});
    const response=await service("/auth/v1/otp?"+params,{
      method:"POST",
      body:JSON.stringify({email,create_user:true,code_challenge:challenge,code_challenge_method:"s256"}),
    });
    if (!response.ok) throw new ApiIssue(response.status===429?429:503,response.status===429?
      "Wait before requesting another sign-in link.":
      "Could not send a sign-in link. Check the address and try again. With Supabase’s default mailer, use a project team email.");
    return json({ok:true},200,[verifierCookie(req,verifier)]);
  } catch(e){return errorReply(e,cookies);}
}
