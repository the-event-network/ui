import * as Yup from "yup";
import i18n from "@/i18n";

const t = (key: string) => String(i18n.t(key));

export default function createAddEventSchema2() {
  return Yup.object().shape({
    min_age: Yup.number()
      .typeError(t("validation.minAgeNumber"))
      .min(0, t("validation.minAgeMin")),
    max_age: Yup.number()
      .typeError(t("validation.maxAgeNumber"))
      .min(Yup.ref("min_age"), t("validation.maxAgeMin"))
      .max(150, t("validation.maxAgeMax")),
    min_to_pay: Yup.number()
      .typeError(t("validation.minToPayNumber"))
      .min(0, t("validation.minToPayMin")),
    total_to_pay: Yup.number()
      .typeError(t("validation.totalToPayNumber"))
      .min(Yup.ref("min_to_pay"), t("validation.totalToPayMin")),
    category: Yup.string().required(t("validation.categoryRequired")),
    link_to_pay: Yup.string().url(t("validation.linkToPayUrl")),
    private: Yup.boolean(),
  });
}
