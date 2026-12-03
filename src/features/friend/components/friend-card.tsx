import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { profileName } from '@/features/profile/format';
import type { FriendshipStatus, UserSummary } from '../types';
import { FriendshipButtons } from './friendship-buttons';
import { UserPhoto } from './user-photo';

// One user in the /friends grids, like Facebook's friend cards: the photo
// edge to edge, the name, and the buttons for the relationship. Each page
// knows the status from the list it shows.
export function FriendCard({
  user,
  status,
}: {
  user: UserSummary;
  status: FriendshipStatus;
}) {
  const name = profileName(user);
  const href = `/profile/${user.id}`;

  return (
    // pt-0: the photo starts at the card's top edge.
    <Card size="sm" className="pt-0">
      {/* Out of the tab order and hidden from screen readers: the name below
          links to the same profile. */}
      <Link href={href} tabIndex={-1} aria-hidden>
        <UserPhoto user={user} />
      </Link>
      <CardHeader>
        <CardTitle className="truncate">
          <Link href={href} className="hover:underline">
            {name}
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <FriendshipButtons
          userId={user.id}
          name={name}
          status={status}
          stacked
        />
      </CardContent>
    </Card>
  );
}
