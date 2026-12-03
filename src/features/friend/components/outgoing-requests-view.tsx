import { redirectIfUnauthenticated } from '@/lib/session-redirect';
import { getOutgoingFriendRequests } from '../api/friend.api';
import type { FriendRequestItem } from '../types';
import { FriendCard } from './friend-card';
import { FriendGrid, FriendGridSkeleton } from './friend-grid';

const TITLE = 'คำขอที่ส่งไป';

// Requests the signed-in user sent that are still waiting, newest first.
// Loads them, so it renders behind Suspense.
export async function OutgoingRequestsView() {
  let requests: FriendRequestItem[];

  try {
    requests = await getOutgoingFriendRequests();
  } catch (error) {
    redirectIfUnauthenticated(error);
    throw error;
  }

  return (
    <FriendGrid
      title={TITLE}
      count={requests.length}
      emptyMessage="ยังไม่มีคำขอที่ส่งไป"
    >
      {requests.map(({ user }) => (
        <FriendCard key={user.id} user={user} status="OUTGOING_REQUEST" />
      ))}
    </FriendGrid>
  );
}

export function OutgoingRequestsSkeleton() {
  return <FriendGridSkeleton title={TITLE} />;
}
