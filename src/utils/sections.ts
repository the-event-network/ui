import Paginated from "@/interfaces/Paginated";
import EventResponse from "@/interfaces/responses/Event";

export interface SectionResult<T> {
  data: T[];
  error: unknown;
}

export interface PersonalSections {
  recommended: SectionResult<EventResponse>;
  myEvents: SectionResult<EventResponse>;
  created: SectionResult<EventResponse>;
}

export async function loadSection<T>(
  fetcher: () => Promise<Paginated<T>>,
): Promise<SectionResult<T>> {
  try {
    const { data } = await fetcher();
    return { data, error: null };
  } catch (error) {
    return { data: [], error };
  }
}

export async function loadPersonalSections(fetchers: {
  recommended: () => Promise<Paginated<EventResponse>>;
  myEvents: () => Promise<Paginated<EventResponse>>;
  created: () => Promise<Paginated<EventResponse>>;
}): Promise<PersonalSections> {
  const [recommended, myEvents, created] = await Promise.all([
    loadSection(fetchers.recommended),
    loadSection(fetchers.myEvents),
    loadSection(fetchers.created),
  ]);
  return { recommended, myEvents, created };
}
