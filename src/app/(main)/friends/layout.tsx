import { Suspense } from 'react';
import {
  FriendsNav,
  FriendsNavFallback,
} from '@/features/friend/components/friends-nav';

// The /friends pages, laid out like Facebook's: a menu on the left (on top on
// narrow screens) and the page's cards beside it.
export default function FriendsLayout({ children }: LayoutProps<'/friends'>) {
  return (
    // 3.5rem: the sticky header's height, so the menu column reaches the
    // bottom of the screen.
    <div className="md:grid md:min-h-[calc(100svh-3.5rem)] md:grid-cols-[280px_1fr]">
      <aside className="flex flex-col gap-2 bg-card p-2 shadow-sm md:p-3">
        <h2 className="px-2 text-2xl font-bold">เพื่อน</h2>
        <Suspense fallback={<FriendsNavFallback />}>
          <FriendsNav />
        </Suspense>
      </aside>
      <div className="p-4 md:p-8">{children}</div>
    </div>
  );
}
