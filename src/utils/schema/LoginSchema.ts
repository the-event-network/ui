import * as Yup from "yup";
import i18n from "@/i18n";

const t = (key: string) => String(i18n.t(key));

export default function createLoginSchema() {
  return Yup.object().shape({
    username: Yup.string().required(t("validation.usernameRequired")),
    password: Yup.string().required(t("validation.passwordRequired")),
  });
}
