import i18n from "@/i18n";
import createAddEventSchema1 from "@/utils/schema/AddEventSchema1";
import createEditEventSchema from "@/utils/schema/EditEventSchema";
import createLoginSchema from "@/utils/schema/LoginSchema";
import createRegisterSchema from "@/utils/schema/RegisterSchema";
import fromResponseToForm from "@/utils/event/fromResponseToForm";
import EventResponse from "@/interfaces/responses/Event";

const baseEvent: EventResponse = {
  _id: "e1",
  title: "Meetup",
  description: "Desc",
  location: "Puebla",
  start_date: "2027-07-18T12:00:00.000Z",
  end_date: "2027-07-18T14:00:00.000Z",
  img: "",
  category: { _id: "c1", name: "Default" },
  comments: [],
  createdBy: "u1",
  private: false,
};

describe("schemas", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("es");
  });

  it("requires a valid country on new events", async () => {
    const schema = createAddEventSchema1();
    await expect(schema.validateAt("country", { country: "" })).rejects.toThrow(
      "El país es obligatorio",
    );
    await expect(
      schema.validateAt("country", { country: "ZZ" }),
    ).rejects.toThrow("Selecciona un país válido");
    await expect(schema.validateAt("country", { country: "MX" })).resolves.toBe(
      "MX",
    );
  });

  it("requires a valid country when editing", async () => {
    const schema = createEditEventSchema();
    await expect(schema.validateAt("country", { country: "" })).rejects.toThrow(
      "El país es obligatorio",
    );
    await expect(schema.validateAt("country", { country: "ES" })).resolves.toBe(
      "ES",
    );
  });

  it("localizes login and register messages", async () => {
    await expect(
      createLoginSchema().validateAt("username", { username: "" }),
    ).rejects.toThrow("El usuario es obligatorio");
    await expect(
      createRegisterSchema().validateAt("email", { email: "" }),
    ).rejects.toThrow("El correo electrónico es obligatorio");
  });

  it("includes country in the edit form values", () => {
    const form = fromResponseToForm({ ...baseEvent, country: "MX" });
    expect(form.country).toBe("MX");
    const legacy = fromResponseToForm(baseEvent);
    expect(legacy.country).toBe("");
  });
});
