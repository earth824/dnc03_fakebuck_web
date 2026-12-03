import { UserIcon } from 'lucide-react';
import Image from 'next/image';
import type { UserSummary } from '../types';

// A user's profile picture as a square that fills its container's width, like
// the photos on Facebook's friend cards. alt is empty: the name beside it says
// who it is.
export function UserPhoto({
  user,
}: {
  user: Pick<UserSummary, 'profileImageUrl'>;
}) {
  return (
    <div className="relative flex aspect-square items-center justify-center bg-muted text-muted-foreground">
      {user.profileImageUrl ? (
        // unoptimized: the image host isn't listed in next.config
        // remotePatterns (same as the cover photo).
        <Image
          src={user.profileImageUrl}
          alt=""
          fill
          unoptimized
          className="object-cover"
        />
      ) : (
        <UserIcon className="size-1/3" />
      )}
    </div>
  );
}
