import type { Metadata } from 'next';
import { Suspense } from 'react';
import {
  FriendsListSkeleton,
  FriendsListView,
} from '@/features/friend/components/friends-list-view';

export const metadata: Metadata = {
  title: 'เพื่อนทั้งหมด | Fakebuck',
};

export default function FriendsListPage() {
  return (
    <Suspense fallback={<FriendsListSkeleton />}>
      <FriendsListView />
    </Suspense>
  );
}
