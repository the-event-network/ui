import type { Language } from "../translations";
import { legalEn } from "./en";
import { legalEs } from "./es";
import type { LegalDocuments } from "./types";

export const legalDocuments: Record<Language, LegalDocuments> = {
  en: legalEn,
  es: legalEs,
};
