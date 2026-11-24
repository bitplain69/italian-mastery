import {isObject} from "./event-format";
import {isTutorReply, type TutorReply} from "./tutor-format";

export const translationLanguages = {it:"Italian",en:"English",bn:"বাংলা"} as const;
export type TranslationLanguage = keyof typeof translationLanguages;
export const translationFields = ["italian","english","bangla","breakdown","grammar"] as const;
export type TranslationReply = TutorReply & Record<typeof translationFields[number],string>;

export function isTranslationLanguage(input:unknown):input is TranslationLanguage {
  return input === "it" || input === "en" || input === "bn";
}
export function isTranslationReply(value:unknown):value is TranslationReply {
  return isObject(value) && isTutorReply(value) && translationFields.every(key=>
    typeof value[key] === "string" && value[key].length <= 2500 &&
    (key === "breakdown" || key === "grammar" || value[key].trim().length > 0));
}
