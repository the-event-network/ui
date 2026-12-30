import Paginated from "@/interfaces/Paginated";
import EventForm from "@/interfaces/forms/Event";
import UserForm from "@/interfaces/forms/User";
import OwnProfile, { PublicProfile } from "@/interfaces/responses/User";
import client from "./client";

function pickEditable(userData: Partial<UserForm>): Partial<UserForm> {
  const payload: Partial<UserForm> = {};
  if (userData.first_name !== undefined)
    payload.first_name = userData.first_name;
  if (userData.last_name !== undefined) payload.last_name = userData.last_name;
  if (userData.email !== undefined) payload.email = userData.email;
  if (userData.phone !== undefined) payload.phone = userData.phone;
  if (userData.birthdate !== undefined) payload.birthdate = userData.birthdate;
  if (userData.address !== undefined) payload.address = userData.address;
  if (userData.profile_img !== undefined)
    payload.profile_img = userData.profile_img;
  if (userData.country !== undefined) payload.country = userData.country;
  if (userData.language !== undefined) payload.language = userData.language;
  return payload;
}

export async function getUser(): Promise<OwnProfile> {
  const { data } = await client.get<OwnProfile>("/users/me");
  return data;
}

export async function getUserById(id: string): Promise<PublicProfile> {
  const { data } = await client.get<PublicProfile>(
    `/users/${encodeURIComponent(id)}`,
  );
  return data;
}

export async function matchContacts(payload: {
  emails?: string[];
  phones?: string[];
}): Promise<Paginated<PublicProfile>> {
  const { data } = await client.post<Paginated<PublicProfile>>(
    "/users/match-contacts",
    payload,
  );
  return data;
}

export async function editUser(userData: Partial<UserForm>): Promise<void> {
  await client.put("/users", pickEditable(userData));
}

export async function deleteAccount(): Promise<void> {
  await client.delete("/users/me");
}

export async function addPreferences(preferences: string[]): Promise<number> {
  const { status } = await client.post("/users/preferences/", preferences);
  return status;
}

export async function addFriend(friendId: string): Promise<unknown> {
  const { data } = await client.post("/users/add-friend", { friendId });
  return data;
}

export async function removeFriend(
  userId: string,
  friendId: string,
): Promise<unknown> {
  const { data } = await client.put(
    `/users/remove-friend/${encodeURIComponent(friendId)}`,
    { userId },
  );
  return data;
}

export async function getUserFriends(): Promise<Paginated<PublicProfile>> {
  const { data } = await client.get<Paginated<PublicProfile>>("/users/friends");
  return data;
}

export async function inviteUsers(
  invited: string[],
  event: EventForm,
  method: string,
): Promise<void> {
  await client.post("/users/invite", { users: invited, event, method });
}
