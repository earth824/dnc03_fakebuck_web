'use server';

import { rejectFriendRequest } from '../api/friend.api';
import { friendUserIdSchema } from '../schemas/friend-user-id.schema';
import {
  toFriendActionFailure,
  toInvalidInputFailure,
  type FriendActionResult,
} from './friend-action-result';

// Validated and never throws, like sendFriendRequestAction.
export async function rejectFriendRequestAction(
  input: unknown,
): Promise<FriendActionResult> {
  const parsed = friendUserIdSchema.safeParse(input);

  if (!parsed.success) {
    return toInvalidInputFailure(parsed.error);
  }

  try {
    await rejectFriendRequest(parsed.data.userId);
  } catch (error) {
    return toFriendActionFailure(error, 'rejectFriendRequestAction');
  }

  return { ok: true };
}
