import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ApiError } from '@/lib/api';
import { redirectIfUnauthenticated } from '@/lib/session-redirect';
import { getCurrentUser } from '@/features/auth/current-user';
import {
  ProfileFriendsCard,
  ProfileFriendsCardSkeleton,
} from '@/features/friend/components/profile-friends-card';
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
  // The header already calls getCurrentUser(); cache() shares that call.
  const [profile, currentUser] = await Promise.all([
    loadProfile(userId),
    getCurrentUser(),
  ]);
  // Compared with the id the API returned, not the one in the URL: the API
  // accepts a UUID in either case, so the URL may differ in case.
  const isOwner = currentUser.id === profile.id;

  return (
    <>
      {/* Only the flag: currentUser holds the email. */}
      <ProfileHeader profile={profile} isOwner={isOwner} />
      {/* Left: intro and friends. Right: kept empty for posts, as on
          Facebook. */}
      <div className="mx-auto grid max-w-5xl gap-4 p-4 md:grid-cols-5">
        <div className="flex flex-col gap-4 md:col-span-2">
          <ProfileIntro profile={profile} />
          {/* Its own Suspense, so the intro shows without waiting. */}
          <Suspense fallback={<ProfileFriendsCardSkeleton />}>
            <ProfileFriendsCard userId={profile.id} isOwner={isOwner} />
          </Suspense>
        </div>
      </div>
    </>
  );
}
