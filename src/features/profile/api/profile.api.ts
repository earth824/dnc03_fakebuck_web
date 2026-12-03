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

// Throws ApiError on failure: VALIDATION_ERROR (field `image`),
// PAYLOAD_TOO_LARGE, IMAGE_UPLOAD_FAILED, UNAUTHENTICATED.
export function uploadProfileImage(file: File): Promise<Profile> {
  return uploadImage('/users/me/profile-image', file);
}

// Same errors as uploadProfileImage.
export function uploadCoverImage(file: File): Promise<Profile> {
  return uploadImage('/users/me/cover-image', file);
}

async function uploadImage(path: string, file: File): Promise<Profile> {
  const body = new FormData();
  body.append('image', file, file.name);

  const res = await api.put<ApiSuccess<Profile>>(path, body, {
    // The instance defaults to JSON, which makes axios serialize FormData as
    // JSON. With multipart it sends the form and adds the boundary itself.
    headers: { 'Content-Type': 'multipart/form-data' },
    // The API passes the file on to Cloudinary before it answers.
    timeout: 30_000,
  });

  return res.data.data;
}
