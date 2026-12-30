import EventResponse from "@/interfaces/responses/Event";
import Paginated from "@/interfaces/Paginated";
import { loadPersonalSections, loadSection } from "@/utils/sections";

const event = { _id: "e1", title: "Event" } as EventResponse;

function feed(data: EventResponse[]): Promise<Paginated<EventResponse>> {
  return Promise.resolve({ data, total: data.length });
}

describe("personal section loading", () => {
  it("returns successful sections independently", async () => {
    const result = await loadPersonalSections({
      recommended: () => feed([event]),
      myEvents: () => feed([]),
      created: () => Promise.reject(new Error("boom")),
    });

    expect(result.recommended).toEqual({ data: [event], error: null });
    expect(result.myEvents).toEqual({ data: [], error: null });
    expect(result.created.data).toEqual([]);
    expect(result.created.error).toBeInstanceOf(Error);
  });

  it("never rejects when a fetcher fails", async () => {
    const result = await loadSection(() => Promise.reject(new Error("fail")));
    expect(result.data).toEqual([]);
    expect(result.error).toBeInstanceOf(Error);
  });
});
