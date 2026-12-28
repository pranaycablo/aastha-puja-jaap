// A script check can catch wrong-script results. It cannot certify meaning.
const devanagari = /[\u0904-\u0939]/;
const scripts: Record<string, RegExp> = {
  hi:devanagari, sa:devanagari, ne:devanagari, mr:devanagari, mai:devanagari, kok:devanagari,
  en:/[a-z]/i, bn:/[\u0985-\u09b9]/, as:/[\u0985-\u09b9\u09f0\u09f1]/,
  gu:/[\u0a85-\u0ab9]/, pa:/[\u0a05-\u0a39]/, or:/[\u0b05-\u0b39]/,
  ta:/[\u0b85-\u0bb9]/, te:/[\u0c05-\u0c39]/, kn:/[\u0c85-\u0cb9]/, ml:/[\u0d05-\u0d39]/
};
export function readableMeaning(text:string|undefined, language:string, source:string) {
  const value = text?.trim();
  if (!value || value === source.trim() || !scripts[language]?.test(value)) return '';
  if (/^(Rigveda Mandala|Atharvaveda Kanda|Yajurveda Adhyaya|Samaveda Mantra|Mahabharata \d+\.|TRANSLATION_PENDING|<!doctype|<html)/i.test(value)) return '';
  return value;
}
