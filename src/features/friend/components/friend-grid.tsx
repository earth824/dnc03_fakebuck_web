import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const GRID_CLASS_NAME = 'grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4';

// A /friends page: its title with the count, then the cards, or a message
// when there are none.
export function FriendGrid({
  title,
  count,
  emptyMessage,
  children,
}: {
  title: string;
  count: number;
  emptyMessage: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">
        {title}
        {count > 0 && (
          <span className="font-normal text-muted-foreground"> ({count})</span>
        )}
      </h1>
      {count > 0 ? (
        <div className={GRID_CLASS_NAME}>{children}</div>
      ) : (
        <p className="text-muted-foreground">{emptyMessage}</p>
      )}
    </section>
  );
}

// Shown while a /friends page loads. The title is known up front, so only
// the count and the cards are placeholders.
export function FriendGridSkeleton({ title }: { title: string }) {
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{title}</h1>
      <div className={GRID_CLASS_NAME}>
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index} size="sm" className="pt-0">
            <Skeleton className="aspect-square rounded-none" />
            <CardHeader>
              <Skeleton className="h-5 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-9 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
