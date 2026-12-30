jest.mock("@/services/client", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));
jest.mock("@/utils/tokenStorage", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    set: jest.fn(),
    remove: jest.fn(),
  },
}));

import client from "@/services/client";
import tokenStorage from "@/utils/tokenStorage";
import { login, createUser } from "@/services/auth";
import {
  editUser,
  deleteAccount,
  getUser,
  getUserById,
  getUserFriends,
  matchContacts,
  removeFriend,
} from "@/services/user";
import {
  getEvents,
  searchEvents,
  getRecommendedEvents,
  getUserEvents,
  getCreatedEvents,
  createEvent,
  toEventPayload,
  getEvent,
  deleteEvent,
} from "@/services/event";
import * as userService from "@/services/user";
import { getGeo } from "@/services/geo";
import { PublicProfile, OwnProfile } from "@/interfaces/responses/User";
import EventForm from "@/interfaces/forms/Event";

const mockedClient = jest.mocked(client);
const mockedTokenStorage = jest.mocked(tokenStorage);

const profile: PublicProfile = {
  _id: "u1",
  username: "ada",
  first_name: "Ada",
  last_name: "Lovelace",
  profile_img: "",
  country: "MX",
};

const ownProfile: OwnProfile = {
  ...profile,
  email: "ada@example.com",
  address: "",
  birthdate: "",
  phone: "",
  preferences: [],
};

const meta = {
  country: "MX",
  city: "Puebla",
  latitude: 19.04,
  longitude: -98.2,
  source: "ip" as const,
};

const eventForm: EventForm = {
  title: "Meetup",
  description: "Desc",
  location: "Puebla",
  country: "MX",
  start_date: "2027-07-18T12:00:00.000Z",
  end_date: "2027-07-18T14:00:00.000Z",
  category: "Default",
  min_age: "",
  max_age: "",
  min_to_pay: "",
  total_to_pay: "",
  link_to_pay: "",
  img: "",
  private: false,
};

describe("auth service", () => {
  beforeEach(() => jest.clearAllMocks());

  it("logs in returning token and user and storing the token", async () => {
    mockedClient.post.mockResolvedValue({
      data: { token: "jwt-token", user: ownProfile },
    });
    const result = await login({ username: "ada", password: "Secret1!" });

    expect(mockedClient.post).toHaveBeenCalledWith("/auth/login", {
      username: "ada",
      password: "Secret1!",
    });
    expect(result).toEqual({ token: "jwt-token", user: ownProfile });
    expect(mockedTokenStorage.set).toHaveBeenCalledWith("jwt-token");
  });

  it("creates a user", async () => {
    mockedClient.post.mockResolvedValue({ data: { _id: "u2" } });
    await createUser({ username: "bob", password: "Secret1!" });
    expect(mockedClient.post).toHaveBeenCalledWith("/auth/signup", {
      username: "bob",
      password: "Secret1!",
    });
  });
});

describe("user service", () => {
  beforeEach(() => jest.clearAllMocks());

  it("removes getAllUsers", () => {
    expect(
      (userService as Record<string, unknown>).getAllUsers,
    ).toBeUndefined();
  });

  it("matches contacts through match-contacts", async () => {
    mockedClient.post.mockResolvedValue({
      data: { data: [profile], total: 1 },
    });
    const result = await matchContacts({
      emails: ["ada@example.com"],
      phones: ["+521234567890"],
    });
    expect(mockedClient.post).toHaveBeenCalledWith("/users/match-contacts", {
      emails: ["ada@example.com"],
      phones: ["+521234567890"],
    });
    expect(result).toEqual({ data: [profile], total: 1 });
  });

  it("deletes the account with DELETE /users/me", async () => {
    mockedClient.delete.mockResolvedValue({ status: 204, data: "" });
    await deleteAccount();
    expect(mockedClient.delete).toHaveBeenCalledWith("/users/me");
  });

  it("sends only whitelisted editable fields", async () => {
    mockedClient.put.mockResolvedValue({ data: {} });
    await editUser({
      username: "ignored",
      password: "ignored",
      first_name: "Ada",
      country: "MX",
      language: "es",
    });
    expect(mockedClient.put).toHaveBeenCalledWith("/users", {
      first_name: "Ada",
      country: "MX",
      language: "es",
    });
  });

  it("allows clearing country and language", async () => {
    mockedClient.put.mockResolvedValue({ data: {} });
    await editUser({ country: "", language: "" });
    expect(mockedClient.put).toHaveBeenCalledWith("/users", {
      country: "",
      language: "",
    });
  });

  it("loads own profile and public profile by id", async () => {
    mockedClient.get.mockResolvedValueOnce({ data: ownProfile });
    await expect(getUser()).resolves.toEqual(ownProfile);
    expect(mockedClient.get).toHaveBeenCalledWith("/users/me");

    mockedClient.get.mockResolvedValueOnce({ data: profile });
    await expect(getUserById("u1")).resolves.toEqual(profile);
    expect(mockedClient.get).toHaveBeenCalledWith("/users/u1");
  });

  it("encodes server ids in URL path params", async () => {
    mockedClient.get.mockResolvedValue({ data: profile });
    await getUserById("a/b?c");
    expect(mockedClient.get).toHaveBeenCalledWith("/users/a%2Fb%3Fc");

    mockedClient.put.mockResolvedValue({ data: {} });
    await removeFriend("u1", "f/1");
    expect(mockedClient.put).toHaveBeenCalledWith(
      "/users/remove-friend/f%2F1",
      { userId: "u1" },
    );
  });

  it("loads friends as public profiles", async () => {
    mockedClient.get.mockResolvedValue({ data: { data: [profile], total: 1 } });
    await getUserFriends();
    expect(mockedClient.get).toHaveBeenCalledWith("/users/friends");
  });
});

describe("geo service", () => {
  beforeEach(() => jest.clearAllMocks());

  it("loads resolved geo metadata", async () => {
    mockedClient.get.mockResolvedValue({ data: meta });
    await expect(getGeo()).resolves.toEqual(meta);
    expect(mockedClient.get).toHaveBeenCalledWith("/geo");
  });
});

describe("event service", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns data, total and meta from the feed", async () => {
    mockedClient.get.mockResolvedValue({
      data: { data: [], total: 0, meta },
    });
    const result = await getEvents();
    expect(mockedClient.get).toHaveBeenCalledWith("/events");
    expect(result.meta).toEqual(meta);
    expect(result.total).toBe(0);
  });

  it("passes search query params to the feed", async () => {
    mockedClient.get.mockResolvedValue({ data: { data: [], total: 0, meta } });
    await getEvents({ search: "text", searchTerm: "party" });
    expect(mockedClient.get).toHaveBeenCalledWith(
      "/events?search=text&searchTerm=party",
    );
  });

  it("uses /events/search for search", async () => {
    mockedClient.get.mockResolvedValue({ data: { data: [], total: 0, meta } });
    await searchEvents({ search: "category", searchTerm: "music" });
    expect(mockedClient.get).toHaveBeenCalledWith(
      "/events/search?search=category&searchTerm=music",
    );
  });

  it("fetches personalized sections from their endpoints", async () => {
    mockedClient.get.mockResolvedValue({ data: { data: [], total: 0, meta } });
    await getRecommendedEvents();
    expect(mockedClient.get).toHaveBeenCalledWith("/events/recommended");
    await getUserEvents();
    expect(mockedClient.get).toHaveBeenCalledWith("/events/my-events");
    await getCreatedEvents();
    expect(mockedClient.get).toHaveBeenCalledWith("/events/created");
  });

  it("sends country and omits empty coordinates on create", async () => {
    mockedClient.post.mockResolvedValue({ data: {} });
    await createEvent({ ...eventForm, latitude: "", longitude: "" });
    expect(mockedClient.post).toHaveBeenCalledWith(
      "/events",
      expect.objectContaining({ country: "MX" }),
    );
    const body = mockedClient.post.mock.calls[0][1] as Record<string, unknown>;
    expect(body.latitude).toBeUndefined();
    expect(body.longitude).toBeUndefined();
  });

  it("converts explicit coordinates to numbers", () => {
    const payload = toEventPayload({
      ...eventForm,
      latitude: "19.04",
      longitude: "-98.2",
    });
    expect(payload.latitude).toBe(19.04);
    expect(payload.longitude).toBe(-98.2);
  });

  it("encodes event ids in path params", async () => {
    mockedClient.get.mockResolvedValue({ data: {} });
    await getEvent("e/1?x");
    expect(mockedClient.get).toHaveBeenCalledWith("/events/e%2F1%3Fx");

    mockedClient.delete.mockResolvedValue({ data: {} });
    await deleteEvent("e/1");
    expect(mockedClient.delete).toHaveBeenCalledWith("/events/e%2F1");
  });
});
