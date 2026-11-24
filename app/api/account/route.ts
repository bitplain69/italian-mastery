import {ApiIssue,clearCookies,cloudConfig,errorReply,json,readBody,service,session,sessionCookies,tutorAllowed,tutorEnabled} from "../../../lib/cloud";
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
      return json({ok:true},200,clearCookies(req));
    }
    if (typeof data.email!=="string"||data.email.length>254||!/^\S+@\S+\.\S+$/.test(data.email)) throw new ApiIssue(400,"Enter a valid email address.");
    const email=data.email.trim().toLowerCase();
    if(data.action==="request") {
      const r=await service("/auth/v1/otp",{method:"POST",body:JSON.stringify({email,create_user:true})});
      if (!r.ok) throw new ApiIssue(r.status===429?429:503,r.status===429?"Wait before requesting another code.":"Email sign-in could not send a code. Check the site's email settings and try again.");
      return json({ok:true});
    }
    if(data.action==="verify") {
      if(typeof data.code!=="string"||!/^\d{6,10}$/.test(data.code)) throw new ApiIssue(400,"Enter the code from your email.");
      const r=await service("/auth/v1/verify",{method:"POST",body:JSON.stringify({type:"email",email,token:data.code})});
      if (!r.ok) throw new ApiIssue(r.status===429?429:r.status>=500?503:400,r.status===429?"Too many attempts. Wait before trying again.":r.status>=500?"Email sign-in is temporarily unavailable.":"This code is incorrect or has expired. Request a fresh code.");
      return json({ok:true},200,sessionCookies(req,await r.json()));
    }
    throw new ApiIssue(400,"Unknown account action.");
  } catch(e){return errorReply(e,cookies);}
}
