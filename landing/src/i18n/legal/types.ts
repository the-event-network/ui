export type LegalBlock = string | readonly string[];

export interface LegalSectionContent {
  readonly heading: string;
  readonly blocks: Readonly<Record<string, LegalBlock>>;
}

export interface LegalDocument {
  readonly title: string;
  readonly intro: string;
  readonly sections: Readonly<Record<string, LegalSectionContent>>;
}

export interface LegalDocuments {
  readonly lastUpdated: string;
  readonly privacy: LegalDocument;
  readonly terms: LegalDocument;
  readonly accountDeletion: LegalDocument;
}

export type Localized<T> = T extends string
  ? string
  : T extends readonly string[]
    ? readonly string[]
    : { readonly [K in keyof T]: Localized<T[K]> };
