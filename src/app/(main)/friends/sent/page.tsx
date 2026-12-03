import type { Metadata } from 'next';
import { Suspense } from 'react';
import {
  OutgoingRequestsSkeleton,
  OutgoingRequestsView,
} from '@/features/friend/components/outgoing-requests-view';

export const metadata: Metadata = {
  title: 'คำขอที่ส่งไป | Fakebuck',
};

export default function SentFriendRequestsPage() {
  return (
    <Suspense fallback={<OutgoingRequestsSkeleton />}>
      <OutgoingRequestsView />
    </Suspense>
  );
}
