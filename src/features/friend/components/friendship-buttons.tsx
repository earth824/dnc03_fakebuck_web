'use client';

import {
  UserCheckIcon,
  UserMinusIcon,
  UserPlusIcon,
  UserXIcon,
  type LucideIcon,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import { CONNECTION_ERROR } from '@/lib/form';
import { cn } from '@/lib/utils';
import { acceptFriendRequestAction } from '../actions/accept-friend-request.action';
import { cancelFriendRequestAction } from '../actions/cancel-friend-request.action';
import type { FriendActionResult } from '../actions/friend-action-result';
import { rejectFriendRequestAction } from '../actions/reject-friend-request.action';
import { sendFriendRequestAction } from '../actions/send-friend-request.action';
import { unfriendAction } from '../actions/unfriend.action';
import type { FriendshipStatus } from '../types';

type FriendAction = 'send' | 'cancel' | 'accept' | 'reject' | 'unfriend';

const ACTIONS: Record<
  FriendAction,
  (input: unknown) => Promise<FriendActionResult>
> = {
  send: sendFriendRequestAction,
  cancel: cancelFriendRequestAction,
  accept: acceptFriendRequestAction,
  reject: rejectFriendRequestAction,
  unfriend: unfriendAction,
};

// The buttons for the signed-in user's relationship with another user, like
// Facebook's: add friend, cancel request, confirm or delete a request, or a
// "friends" menu to unfriend. The status comes from the server; after any
// action the page refreshes and passes the new one.
export function FriendshipButtons({
  userId,
  // The other user's name, for the unfriend dialog.
  name,
  status,
  // Full-width buttons, one per row, for the narrow cards in /friends.
  stacked = false,
}: {
  userId: string;
  name: string;
  status: FriendshipStatus;
  stacked?: boolean;
}) {
  const buttonClassName = cn(stacked && 'w-full');
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  // Which button shows the spinner; only read while isPending.
  const [pendingAction, setPendingAction] = useState<FriendAction | null>(null);
  // Held here and the dialog kept outside the menu: inside it, the dialog
  // would unmount as soon as the menu closes.
  const [confirmOpen, setConfirmOpen] = useState(false);

  function run(action: FriendAction) {
    setPendingAction(action);
    startTransition(async () => {
      let result: FriendActionResult;

      try {
        result = await ACTIONS[action]({ userId });
      } catch (error) {
        // Nothing reached the API, so the status the page shows still holds.
        console.error(error);
        toast.error(CONNECTION_ERROR);
        return;
      }

      if (!result.ok) {
        toast.error(result.formError);
      }

      // Also after a failure: a 404 or 409 means the status changed meanwhile
      // (e.g. the other user cancelled first), and the page should show the
      // buttons for the real one. isPending lasts until it has.
      startTransition(() => router.refresh());
    });
  }

  function icon(action: FriendAction, Icon?: LucideIcon) {
    if (isPending && pendingAction === action) {
      return <Spinner data-icon="inline-start" />;
    }

    return Icon && <Icon data-icon="inline-start" />;
  }

  if (status === 'NONE') {
    return (
      <Button
        size="lg"
        className={buttonClassName}
        disabled={isPending}
        onClick={() => run('send')}
      >
        {icon('send', UserPlusIcon)}
        เพิ่มเพื่อน
      </Button>
    );
  }

  if (status === 'OUTGOING_REQUEST') {
    return (
      <Button
        variant="secondary"
        size="lg"
        className={buttonClassName}
        disabled={isPending}
        onClick={() => run('cancel')}
      >
        {icon('cancel', UserXIcon)}
        ยกเลิกคำขอ
      </Button>
    );
  }

  if (status === 'INCOMING_REQUEST') {
    return (
      <div className={cn('flex gap-2', stacked && 'flex-col')}>
        <Button
          size="lg"
          className={buttonClassName}
          disabled={isPending}
          onClick={() => run('accept')}
        >
          {icon('accept')}
          ยืนยัน
        </Button>
        <Button
          variant="secondary"
          size="lg"
          className={buttonClassName}
          disabled={isPending}
          onClick={() => run('reject')}
        >
          {icon('reject')}
          ลบคำขอ
        </Button>
      </div>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="secondary"
            size="lg"
            className={buttonClassName}
            disabled={isPending}
          >
            {icon('unfriend', UserCheckIcon)}
            เพื่อน
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => setConfirmOpen(true)}
            >
              <UserMinusIcon />
              เลิกเป็นเพื่อน
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>เลิกเป็นเพื่อนกับ {name} ใช่ไหม</AlertDialogTitle>
            <AlertDialogDescription>
              {name} จะถูกนำออกจากรายชื่อเพื่อนของคุณ
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            {/* Closes the dialog by itself; the spinner shows on the
                "friends" button meanwhile. */}
            <AlertDialogAction onClick={() => run('unfriend')}>
              ยืนยัน
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
