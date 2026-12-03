import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ProfileFriendsCardSkeleton } from '@/features/friend/components/profile-friends-card';

// Shown while ProfileView loads. Mirrors its layout (cover, overlapping
// picture, name, intro and friends cards) so nothing jumps when the profile
// arrives.
export function ProfileSkeleton() {
  return (
    <>
      <section className="bg-card shadow-sm">
        <div className="mx-auto max-w-5xl">
          <Skeleton className="aspect-[2.7/1] max-h-100 rounded-t-none rounded-b-lg" />
          <div className="flex flex-col items-center gap-4 px-4 pb-6 md:flex-row md:items-end md:px-8">
            <Skeleton className="-mt-21 size-42 rounded-full ring-4 ring-card md:-mt-8" />
            <Skeleton className="h-9 w-48 md:mb-4" />
          </div>
        </div>
      </section>
      <div className="mx-auto grid max-w-5xl gap-4 p-4 md:grid-cols-5">
        <div className="flex flex-col gap-4 md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>แนะนำตัว</CardTitle>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-5 w-40" />
            </CardContent>
          </Card>
          <ProfileFriendsCardSkeleton />
        </div>
      </div>
    </>
  );
}
