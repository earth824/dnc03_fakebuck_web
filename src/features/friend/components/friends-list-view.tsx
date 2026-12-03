import { getCurrentUser } from '@/features/auth/current-user';
import { redirectIfUnauthenticated } from '@/lib/session-redirect';
import { getFriends } from '../api/friend.api';
import type { FriendItem } from '../types';
import { FriendCard } from './friend-card';
import { FriendGrid, FriendGridSkeleton } from './friend-grid';

const TITLE = 'เพื่อนทั้งหมด';

// The signed-in user's friends, most recent first. Loads them, so it renders
// behind Suspense.
export async function FriendsListView() {
  // The header already calls getCurrentUser(); cache() shares that call.
  const currentUser = await getCurrentUser();
  let friends: FriendItem[];

  try {
    friends = await getFriends(currentUser.id);
  } catch (error) {
    redirectIfUnauthenticated(error);
    throw error;
  }

  return (
    <FriendGrid title={TITLE} count={friends.length} emptyMessage="ยังไม่มีเพื่อน">
      {friends.map(({ user }) => (
        <FriendCard key={user.id} user={user} status="FRIENDS" />
      ))}
    </FriendGrid>
  );
}

export function FriendsListSkeleton() {
  return <FriendGridSkeleton title={TITLE} />;
}
