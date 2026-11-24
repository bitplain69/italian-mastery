import {isObject} from "./event-format";
import {isTutorReply, type TutorReply} from "./tutor-format";

export const voiceLevels = ["A1", "A2", "B1"] as const;
export type VoiceLevel = typeof voiceLevels[number];

export function isVoiceLevel(value: unknown): value is VoiceLevel {
  return voiceLevels.some(level => level === value);
}

export const voiceGreeting: Record<VoiceLevel, string> = {
  A1: "Ciao! Come ti chiami?",
  A2: "Ciao! Che cosa hai fatto oggi?",
  B1: "Ciao! Parlami di qualcosa che vorresti imparare. Perché ti interessa?",
};

export const voiceScenarios = ["Open conversation","At a café","At school","Getting around"] as const;
export type VoiceScenario = typeof voiceScenarios[number];

export function isVoiceScenario(value:unknown):value is VoiceScenario {
  return voiceScenarios.some(scenario=>scenario===value);
}

export function openingLine(level:VoiceLevel,scenario:VoiceScenario):string {
  switch(scenario){
    case "At a café": return "Buongiorno! Che cosa desideri?";
    case "At school": return "Ciao! Qual è la tua materia preferita?";
    case "Getting around": return "Buongiorno! Dove vuoi andare?";
    default: return voiceGreeting[level];
  }
}

export interface VoiceReply extends TutorReply {
  spokenItalian: string;
}

export function isVoiceReply(value: unknown): value is VoiceReply {
  return isObject(value) && isTutorReply(value) && typeof value.spokenItalian === "string" &&
    value.spokenItalian.trim().length > 0 && value.spokenItalian.length <= 700;
}

export interface VoiceTurn {
  learner: string;
  italian: string;
  explanation?: string;
}

export function voiceHistory(value: unknown): VoiceTurn[] {
  if (!Array.isArray(value)) return [];
  return value.slice(-10).flatMap(turn => {
    if (!isObject(turn) || typeof turn.learner !== "string" || typeof turn.italian !== "string") return [];
    return [{
      learner: turn.learner.slice(0, 400),
      italian: turn.italian.slice(0, 500),
      ...(typeof turn.explanation === "string" && turn.explanation ? {explanation: turn.explanation.slice(0, 400)} : {}),
    }];
  });
}

export interface VoiceRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: {results: ArrayLike<{isFinal: boolean; 0: {transcript: string}}>}) => void) | null;
  onerror: ((event: {error: string}) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export function makeVoiceRecognition(browser: Window): VoiceRecognition | undefined {
  const extensions = browser as Window & {
    SpeechRecognition?: new () => VoiceRecognition;
    webkitSpeechRecognition?: new () => VoiceRecognition;
  };
  const Recognition = extensions.SpeechRecognition ?? extensions.webkitSpeechRecognition;
  if (!Recognition || !browser.isSecureContext) return;
  const recognition = new Recognition();
  recognition.lang = "it-IT";
  recognition.continuous = false;
  recognition.interimResults = true;
  return recognition;
}

export function microphoneMessage(error: string): string {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone access was blocked. Allow it in your browser’s site settings, or type a reply.";
    case "audio-capture": return "No microphone was available. Check your device input, or type a reply.";
    case "no-speech": return "No speech was detected. Try again or type a reply.";
    case "network": return "The browser’s speech service is unavailable. Try again online or type a reply.";
    case "language-not-supported":
    case "language-unavailable": return "This browser’s speech service could not recognize Italian. Type a reply instead.";
    default: return "The microphone could not transcribe this turn. Try again or type a reply.";
  }
}
