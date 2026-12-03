import 'server-only';

import { api, type ApiSuccess } from '@/lib/api';
import type { FriendItem, FriendRequestItem, FriendshipStatus } from '../types';

// Every function throws ApiError on failure, UNAUTHENTICATED included. Those
// that take a userId also throw VALIDATION_ERROR for one that isn't a UUID.
//
// userId is encoded so a value like "../auth/me" stays one path segment
// instead of reaching another API endpoint.
function userPath(prefix: string, userId: string, suffix = ''): string {
  return `${prefix}/${encodeURIComponent(userId)}${suffix}`;
}

interface FriendshipStatusResponse {
  userId: string;
  status: FriendshipStatus;
}

// Also throws CANNOT_FRIEND_SELF, USER_NOT_FOUND.
export async function getFriendshipStatus(
  userId: string,
): Promise<FriendshipStatus> {
  const res = await api.get<ApiSuccess<FriendshipStatusResponse>>(
    userPath('/friends/status', userId),
  );

  return res.data.data.status;
}

// The mutations return nothing: the caller refreshes the page, which loads
// the status again.

// Also throws CANNOT_FRIEND_SELF, USER_NOT_FOUND,
// FRIEND_REQUEST_ALREADY_EXISTS, ALREADY_FRIENDS.
export async function sendFriendRequest(userId: string): Promise<void> {
  await api.post(userPath('/friends/requests', userId));
}

// Also throws CANNOT_FRIEND_SELF, FRIEND_REQUEST_NOT_FOUND.
export async function cancelFriendRequest(userId: string): Promise<void> {
  await api.delete(userPath('/friends/requests', userId));
}

// Also throws CANNOT_FRIEND_SELF, FRIEND_REQUEST_NOT_FOUND.
export async function acceptFriendRequest(userId: string): Promise<void> {
  await api.post(userPath('/friends/requests', userId, '/accept'));
}

// Also throws CANNOT_FRIEND_SELF, FRIEND_REQUEST_NOT_FOUND.
export async function rejectFriendRequest(userId: string): Promise<void> {
  await api.post(userPath('/friends/requests', userId, '/reject'));
}

// Also throws CANNOT_FRIEND_SELF, FRIENDSHIP_NOT_FOUND.
export async function unfriend(userId: string): Promise<void> {
  await api.delete(userPath('/friends', userId));
}

// Requests others sent to the signed-in user, newest first.
export async function getIncomingFriendRequests(): Promise<
  FriendRequestItem[]
> {
  const res = await api.get<ApiSuccess<FriendRequestItem[]>>(
    '/friends/requests/incoming',
  );

  return res.data.data;
}

// Requests the signed-in user sent, newest first.
export async function getOutgoingFriendRequests(): Promise<
  FriendRequestItem[]
> {
  const res = await api.get<ApiSuccess<FriendRequestItem[]>>(
    '/friends/requests/outgoing',
  );

  return res.data.data;
}

// Anyone's friends, the signed-in user's included, most recent first.
// Also throws USER_NOT_FOUND.
export async function getFriends(userId: string): Promise<FriendItem[]> {
  const res = await api.get<ApiSuccess<FriendItem[]>>(
    userPath('/friends/of', userId),
  );

  return res.data.data;
}
