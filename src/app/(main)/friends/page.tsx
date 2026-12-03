import type { Metadata } from 'next';
import { Suspense } from 'react';
import {
  IncomingRequestsSkeleton,
  IncomingRequestsView,
} from '@/features/friend/components/incoming-requests-view';

export const metadata: Metadata = {
  title: 'คำขอเป็นเพื่อน | Fakebuck',
};

// The first /friends page, as on Facebook: requests waiting for an answer.
export default function FriendsPage() {
  return (
    <Suspense fallback={<IncomingRequestsSkeleton />}>
      <IncomingRequestsView />
    </Suspense>
  );
}
