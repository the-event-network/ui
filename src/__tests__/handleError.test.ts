import i18n from "@/i18n";
import { getErrorMessage, getLoginErrorMessage } from "@/utils/handleError";

function apiError(status?: number, message?: string, code?: string): unknown {
  return {
    isAxiosError: true,
    code,
    response:
      status !== undefined
        ? { status, data: message ? { message } : {} }
        : undefined,
  };
}

describe("error mapping", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("maps timeout and network failures", () => {
    expect(
      getErrorMessage(apiError(undefined, undefined, "ECONNABORTED")),
    ).toBe(i18n.t("errors.timeout"));
    expect(getErrorMessage(apiError(undefined, undefined, "ETIMEDOUT"))).toBe(
      i18n.t("errors.timeout"),
    );
    expect(getErrorMessage(apiError())).toBe(i18n.t("errors.network"));
  });

  it("maps server, unauthorized and not found statuses", () => {
    expect(getErrorMessage(apiError(500, "Internal server error"))).toBe(
      i18n.t("errors.server"),
    );
    expect(getErrorMessage(apiError(502))).toBe(i18n.t("errors.server"));
    expect(getErrorMessage(apiError(401, "Unauthorized"))).toBe(
      i18n.t("errors.unauthorized"),
    );
    expect(getErrorMessage(apiError(404, "User not found"))).toBe(
      i18n.t("errors.userNotFound"),
    );
    expect(getErrorMessage(apiError(404, "Unknown thing"))).toBe(
      i18n.t("errors.notFound"),
    );
  });

  it("maps login credentials and rate limits", () => {
    expect(
      getLoginErrorMessage(apiError(401, "Invalid username or password")),
    ).toBe(i18n.t("errors.invalidCredentials"));
    expect(
      getLoginErrorMessage(
        apiError(429, "Too many login attempts, please try again later"),
      ),
    ).toBe(i18n.t("errors.tooManyLogin"));
    expect(
      getErrorMessage(
        apiError(429, "Too many signup attempts, please try again later"),
      ),
    ).toBe(i18n.t("errors.tooManySignup"));
    expect(
      getErrorMessage(
        apiError(429, "Too many requests, please try again later"),
      ),
    ).toBe(i18n.t("errors.tooManyRequests"));
    expect(getErrorMessage(apiError(429))).toBe(
      i18n.t("errors.tooManyRequests"),
    );
  });

  it("maps known validation messages", () => {
    expect(getErrorMessage(apiError(400, "Invalid country code"))).toBe(
      i18n.t("errors.invalidCountry"),
    );
    expect(getErrorMessage(apiError(400, "Invalid coordinates"))).toBe(
      i18n.t("errors.invalidCoordinates"),
    );
    expect(
      getErrorMessage(
        apiError(
          400,
          "Location could not be geocoded; provide latitude and longitude",
        ),
      ),
    ).toBe(i18n.t("errors.geocodeFailed"));
    expect(getErrorMessage(apiError(400, "Invalid language"))).toBe(
      i18n.t("errors.invalidLanguage"),
    );
    expect(getErrorMessage(apiError(400, "Invalid body"))).toBe(
      i18n.t("errors.invalidBody"),
    );
  });

  it("maps duplicate-account and validation messages", () => {
    expect(getErrorMessage(apiError(400, "Username already in use"))).toBe(
      i18n.t("errors.usernameInUse"),
    );
    expect(getErrorMessage(apiError(400, "Email already in use"))).toBe(
      i18n.t("errors.emailInUse"),
    );
    expect(getErrorMessage(apiError(400, "Phone number already in use"))).toBe(
      i18n.t("errors.phoneInUse"),
    );
    expect(getErrorMessage(apiError(400, "Invalid email"))).toBe(
      i18n.t("errors.invalidEmail"),
    );
    expect(getErrorMessage(apiError(400, "Invalid phone number"))).toBe(
      i18n.t("errors.invalidPhone"),
    );
    expect(getErrorMessage(apiError(400, "Invalid birthdate"))).toBe(
      i18n.t("errors.invalidBirthdate"),
    );
    expect(getErrorMessage(apiError(400, "Invalid date"))).toBe(
      i18n.t("errors.invalidDate"),
    );
    expect(getErrorMessage(apiError(400, "Event already exists"))).toBe(
      i18n.t("errors.eventAlreadyExists"),
    );
    expect(getErrorMessage(apiError(400, "Invalid friend id"))).toBe(
      i18n.t("errors.invalidFriendId"),
    );
    expect(
      getErrorMessage(apiError(400, "Cannot use yourself as a friend")),
    ).toBe(i18n.t("errors.cannotUseSelfAsFriend"));
    expect(
      getErrorMessage(apiError(400, "Too many contacts (max 500 per list)")),
    ).toBe(i18n.t("errors.tooManyContacts"));
  });

  it("does not resolve prototype keys as mapped messages", () => {
    expect(getErrorMessage(apiError(400, "toString"))).toBe(
      i18n.t("errors.unknown"),
    );
    expect(getErrorMessage(apiError(400, "constructor"))).toBe(
      i18n.t("errors.unknown"),
    );
  });

  it("only uses rate-limit keys in 429 responses", () => {
    expect(getErrorMessage(apiError(429, "Invalid country code"))).toBe(
      i18n.t("errors.tooManyRequests"),
    );
    expect(getLoginErrorMessage(apiError(429, "Invalid language"))).toBe(
      i18n.t("errors.tooManyRequests"),
    );
    expect(
      getErrorMessage(
        apiError(429, "Too many signup attempts, please try again later"),
      ),
    ).toBe(i18n.t("errors.tooManySignup"));
  });

  it("never surfaces raw English API messages in Spanish", async () => {
    await i18n.changeLanguage("es");
    const unknown = getErrorMessage(apiError(400, "Weird backend detail"));
    expect(unknown).toBe(i18n.t("errors.unknown"));
    expect(unknown).not.toContain("Weird backend detail");
    expect(
      getLoginErrorMessage(apiError(401, "Invalid username or password")),
    ).toBe("Usuario o contraseña incorrectos.");
    expect(
      getErrorMessage(
        apiError(
          400,
          "Location could not be geocoded; provide latitude and longitude",
        ),
      ),
    ).toBe(i18n.t("errors.geocodeFailed"));
    expect(
      getErrorMessage(
        apiError(429, "Too many login attempts, please try again later"),
      ),
    ).toBe(i18n.t("errors.tooManyLogin"));
  });
});
