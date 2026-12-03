// A user's public profile, as GET /users/:id returns it. No email: a profile
// may be someone else's.
export interface Profile {
  id: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  // ISO 8601, as it arrives over JSON.
  createdAt: string;
}
