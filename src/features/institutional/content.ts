import aboutFr from "@/content/fr/about.md?raw";
import missionFr from "@/content/fr/mission.md?raw";
import documentationFr from "@/content/fr/documentation.md?raw";
import termsFr from "@/content/fr/terms.md?raw";
import privacyFr from "@/content/fr/privacy.md?raw";
import faqFr from "@/content/fr/faq.json";
import aboutEn from "@/content/en/about.md?raw";
import missionEn from "@/content/en/mission.md?raw";
import documentationEn from "@/content/en/documentation.md?raw";
import termsEn from "@/content/en/terms.md?raw";
import privacyEn from "@/content/en/privacy.md?raw";
import faqEn from "@/content/en/faq.json";

export type Language = "fr" | "en";
export type DocumentKey = "about" | "mission" | "documentation" | "terms" | "privacy";
export interface FaqQuestion { id: string; question: string; answer: string[] }
export interface FaqCategory { id: string; title: string; questions: FaqQuestion[] }
export interface FaqContent { title: string; intro: string; categories: FaqCategory[] }

const documents = {
  fr: { about: aboutFr, mission: missionFr, documentation: documentationFr, terms: termsFr, privacy: privacyFr },
  en: { about: aboutEn, mission: missionEn, documentation: documentationEn, terms: termsEn, privacy: privacyEn },
};

export function getDocument(key: DocumentKey, language: Language): string {
  return documents[language][key];
}

export function getFaq(language: Language): FaqContent {
  return (language === "fr" ? faqFr : faqEn) as FaqContent;
}
