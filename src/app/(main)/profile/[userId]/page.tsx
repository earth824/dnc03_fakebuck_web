import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProfileSkeleton } from '@/features/profile/components/profile-skeleton';
import { ProfileView } from '@/features/profile/components/profile-view';

export const metadata: Metadata = {
  title: 'โปรไฟล์ | Fakebuck',
};

// userId is only known per request, so it is read inside Suspense: the header
// and the skeleton show at once while the profile loads.
export default function ProfilePage({
  params,
}: PageProps<'/profile/[userId]'>) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      {params.then(({ userId }) => (
        <ProfileView userId={userId} />
      ))}
    </Suspense>
  );
}
