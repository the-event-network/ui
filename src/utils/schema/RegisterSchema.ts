import * as Yup from "yup";
import i18n from "@/i18n";

const phoneRegExp =
  /^(\+?\d{1,2}\s?)?1?\-?\.?\s?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/;
const passwordRegExp =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*_=+-?\/\\.,<>~`|]).{8,}$/;
const base64ImageRegex =
  /^data:image\/(png|jpg|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/;

const t = (key: string) => String(i18n.t(key));

export default function createRegisterSchema() {
  return Yup.object().shape({
    username: Yup.string()
      .max(20, t("validation.usernameMax"))
      .required(t("validation.usernameRequired")),
    password: Yup.string()
      .matches(passwordRegExp, t("validation.passwordFormat"))
      .required(t("validation.passwordRequired")),
    email: Yup.string()
      .email(t("validation.emailInvalid"))
      .required(t("validation.emailRequired")),
    phone: Yup.string()
      .matches(phoneRegExp, t("validation.phoneInvalid"))
      .optional(),
    birthdate: Yup.string()
      .test(
        "is-date",
        t("validation.birthdateInvalid"),
        (value) => value !== undefined && !isNaN(Date.parse(value)),
      )
      .test("is-before-today", t("validation.birthdatePast"), (value) => {
        const birthdate = value !== undefined ? Date.parse(value) : undefined;
        return birthdate === undefined || birthdate < Date.now();
      })
      .optional(),
    first_name: Yup.string().max(50, t("validation.firstNameMax")).optional(),
    last_name: Yup.string().max(50, t("validation.lastNameMax")).optional(),
    address: Yup.string().max(100, t("validation.addressMax")).optional(),
    profile_img: Yup.string()
      .test(
        "is-base64-image",
        t("validation.imageInvalid"),
        (value?: string) => !value || base64ImageRegex.test(value),
      )
      .optional(),
  });
}
