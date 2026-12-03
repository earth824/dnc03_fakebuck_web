import { UserIcon } from 'lucide-react';
import Image from 'next/image';
import { Suspense } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  FriendshipActions,
  FriendshipActionsSkeleton,
} from '@/features/friend/components/friendship-actions';
import { profileName } from '../format';
import type { Profile } from '../types';
import { ProfileImageUploadButton } from './profile-image-upload-button';

// The top of a profile page, laid out like Facebook's: a wide cover photo with
// rounded bottom corners, the profile picture overlapping its lower edge, and
// the name beside it (below it on narrow screens).
export function ProfileHeader({
  profile,
  // Shows the upload buttons, which only the owner may use; others get the
  // friendship buttons instead.
  isOwner,
}: {
  profile: Profile;
  isOwner: boolean;
}) {
  const name = profileName(profile);

  return (
    <section className="bg-card shadow-sm">
      <div className="mx-auto max-w-5xl">
        <div className="relative aspect-[2.7/1] max-h-100 overflow-hidden rounded-b-lg bg-linear-to-b from-muted to-secondary">
          {profile.coverImageUrl && (
            // unoptimized: the image host isn't known yet, so it can't be
            // listed in next.config remotePatterns.
            <Image
              src={profile.coverImageUrl}
              alt=""
              fill
              unoptimized
              priority
              className="object-cover"
            />
          )}
          {isOwner && (
            <div className="absolute right-4 bottom-4">
              <ProfileImageUploadButton
                kind="cover"
                label="แก้ไขรูปหน้าปก"
                showLabel
              />
            </div>
          )}
        </div>
        <div className="flex flex-col items-center gap-4 px-4 pb-6 md:flex-row md:items-end md:px-8">
          {/* relative: the camera button sits on the picture's lower right,
              over it rather than beside it, so the layout (and the skeleton)
              is the same for owners and visitors. */}
          <div className="relative -mt-21 md:-mt-8">
            <Avatar size="xl">
              {profile.profileImageUrl && (
                <AvatarImage src={profile.profileImageUrl} alt={name} />
              )}
              <AvatarFallback>
                <UserIcon />
              </AvatarFallback>
            </Avatar>
            {isOwner && (
              <div className="absolute right-1 bottom-3">
                <ProfileImageUploadButton
                  kind="profile"
                  label="เปลี่ยนรูปโปรไฟล์"
                />
              </div>
            )}
          </div>
          <h1 className="text-3xl font-bold md:pb-4">{name}</h1>
          {!isOwner && (
            <div className="md:ml-auto md:pb-4">
              {/* Its own Suspense: isOwner is known only once the profile and
                  the current user have loaded, so loading the status with
                  them would make the whole page wait one more round trip. */}
              <Suspense fallback={<FriendshipActionsSkeleton />}>
                {/* profile.id, not the URL's: the API returns it lowercase. */}
                <FriendshipActions userId={profile.id} name={name} />
              </Suspense>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
