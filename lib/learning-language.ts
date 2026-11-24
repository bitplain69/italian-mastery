export const languageLabels = {en:'English',bn:'বাংলা',both:'English + বাংলা',it:'Italian immersion mode'} as const;
export type LearningLanguage = keyof typeof languageLabels;
export function isLearningLanguage(value:unknown):value is LearningLanguage {
  return typeof value==='string' && Object.hasOwn(languageLabels,value);
}
