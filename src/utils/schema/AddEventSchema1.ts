import * as Yup from "yup";
import i18n from "@/i18n";
import { isValidCountryCode } from "@/utils/countries";

const base64ImageRegex =
  /^data:image\/(png|jpg|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/;

const t = (key: string) => String(i18n.t(key));

export default function createAddEventSchema1() {
  return Yup.object().shape({
    title: Yup.string()
      .max(100, t("validation.titleMax"))
      .required(t("validation.titleRequired")),
    description: Yup.string()
      .max(500, t("validation.descriptionMax"))
      .required(t("validation.descriptionRequired")),
    location: Yup.string()
      .max(100, t("validation.locationMax"))
      .required(t("validation.locationRequired")),
    country: Yup.string()
      .required(t("validation.countryRequired"))
      .test("is-country", t("validation.countryInvalid"), (value) =>
        isValidCountryCode(value),
      ),
    start_date: Yup.string()
      .test(
        "is-date",
        t("validation.startDateInvalid"),
        (value) => value !== undefined && !isNaN(Date.parse(value)),
      )
      .test("is-future-date", t("validation.startDateFuture"), (value) => {
        if (value === undefined) return false;
        const today = new Date();
        const startDate = new Date(value);
        return startDate >= today;
      })
      .required(t("validation.startDateRequired")),
    end_date: Yup.string()
      .test(
        "is-date",
        t("validation.endDateInvalid"),
        (value) => value !== undefined && !isNaN(Date.parse(value)),
      )
      .test(
        "is-after-start-date",
        t("validation.endDateAfterStart"),
        (value, { parent }) => {
          const startDate = parent.start_date;
          const endDate = value !== undefined ? Date.parse(value) : undefined;
          return endDate !== undefined && endDate >= Date.parse(startDate);
        },
      )
      .required(t("validation.endDateRequired")),
    img: Yup.string()
      .test(
        "is-base64-image",
        t("validation.imageInvalid"),
        (value?: string) => !value || base64ImageRegex.test(value),
      )
      .optional(),
  });
}
