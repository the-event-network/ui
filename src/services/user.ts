import Paginated from "@/interfaces/Paginated";
import EventForm from "@/interfaces/forms/Event";
import UserForm from "@/interfaces/forms/User";
import UserResponse from "@/interfaces/responses/User";
import client from "./client";

export async function getUser() {
  const { data } = await client.get<UserResponse>("/users/me");
  return data;
}

export async function getAllUsers() {
  const { data } = await client.get<Paginated<UserResponse>>("/users");
  return data;
}

export async function editUser(userData: Partial<UserForm>) {
  await client.put("/users/", userData);
}

export async function addPreferences(preferences: string[]) {
  const { status } = await client.post("/users/preferences/", preferences);
  return status;
}

export async function addFriend(friendId: string) {
  const { data } = await client.post("/users/add-friend", { friendId });
  return data;
}

export async function removeFriend(userId: string, friendId: string) {
  const { data } = await client.put(`/users/remove-friend/${friendId}`, { userId });
  return data;
}

export async function getUserFriends() {
  const { data } = await client.get<Paginated<UserResponse>>("/users/friends");
  return data;
}

export async function inviteUsers(invited: string[], event: EventForm, method: string) {
  await client.post("/users/invite", { users: invited, event, method });
}
