import { z } from 'zod';

// Mirrors the rules of PUT /users/me/profile-image and /users/me/cover-image in
// the api repo; the API stays the source of truth. The browser takes the type
// from the file name, the API checks the file's content as well.
export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export const uploadImageSchema = z.object({
  kind: z.enum(['profile', 'cover'], 'ชนิดรูปไม่ถูกต้อง'),
  image: z
    .file('กรุณาเลือกรูป')
    // Checked before the size: a wrong type is the more useful message.
    .mime(IMAGE_MIME_TYPES, 'รองรับเฉพาะไฟล์ JPEG, PNG หรือ WebP')
    .max(MAX_IMAGE_SIZE, 'ไฟล์ใหญ่เกิน 5 MB'),
});

export type UploadImageFormInput = z.input<typeof uploadImageSchema>;
export type UploadImageFormValues = z.output<typeof uploadImageSchema>;
