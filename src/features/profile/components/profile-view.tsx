import { notFound } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { redirectIfUnauthenticated } from '@/lib/session-redirect';
import { getUserProfile } from '../api/profile.api';
import type { Profile } from '../types';
import { ProfileHeader } from './profile-header';
import { ProfileIntro } from './profile-intro';

// Both mean the link leads nowhere, so both show "user not found".
const NOT_FOUND_CODES = ['USER_NOT_FOUND', 'VALIDATION_ERROR'];

async function loadProfile(userId: string): Promise<Profile> {
  try {
    return await getUserProfile(userId);
  } catch (error) {
    redirectIfUnauthenticated(error);

    if (error instanceof ApiError && NOT_FOUND_CODES.includes(error.code)) {
      notFound();
    }

    throw error;
  }
}

// A user's profile page. Loads the profile, so it renders behind Suspense.
export async function ProfileView({ userId }: { userId: string }) {
  const profile = await loadProfile(userId);

  return (
    <>
      <ProfileHeader profile={profile} />
      {/* Left: intro. Right: kept empty for posts, as on Facebook. */}
      <div className="mx-auto grid max-w-5xl gap-4 p-4 md:grid-cols-5">
        <div className="md:col-span-2">
          <ProfileIntro profile={profile} />
        </div>
      </div>
    </>
  );
}
