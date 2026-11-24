import {describe,expect,it} from "vitest";
import {teachingPrompt,validatedConversation} from "../lib/chatgpt-shortcut";

describe("ChatGPT handoff",()=>{
  const link="https://chatgpt.com/c/12345678-1234-1234-1234-123456789abc";
  it("accepts a private conversation URL only",()=>{
    expect(validatedConversation(" "+link+" ")).toBe(link);
    for(const value of [
      link+"?token=example",link+"#fragment",link+"/extra","http://"+link.slice(8),
      link.replace(".com",".com.example.test"),link.replace("://","://user@"),
      "https://chatgpt.com/share/12345678-1234-1234-1234-123456789abc",
      "https://chatgpt.com/?q=go","javascript:alert(1)",
    ])expect(validatedConversation(value)).toBeNull();
  });
  it("uses the selected explanation language and never needs private records",()=>{
    const prompt=teachingPrompt("Quando si usa?", "both", undefined, "Congiuntivo");
    expect(prompt).toContain("English and Bangla");
    expect(prompt).toContain("Congiuntivo");
    expect(prompt).not.toContain("My attempt");
    expect(teachingPrompt("Quando si usa?", "bn", "Credo che sia vero.")).toContain("My attempt: Credo che sia vero.");
  });
});
