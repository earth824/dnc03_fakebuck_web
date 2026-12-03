'use server';

import { sendFriendRequest } from '../api/friend.api';
import { friendUserIdSchema } from '../schemas/friend-user-id.schema';
import {
  toFriendActionFailure,
  toInvalidInputFailure,
  type FriendActionResult,
} from './friend-action-result';

// A Server Action is a public endpoint: anyone can call it without the
// button, so the input is untrusted and validated again here.
export async function sendFriendRequestAction(
  input: unknown,
): Promise<FriendActionResult> {
  const parsed = friendUserIdSchema.safeParse(input);

  if (!parsed.success) {
    return toInvalidInputFailure(parsed.error);
  }

  // Never throw from here: the client would get a generic error instead of a
  // result it can show.
  try {
    await sendFriendRequest(parsed.data.userId);
  } catch (error) {
    return toFriendActionFailure(error, 'sendFriendRequestAction');
  }

  return { ok: true };
}
