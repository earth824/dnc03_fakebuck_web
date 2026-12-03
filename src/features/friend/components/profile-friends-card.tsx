import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { profileName } from '@/features/profile/format';
import { redirectIfUnauthenticated } from '@/lib/session-redirect';
import { getFriends } from '../api/friend.api';
import type { FriendItem } from '../types';
import { UserPhoto } from './user-photo';

// Facebook shows nine: three rows of three.
const MAX_SHOWN = 9;

// The "Friends" card on the left of a profile: the count and a grid of the
// most recent friends. Loads them, so it renders behind its own Suspense.
export async function ProfileFriendsCard({
  userId,
  // Only the owner gets "see all": other users' full lists have no page yet.
  isOwner,
}: {
  userId: string;
  isOwner: boolean;
}) {
  let friends: FriendItem[];

  try {
    friends = await getFriends(userId);
  } catch (error) {
    redirectIfUnauthenticated(error);
    throw error;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>เพื่อน</CardTitle>
        {friends.length > 0 && (
          <CardDescription>{friends.length} คน</CardDescription>
        )}
        {isOwner && (
          <CardAction>
            <Button variant="link" asChild>
              <Link href="/friends/list">ดูเพื่อนทั้งหมด</Link>
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {friends.length > 0 ? (
          <ul className="grid grid-cols-3 gap-2">
            {friends.slice(0, MAX_SHOWN).map(({ user }) => (
              <li key={user.id}>
                <Link
                  href={`/profile/${user.id}`}
                  className="flex flex-col gap-1 hover:underline"
                >
                  <span className="overflow-hidden rounded-lg">
                    <UserPhoto user={user} />
                  </span>
                  <span className="truncate text-xs font-medium">
                    {profileName(user)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">ยังไม่มีเพื่อน</p>
        )}
      </CardContent>
    </Card>
  );
}

// Shown while the friends load: the title is known, the rest is a row of
// photo placeholders.
export function ProfileFriendsCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>เพื่อน</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="aspect-square" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
