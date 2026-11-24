import {getCookie,service,sessionCookies,verifierCookie,verifierCookieName} from "../../../../lib/cloud";

export const dynamic="force-dynamic";

function settingsRedirect(success:boolean,cookies:string[]=[]){
  const response=new Response(null,{status:303,headers:{
    "Location":success?"/#settings":"/#settings?auth=link-failed",
    "Cache-Control":"no-store, private",
    "Referrer-Policy":"no-referrer",
  }});
  for (const cookie of cookies) response.headers.append("Set-Cookie",cookie);
  return response;
}

export async function GET(req:Request){
  const query=new URL(req.url).searchParams;
  const code=query.get("code");
  const verifier=getCookie(req,verifierCookieName);
  if (query.has("error")||query.has("error_code")||query.getAll("code").length!==1||
      !code||!/^[A-Za-z0-9_-]{1,256}$/.test(code)||!/^[A-Za-z0-9_-]{43}$/.test(verifier)) {
    return settingsRedirect(false);
  }

  try {
    const response=await service("/auth/v1/token?grant_type=pkce",{
      method:"POST",
      body:JSON.stringify({auth_code:code,code_verifier:verifier}),
    });
    if (!response.ok) return settingsRedirect(false);
    const cookies=sessionCookies(req,await response.json());
    return settingsRedirect(true,[...cookies,verifierCookie(req,"")]);
  } catch {
    return settingsRedirect(false);
  }
}
