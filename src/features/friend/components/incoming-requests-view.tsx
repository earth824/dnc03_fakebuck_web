import { redirectIfUnauthenticated } from '@/lib/session-redirect';
import { getIncomingFriendRequests } from '../api/friend.api';
import type { FriendRequestItem } from '../types';
import { FriendCard } from './friend-card';
import { FriendGrid, FriendGridSkeleton } from './friend-grid';

const TITLE = 'คำขอเป็นเพื่อน';

// Requests others sent to the signed-in user, newest first. Loads them, so it
// renders behind Suspense.
export async function IncomingRequestsView() {
  let requests: FriendRequestItem[];

  try {
    requests = await getIncomingFriendRequests();
  } catch (error) {
    redirectIfUnauthenticated(error);
    throw error;
  }

  return (
    <FriendGrid
      title={TITLE}
      count={requests.length}
      emptyMessage="ยังไม่มีคำขอเป็นเพื่อน"
    >
      {requests.map(({ user }) => (
        <FriendCard key={user.id} user={user} status="INCOMING_REQUEST" />
      ))}
    </FriendGrid>
  );
}

export function IncomingRequestsSkeleton() {
  return <FriendGridSkeleton title={TITLE} />;
}
