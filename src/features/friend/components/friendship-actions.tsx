import { Skeleton } from '@/components/ui/skeleton';
import { redirectIfUnauthenticated } from '@/lib/session-redirect';
import { getFriendshipStatus } from '../api/friend.api';
import type { FriendshipStatus } from '../types';
import { FriendshipButtons } from './friendship-buttons';

// The friendship buttons on another user's profile. Loads the status, so it
// renders behind its own Suspense: the profile shows without waiting for it.
export async function FriendshipActions({
  userId,
  name,
}: {
  userId: string;
  name: string;
}) {
  let status: FriendshipStatus;

  try {
    status = await getFriendshipStatus(userId);
  } catch (error) {
    redirectIfUnauthenticated(error);
    throw error;
  }

  return <FriendshipButtons userId={userId} name={name} status={status} />;
}

// The height of the buttons, so the name row keeps its height when they
// arrive.
export function FriendshipActionsSkeleton() {
  return <Skeleton className="h-9 w-32" />;
}
