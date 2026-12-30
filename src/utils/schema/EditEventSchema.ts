import * as Yup from "yup";
import i18n from "@/i18n";
import { isValidCountryCode } from "@/utils/countries";

const t = (key: string) => String(i18n.t(key));

export default function createEditEventSchema() {
  return Yup.object().shape({
    country: Yup.string()
      .required(t("validation.countryRequired"))
      .test("is-country", t("validation.countryInvalid"), (value) =>
        isValidCountryCode(value),
      ),
  });
}
