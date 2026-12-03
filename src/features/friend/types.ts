// The relationship as seen by the signed-in user, from GET
// /friends/status/:userId. Picks which buttons a profile shows.
export type FriendshipStatus =
  'NONE' | 'OUTGOING_REQUEST' | 'INCOMING_REQUEST' | 'FRIENDS';

// The few fields the friend lists carry per user; a full profile comes from
// GET /users/:id.
export interface UserSummary {
  id: string;
  displayName: string | null;
  profileImageUrl: string | null;
}

// Dates are ISO 8601 strings, as they arrive over JSON.
export interface FriendRequestItem {
  user: UserSummary;
  requestedAt: string;
}

export interface FriendItem {
  user: UserSummary;
  friendsSince: string;
}
