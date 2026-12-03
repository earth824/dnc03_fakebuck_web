# Plan: อัปโหลดรูปโปรไฟล์และรูปหน้าปก (ฝั่ง Web)

> **สถานะ:** ใช้งานได้แล้ว (ข้ามขั้นที่ 11)
>
> ส่วนของ API อยู่ใน repo api ที่ `docs/plans/profile-images.md` (endpoint `PUT /users/me/profile-image` และ `PUT /users/me/cover-image`)

## ที่มา

`/profile/[userId]` แสดงรูปโปรไฟล์และรูปหน้าปกได้แล้ว แต่ยังไม่มีทางตั้งค่ารูป

เป้าหมาย: เจ้าของโปรไฟล์กดปุ่มกล้องบนรูปโปรไฟล์หรือรูปหน้าปก → เลือกไฟล์ → อัปโหลด → หน้าโปรไฟล์และ avatar ใน header เปลี่ยนเป็นรูปใหม่

## การตัดสินใจ

| เรื่อง       | เลือก                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------ |
| เส้นทางไฟล์  | Client Component → Server Action (`FormData`) → `features/profile/api` → NestJS → Cloudinary (BFF เดิม) |
| UX         | **อัปโหลดทันที** หลังเลือกไฟล์ แสดง spinner ระหว่างรอ สำเร็จแล้ว `router.refresh()` (dialog preview ทำทีหลังได้)   |
| แสดง error | toast ของ shadcn `sonner` เพราะไม่ใช่ฟอร์ม และปุ่มวางทับรูปจึงไม่มีที่วาง `Alert`                                  |
| ใครเห็นปุ่ม   | เฉพาะเจ้าของโปรไฟล์ (`isOwner`)                                                                          |

ข้อจำกัดไฟล์ตาม API: `image/jpeg`, `image/png`, `image/webp` ไม่เกิน 5 MB

## โครงสร้างโค้ด

### API function: `src/features/profile/api/profile.api.ts`

- เพิ่ม `uploadProfileImage(file)` และ `uploadCoverImage(file)`
- สร้าง `FormData` ใส่ field `image` แล้ว `api.put(...)` พร้อม unwrap `{ data }` คืน `Profile`
- override `Content-Type` เฉพาะ request นี้ เพราะ default ของ `lib/api.ts` เป็น JSON และ axios ต้องตั้ง boundary ของ multipart เอง
- ตั้ง `timeout` ยาวขึ้น (เช่น 30 วินาที) เฉพาะ request นี้ เพราะ API ต้องส่งต่อไป Cloudinary อีกทอด

### Schema: `src/features/profile/schemas/upload-image.schema.ts`

```ts
// Mirrors the API rules; the API is the source of truth.
z.object({
  kind: z.enum(['profile', 'cover']),
  image: z.file().max(5 MB).mime(['image/jpeg', 'image/png', 'image/webp']),
})
```

ข้อความ error เป็นภาษาไทย

### Server Action: `src/features/profile/actions/upload-image.action.ts`

- `uploadImageAction(input: unknown)` เช็ก `input instanceof FormData` ก่อน แล้วดึง `kind` กับ `image` มา validate ซ้ำด้วย schema เดียวกัน
- เลือก `uploadProfileImage` หรือ `uploadCoverImage` ตาม `kind`
- คืน `{ ok: true } | { ok: false; fieldErrors: { kind?: string; image?: string }; formError?: string }`
- map error:

| `error.code`                             | ผลลัพธ์                                                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `VALIDATION_ERROR` ที่มี detail ของ `image` | `image`: รองรับเฉพาะไฟล์ JPEG, PNG หรือ WebP (ไม่ใช้ `toFieldErrors` เพราะข้อความของ API เป็นภาษาอังกฤษ)              |
| `PAYLOAD_TOO_LARGE`                      | `image`: ไฟล์ใหญ่เกิน 5 MB                                                                                       |
| `IMAGE_UPLOAD_FAILED`                    | `formError`: อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่                                                                       |
| `UNAUTHENTICATED`                        | เรียก `clearAccessToken()` แล้วคืน `formError`: เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่ (Next render หน้าใหม่แล้วพาไป `/login`) |
| อื่นๆ                                      | `formError`: อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่อีกครั้ง                                                                  |

- log แค่ `status` และ `code` ไม่ log ไฟล์หรือ error object
- ไม่เรียก `redirect()` ใน action

### Config: `next.config.ts`

- ตั้ง `bodySizeLimit` ของ Server Action เป็น `'6mb'` (ค่า default 1 MB และต้องเผื่อ overhead ของ multipart)
- ตรวจตำแหน่ง key จาก `node_modules/next/dist/docs` ก่อนแก้

### Toast

- `pnpm dlx shadcn@latest add sonner` (ตอบ "no" ถ้า CLI ถามว่าจะทับไฟล์ที่แก้ไว้)
- วาง `<Toaster />` ใน root layout

### ตรวจว่าเป็นเจ้าของ: `src/features/profile/components/profile-view.tsx`

- เรียก `getCurrentUser()` คู่กับ `getUserProfile(userId)` (`getCurrentUser` ใช้ `cache()` และ header เรียกอยู่แล้ว จึงไม่ยิง API ซ้ำ)
- `isOwner = currentUser.id === profile.id` เทียบกับ `profile.id` ที่ API คืน ไม่ใช่ `userId` จาก URL เพราะ API รับ UUID ได้ทั้งตัวพิมพ์เล็กและใหญ่
- ส่งแค่ `isOwner` ลงไป ไม่ส่ง object user (มี email)

### ปุ่มอัปโหลด: `src/features/profile/components/profile-image-upload-button.tsx`

- `'use client'` รับ prop `kind: 'profile' | 'cover'`
- ปุ่ม + `<input type="file" hidden accept="image/jpeg,image/png,image/webp">`
- เมื่อเลือกไฟล์: ตรวจด้วย schema ฝั่ง client ก่อน → สร้าง `FormData` → เรียก action ใน `useTransition`
- ระหว่างรอ: `disabled={isPending}` + `<Spinner data-icon="inline-start" />`
- สำเร็จ: `router.refresh()` เพื่อให้ทั้งหน้าและ header โหลดรูปใหม่
- ล้มเหลว: toast ข้อความจาก `fieldErrors.image` หรือ `formError`
- `try/catch` รอบการเรียก action ถ้าเข้า `catch` แสดง `CONNECTION_ERROR`
- reset ค่า input หลังเลือก เพื่อให้เลือกไฟล์เดิมซ้ำได้

### วางปุ่ม: `src/features/profile/components/profile-header.tsx`

- รับ prop `isOwner`
- รูปโปรไฟล์: ห่อ `Avatar` ด้วย wrapper `relative` แล้ววางปุ่มกล้องกลม (`size="icon-round"`) ที่มุมล่างขวา
- รูปหน้าปก: ปุ่ม "แก้ไขรูปหน้าปก" ที่มุมล่างขวาของกล่อง cover (กล่องเป็น `relative` อยู่แล้ว)
- `className` ใช้เฉพาะ layout ถ้าต้องการหน้าตาใหม่ให้เพิ่ม variant
- ปุ่มวางทับรูป ไม่ทำให้ layout เปลี่ยน จึงไม่ต้องแก้ `profile-skeleton.tsx`

### Conventions

อัปเดต `docs/conventions.md` ในการเปลี่ยนแปลงเดียวกัน: วิธีส่ง multipart ผ่าน `lib/api`, การใช้ toast, `bodySizeLimit`

## ลำดับการ implement

เริ่มหลังฝั่ง API เสร็จ ทำทีละขั้น: ทำเฉพาะขั้นนั้น → ตรวจ → ผู้ใช้ทดสอบ → commit → push เมื่อสั่ง

- [x] **7. API function + schema + `uploadImageAction` + `bodySizeLimit`** ยังไม่มี UI ตรวจด้วย tsc, lint, build
- [x] **8. shadcn `sonner` + `<Toaster />`**
- [x] **9. `isOwner` + ปุ่มกล้องบนรูปโปรไฟล์** ผู้ใช้ทดสอบ end-to-end ในเบราว์เซอร์ avatar ใน header ต้องเปลี่ยนด้วย
- [x] **10. ปุ่มรูปหน้าปก** ใช้ component เดิมกับ `kind="cover"`
- [ ] ~~**11. (ทางเลือก)** ตั้ง `images.remotePatterns` ให้ `res.cloudinary.com` แล้วเอา `unoptimized` ออก หรือใช้ Cloudinary transformation ย่อขนาดรูป~~ **ข้าม**
  - ตอนนี้ทุกที่โหลดไฟล์ต้นฉบับ (ไม่เกิน 5 MB) ใช้งานได้ปกติ แค่ไม่ประหยัด ยังไม่คุ้มสำหรับจำนวนผู้ใช้ตอนนี้
  - ถ้ากลับมาทำ: `remotePatterns` ต้องจำกัด path ถึง `/<cloud-name>/image/upload/**` ส่วน `priority` ของรูปหน้าปกเปลี่ยนเป็น `preload` เพราะ deprecated ใน Next 16
  - `remotePatterns` ช่วยแค่รูปหน้าปก `AvatarImage` (Radix) โหลด `src` เองแล้วค่อย render `<img>` จึงห่อ `<Image />` ไม่ได้ เพราะจะโหลดสองไฟล์ ให้ใช้ `getImageProps()` แล้วส่งแค่ `props.src` ให้ `AvatarImage` แทน

(เลขขั้นต่อจากฝั่ง API ซึ่งเป็นขั้น 1–6)

## การทดสอบ

- `pnpm format`, `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` ผ่าน
- ในเบราว์เซอร์:
  - เปิดโปรไฟล์ตัวเองเห็นปุ่ม เปิดโปรไฟล์คนอื่นไม่เห็นปุ่ม
  - อัปรูปโปรไฟล์แล้วรูปเปลี่ยนทั้งในหน้าและใน header
  - อัปรูปหน้าปกแล้วรูปหน้าปกเปลี่ยน
  - ไฟล์ผิดชนิดหรือใหญ่เกิน 5 MB ได้ toast ภาษาไทย และไม่มี request ไปถึง API
  - ระหว่างอัปโหลดปุ่มถูก disable และมี spinner
