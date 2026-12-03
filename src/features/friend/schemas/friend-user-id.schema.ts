import { z } from 'zod';

// Mirrors the userId rule of the /friends endpoints in the api repo; the API
// stays the source of truth.
export const friendUserIdSchema = z.object({
  userId: z.uuid('รหัสผู้ใช้ไม่ถูกต้อง'),
});

export type FriendUserIdInput = z.input<typeof friendUserIdSchema>;
