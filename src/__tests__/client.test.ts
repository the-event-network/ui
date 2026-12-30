jest.mock("@/utils/session", () => ({
  expireSession: jest.fn(),
}));
jest.mock("@/utils/tokenStorage", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    set: jest.fn(),
    remove: jest.fn(),
  },
}));
jest.mock("expo-device", () => ({ isDevice: true }));

import {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import client from "@/services/client";
import { expireSession } from "@/utils/session";
import tokenStorage from "@/utils/tokenStorage";

const mockedExpire = jest.mocked(expireSession);
const mockedTokenStorage = jest.mocked(tokenStorage);

function failure(
  config: InternalAxiosRequestConfig,
  status: number,
): AxiosError {
  const response: AxiosResponse = {
    data: { message: "error" },
    status,
    statusText: "error",
    headers: {},
    config,
  };
  return new AxiosError(
    "Request failed",
    undefined,
    config,
    undefined,
    response,
  );
}

describe("api client session handling", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedTokenStorage.get.mockResolvedValue("token-123");
  });

  it("expires the session on 401", async () => {
    client.defaults.adapter = async (config) => {
      throw failure(config as InternalAxiosRequestConfig, 401);
    };

    await expect(client.get("/protected")).rejects.toBeTruthy();
    expect(mockedExpire).toHaveBeenCalledTimes(1);
  });

  it("does not expire the session on 401 at the login endpoint", async () => {
    client.defaults.adapter = async (config) => {
      throw failure(config as InternalAxiosRequestConfig, 401);
    };

    await expect(
      client.post("/auth/login", { username: "a", password: "b" }),
    ).rejects.toBeTruthy();
    expect(mockedExpire).not.toHaveBeenCalled();
  });

  it("does not expire the session when a 5xx probe also fails with 5xx", async () => {
    client.defaults.adapter = async (config) => {
      throw failure(config as InternalAxiosRequestConfig, 503);
    };

    await expect(client.get("/protected")).rejects.toBeTruthy();
    expect(mockedExpire).not.toHaveBeenCalled();
  });

  it("expires the session when a 5xx probe reports 401", async () => {
    client.defaults.adapter = async (config) => {
      const request = config as InternalAxiosRequestConfig;
      if (request.url === "/users/me") {
        throw failure(request, 401);
      }
      throw failure(request, 503);
    };

    await expect(client.get("/protected")).rejects.toBeTruthy();
    expect(mockedExpire).toHaveBeenCalledTimes(1);
  });
});
