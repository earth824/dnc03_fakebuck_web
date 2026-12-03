'use client';

import { CameraIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useTransition, type ChangeEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { CONNECTION_ERROR } from '@/lib/form';
import {
  uploadImageAction,
  type UploadImageActionResult,
} from '../actions/upload-image.action';
import {
  IMAGE_MIME_TYPES,
  uploadImageSchema,
} from '../schemas/upload-image.schema';

const UPLOAD_FAILED = 'อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';

// A camera button that uploads the chosen image as soon as it is picked; no
// preview step. Errors show as toasts, since there is no form to put them in.
export function ProfileImageUploadButton({
  kind,
  label,
  showLabel = false,
}: {
  kind: 'profile' | 'cover';
  // Always the button's accessible name; shown as text only with showLabel.
  label: string;
  // Text beside the icon from md up, like Facebook's "Edit cover photo".
  // Narrower screens keep the icon only, so the button stays clear of the
  // profile picture that overlaps the cover there.
  showLabel?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const image = event.target.files?.[0];
    // Cleared so picking the same file again still fires onChange.
    event.target.value = '';

    if (!image) {
      return;
    }

    // Checked here first so a wrong or oversized file never leaves the browser.
    const parsed = uploadImageSchema.safeParse({ kind, image });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? UPLOAD_FAILED);
      return;
    }

    const formData = new FormData();
    formData.append('kind', kind);
    formData.append('image', image);

    startTransition(async () => {
      let result: UploadImageActionResult;

      try {
        result = await uploadImageAction(formData);
      } catch (error) {
        console.error(error);
        toast.error(CONNECTION_ERROR);
        return;
      }

      if (result.ok) {
        // Inside startTransition, isPending stays true until the page and the
        // header avatar have reloaded with the new image.
        startTransition(() => router.refresh());
        return;
      }

      toast.error(
        result.fieldErrors.image ?? result.formError ?? UPLOAD_FAILED,
      );
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size={showLabel ? 'lg' : 'icon-round'}
        aria-label={label}
        disabled={isPending}
        onClick={() => inputRef.current?.click()}
      >
        {isPending ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <CameraIcon data-icon="inline-start" />
        )}
        {showLabel && <span className="hidden md:inline">{label}</span>}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_MIME_TYPES.join(',')}
        hidden
        onChange={onChange}
      />
    </>
  );
}
