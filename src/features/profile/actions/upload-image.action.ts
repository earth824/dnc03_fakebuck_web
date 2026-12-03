'use server';

import { z } from 'zod';
import { ApiError } from '@/lib/api';
import { clearAccessToken } from '@/lib/session';
import { uploadCoverImage, uploadProfileImage } from '../api/profile.api';
import {
  uploadImageSchema,
  type UploadImageFormInput,
} from '../schemas/upload-image.schema';

type UploadImageFieldErrors = Partial<
  Record<keyof UploadImageFormInput, string>
>;

export type UploadImageActionResult =
  | { ok: true }
  | {
      ok: false;
      fieldErrors: UploadImageFieldErrors;
      // An error that belongs to no single field.
      formError?: string;
    };

const FORM_ERROR = 'อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
const PAYLOAD_TOO_LARGE = 'ไฟล์ใหญ่เกิน 5 MB';
const IMAGE_UPLOAD_FAILED = 'อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่';
const UNAUTHENTICATED = 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่';
const INVALID_IMAGE = 'รองรับเฉพาะไฟล์ JPEG, PNG หรือ WebP';

// A Server Action is a public endpoint: anyone can call it without the upload
// button, so the input is untrusted and validated again here.
export async function uploadImageAction(
  input: unknown,
): Promise<UploadImageActionResult> {
  // A file can only arrive in FormData; a plain object can't carry one.
  if (!(input instanceof FormData)) {
    return { ok: false, fieldErrors: {}, formError: FORM_ERROR };
  }

  const parsed = uploadImageSchema.safeParse({
    kind: input.get('kind'),
    image: input.get('image'),
  });

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);

    return {
      ok: false,
      fieldErrors: {
        kind: fieldErrors.kind?.[0],
        image: fieldErrors.image?.[0],
      },
    };
  }

  const { kind, image } = parsed.data;
  const upload = kind === 'profile' ? uploadProfileImage : uploadCoverImage;

  // Never throw from here: the client would get a generic error instead of a
  // result it can show.
  try {
    await upload(image);
  } catch (error) {
    return toFailure(error);
  }

  return { ok: true };
}

async function toFailure(error: unknown): Promise<UploadImageActionResult> {
  if (!(error instanceof ApiError)) {
    // Not from the API layer: log the type only, the value may hold the file.
    console.error('uploadImageAction: unexpected error', typeof error);
    return { ok: false, fieldErrors: {}, formError: FORM_ERROR };
  }

  if (error.code === 'PAYLOAD_TOO_LARGE') {
    return { ok: false, fieldErrors: { image: PAYLOAD_TOO_LARGE } };
  }

  if (error.code === 'IMAGE_UPLOAD_FAILED') {
    return { ok: false, fieldErrors: {}, formError: IMAGE_UPLOAD_FAILED };
  }

  // No redirect from an action (see conventions). Deleting the cookie makes
  // Next re-render the page in the same response, which finds no session and
  // sends the user to /login; the message is for the moment before that.
  if (error.code === 'UNAUTHENTICATED') {
    await clearAccessToken();
    return { ok: false, fieldErrors: {}, formError: UNAUTHENTICATED };
  }

  // The schema above already rejects a missing file, so this is a file whose
  // content isn't an image although its name says so. The API's message is in
  // English; users get the Thai one.
  if (
    error.code === 'VALIDATION_ERROR' &&
    error.details.some((detail) => detail.field === 'image')
  ) {
    return { ok: false, fieldErrors: { image: INVALID_IMAGE } };
  }

  // Status and code only; ApiError carries no request data.
  console.error(`uploadImageAction: API error ${error.status} ${error.code}`);
  return { ok: false, fieldErrors: {}, formError: FORM_ERROR };
}
