import type {LearningLanguage} from "./learning-language";

export const chatGPT = "https://chatgpt.com/";
export const chatGPTPreference = "italian-mastery.chatgpt-conversation";

export function validatedConversation(value:string):string|null {
  try {
    const url=new URL(value.trim());
    if(url.origin!=="https://chatgpt.com"||url.username||url.password||url.search||url.hash)return null;
    return /^\/c\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\/?$/i.test(url.pathname)?url.href:null;
  } catch {
    return null;
  }
}

const languageNames:Record<LearningLanguage,string>={en:"English",bn:"Bangla (বাংলা)",both:"English and Bangla (বাংলা)",it:"simple Italian"};

export function teachingPrompt(question:string,language:LearningLanguage,answer?:string,context?:string):string {
  return [
    "Help me learn Italian. Explain in "+languageNames[language]+", keeping examples in Italian.",
    "Question or task: "+question.trim().slice(0,900),
    context?.trim()&&"Grammar or vocabulary focus: "+context.trim().slice(0,300),
    answer?.trim()&&"My attempt: "+answer.trim().slice(0,1800),
    "Explain why, give one short example, and ask me one follow-up question.",
  ].filter(Boolean).join("\n\n");
}

export function savedChatGPT():string|null {
  try { return validatedConversation(localStorage.getItem(chatGPTPreference)??""); }
  catch { return null; }
}
