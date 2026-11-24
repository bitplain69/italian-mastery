// Server-only. The browser never receives provider configuration or credentials.
export function tutorProvider(){
  const selected=process.env.TUTOR_PROVIDER?.trim();
  if(selected==='off')return null;
  if(selected==='workers-ai'){
    const account=process.env.WORKERS_AI_ACCOUNT_ID?.trim();
    const key=process.env.WORKERS_AI_API_TOKEN?.trim();
    if(!account||!/^[a-f0-9]{32}$/i.test(account)||!key)return null;
    return {name:'Cloudflare Workers AI',kind:'workers-ai',key,
      url:'https://api.cloudflare.com/client/v4/accounts/'+account+'/ai/v1/chat/completions',
      model:'@cf/qwen/qwen3.8-27b'} as const;
  }
  // Optional future provider. A key alone does not opt into paid requests.
  const key=process.env.OPENAI_API_KEY?.trim();
  if(selected==='openai'&&process.env.OPENAI_TUTOR_ENABLED==='true'&&key){
    return {name:'OpenAI',kind:'openai',key,url:'https://api.openai.com/v1/responses',
      model:process.env.OPENAI_MODEL||'gpt-4.1-mini'} as const;
  }
  return null;
}
