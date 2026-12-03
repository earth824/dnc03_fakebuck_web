import 'server-only';

import { api, type ApiSuccess } from '@/lib/api';
import type { Profile } from '../types';

// Throws ApiError on failure: USER_NOT_FOUND for an unknown id,
// VALIDATION_ERROR for one that isn't a UUID.
export async function getUserProfile(userId: string): Promise<Profile> {
  // userId comes from the URL. Encoded so a value like "../auth/me" stays one
  // path segment instead of reaching another API endpoint.
  const res = await api.get<ApiSuccess<Profile>>(
    `/users/${encodeURIComponent(userId)}`,
  );

  return res.data.data;
}
