import 'server-only';

// Shared by the friend actions. Not 'use server': every export of such a file
// becomes a callable action, and these are helpers.

import { z } from 'zod';
import { ApiError } from '@/lib/api';
import { clearAccessToken } from '@/lib/session';
import type { FriendUserIdInput } from '../schemas/friend-user-id.schema';

// No fieldErrors: the buttons have no field for the user to fix, so every
// failure is one message for a toast.
export type FriendActionResult =
  { ok: true } | { ok: false; formError: string };

const FORM_ERROR = 'ทำรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
const UNAUTHENTICATED = 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่';

// Codes that mean the relationship changed since the page loaded (e.g. the
// other user cancelled first). The client refreshes after every result, so
// the page then shows the buttons for the real status.
const MESSAGES: Partial<Record<string, string>> = {
  FRIEND_REQUEST_ALREADY_EXISTS: 'มีคำขอเป็นเพื่อนระหว่างคุณสองคนอยู่แล้ว',
  ALREADY_FRIENDS: 'คุณเป็นเพื่อนกันอยู่แล้ว',
  FRIEND_REQUEST_NOT_FOUND: 'คำขอนี้ถูกยกเลิกหรือตอบไปแล้ว',
  FRIENDSHIP_NOT_FOUND: 'คุณไม่ได้เป็นเพื่อนกันแล้ว',
  USER_NOT_FOUND: 'ไม่พบผู้ใช้นี้',
};

// The input failed the schema: a caller that skipped the buttons.
export function toInvalidInputFailure(
  error: z.ZodError<FriendUserIdInput>,
): FriendActionResult {
  const { fieldErrors } = z.flattenError(error);

  // No userId message when the input isn't an object at all.
  return { ok: false, formError: fieldErrors.userId?.[0] ?? FORM_ERROR };
}

export async function toFriendActionFailure(
  error: unknown,
  actionName: string,
): Promise<FriendActionResult> {
  if (!(error instanceof ApiError)) {
    console.error(`${actionName}: unexpected error`, typeof error);
    return { ok: false, formError: FORM_ERROR };
  }

  // No redirect from an action (see conventions). Deleting the cookie makes
  // Next re-render the page in the same response, which finds no session and
  // sends the user to /login; the message is for the moment before that.
  if (error.code === 'UNAUTHENTICATED') {
    await clearAccessToken();
    return { ok: false, formError: UNAUTHENTICATED };
  }

  const message = MESSAGES[error.code];

  if (message) {
    return { ok: false, formError: message };
  }

  // VALIDATION_ERROR and CANNOT_FRIEND_SELF can't come from the buttons, and
  // the rest are the API's or the network's. Status and code only; ApiError
  // carries no request data.
  console.error(`${actionName}: API error ${error.status} ${error.code}`);
  return { ok: false, formError: FORM_ERROR };
}
