# Plan: เพื่อน (ฝั่ง Web)

> **สถานะ:** ออกแบบแล้ว ยังไม่ได้ implement
>
> ส่วนของ API อยู่ใน repo api ที่ `docs/plans/friends.md` และ `docs/friends/*.md` (9 endpoint ใช้งานได้แล้ว)

## ที่มา

API ส่งคำขอ ยกเลิก ยอมรับ ปฏิเสธ เลิกเป็นเพื่อน ดูสถานะ และดูรายการได้แล้ว แต่ใน web ยังไม่มีปุ่มหรือหน้าไหนใช้

เป้าหมาย:

- บนโปรไฟล์คนอื่นมีปุ่มตามสถานะ: เพิ่มเพื่อน / ยกเลิกคำขอ / ยืนยัน + ลบคำขอ / เพื่อน (เมนูมี "เลิกเป็นเพื่อน" ที่ต้องยืนยันก่อน)
- หน้า `/friends` มีเมนูซ้ายและ 3 หน้า: คำขอเป็นเพื่อน, คำขอที่ส่งไป, เพื่อนทั้งหมด
- header มีแท็บ "เพื่อน"
- (ขั้น 15) หน้าโปรไฟล์ของทุกคนมีการ์ด "เพื่อน"

## การตัดสินใจ

| เรื่อง            | เลือก                                                                                                                                                  |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| เส้นทางข้อมูล      | BFF เดิม: Client Component → Server Action → `features/friend/api` → NestJS                                                                            |
| หลังกดปุ่ม         | `router.refresh()` ทุกครั้งที่ action ตอบกลับ แม้จะล้มเหลว เพราะ 404/409 แปลว่าสถานะเปลี่ยนไปแล้ว (เช่นอีกฝ่ายยกเลิกไปก่อน) หน้าจะได้แสดงปุ่มที่ถูกต้อง                        |
| แสดง error      | `toast.error` เพราะไม่ใช่ฟอร์ม (แบบเดียวกับปุ่มอัปโหลดรูป) ไม่มี toast ตอนสำเร็จ เพราะปุ่มเปลี่ยนเองให้เห็นอยู่แล้ว                                                        |
| เลิกเป็นเพื่อน      | ปุ่ม "เพื่อน" เปิด `DropdownMenu` → "เลิกเป็นเพื่อน" → `AlertDialog` ยืนยัน                                                                                      |
| ตอบคำขอบนโปรไฟล์ | 2 ปุ่ม "ยืนยัน" (primary) + "ลบคำขอ" (secondary)                                                                                                          |
| หน้า `/friends`  | layout มีเมนูซ้าย + 3 route เนื้อหาเป็น grid การ์ดแบบ Facebook จอแคบเมนูเป็นแถวปุ่มแนวนอนด้านบน                                                                   |
| ตัวเลขในเมนูซ้าย   | **ไม่ใส่** เพราะ layout ไม่ render ใหม่ตอนเปลี่ยนหน้า ตัวเลขจะค้าง และต้องยิง API 3 ครั้งทุกหน้า แต่ละหน้าบอกจำนวนในหัวข้อของตัวเองแทน                                    |
| ปุ่มเดียวกันทุกที่     | การ์ดในหน้า `/friends` ใช้ component ปุ่มตัวเดียวกับหน้าโปรไฟล์ ส่งสถานะเข้าไปตามหน้า (incoming → `INCOMING_REQUEST`, sent → `OUTGOING_REQUEST`, list → `FRIENDS`) |

## Wireframe

หน้าโปรไฟล์คนอื่น (ปุ่มอยู่แถวเดียวกับชื่อ ชิดขวาจาก md ขึ้นไป):

```
+--------------------------------------------------+
|                   [ รูปหน้าปก ]                    |
|  (รูป)  สมชาย                     [+ เพิ่มเพื่อน]     |
+--------------------------------------------------+
สถานะอื่น:  [ยกเลิกคำขอ]   |   [ยืนยัน] [ลบคำขอ]   |   [เพื่อน ▾] → เลิกเป็นเพื่อน → dialog
```

หน้า `/friends`:

```
+--------------+-----------------------------------+
| เพื่อน        | คำขอเป็นเพื่อน (2)                   |
|              | +--------+ +--------+             |
| >คำขอเป็นเพื่อน | | [ รูป ] | | [ รูป ] |             |
|  คำขอที่ส่งไป  | | สมชาย  | | สมหญิง |             |
|  เพื่อนทั้งหมด  | |[ยืนยัน] | |[ยืนยัน] |             |
|              | |[ลบคำขอ]| |[ลบคำขอ]|             |
+--------------+-----------------------------------+
```

## โครงสร้างโค้ด

### Types: `src/features/friend/types.ts`

- `FriendshipStatus = 'NONE' | 'OUTGOING_REQUEST' | 'INCOMING_REQUEST' | 'FRIENDS'`
- `UserSummary { id, displayName, profileImageUrl }`
- `FriendRequestItem { user: UserSummary; requestedAt: string }`, `FriendItem { user: UserSummary; friendsSince: string }` (วันที่เป็น `string` ตาม conventions)

### API functions: `src/features/friend/api/friend.api.ts`

`import 'server-only'` ทุกตัว unwrap `{ data }` และ `encodeURIComponent(userId)`:

| ฟังก์ชัน                                                         | Endpoint                                      |
| ------------------------------------------------------------- | --------------------------------------------- |
| `getFriendshipStatus(userId)` → `FriendshipStatus`            | `GET /friends/status/:userId`                 |
| `sendFriendRequest(userId)`                                   | `POST /friends/requests/:userId`              |
| `cancelFriendRequest(userId)`                                 | `DELETE /friends/requests/:userId`            |
| `acceptFriendRequest(userId)`                                 | `POST /friends/requests/:userId/accept`       |
| `rejectFriendRequest(userId)`                                 | `POST /friends/requests/:userId/reject`       |
| `unfriend(userId)`                                            | `DELETE /friends/:userId`                     |
| `getIncomingFriendRequests()` / `getOutgoingFriendRequests()` | `GET /friends/requests/incoming` / `outgoing` |
| `getFriends(userId)`                                          | `GET /friends/of/:userId`                     |

### Schema: `src/features/friend/schemas/friend-user-id.schema.ts`

`z.object({ userId: z.uuid('รหัสผู้ใช้ไม่ถูกต้อง') })` ไว้ตรวจ input ของ action (API เป็นตัวจริง)

### Server Actions: `src/features/friend/actions/`

- หนึ่งไฟล์ต่อ action ตาม conventions: `send-friend-request.action.ts`, `cancel-friend-request.action.ts`, `accept-friend-request.action.ts`, `reject-friend-request.action.ts`, `unfriend.action.ts`
- ทุกตัวรับ `input: unknown` → `safeParse` → เรียก api → คืน `FriendActionResult`
- ส่วนที่ใช้ร่วมกันอยู่ใน `actions/friend-action-result.ts` (`import 'server-only'` ไม่ใช่ `'use server'` เพราะไม่ใช่ action): type `FriendActionResult = { ok: true } | { ok: false; formError: string }` (ไม่มี `fieldErrors` เพราะไม่มี field ให้ผู้ใช้กรอก) และ `toFriendActionFailure(error, actionName)`
- map error:

| `error.code`                                            | `formError`                                            |
| ------------------------------------------------------- | ------------------------------------------------------ |
| `FRIEND_REQUEST_ALREADY_EXISTS`                         | มีคำขอเป็นเพื่อนระหว่างคุณสองคนอยู่แล้ว                         |
| `ALREADY_FRIENDS`                                       | คุณเป็นเพื่อนกันอยู่แล้ว                                       |
| `FRIEND_REQUEST_NOT_FOUND`                              | คำขอนี้ถูกยกเลิกหรือตอบไปแล้ว                                |
| `FRIENDSHIP_NOT_FOUND`                                  | คุณไม่ได้เป็นเพื่อนกันแล้ว                                     |
| `USER_NOT_FOUND`                                        | ไม่พบผู้ใช้นี้                                               |
| `UNAUTHENTICATED`                                       | `clearAccessToken()` แล้ว: เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่  |
| อื่นๆ (`VALIDATION_ERROR`, `CANNOT_FRIEND_SELF`, network) | ทำรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง (log แค่ status + code) |

### ปุ่มตามสถานะ: `src/features/friend/components/friendship-buttons.tsx`

- `'use client'` props `{ userId, name, status }` (`name` ใช้ในข้อความของ dialog)
- ปุ่มตามสถานะ (icon จาก lucide):
  - `NONE`: "เพิ่มเพื่อน" (`UserPlusIcon`, default)
  - `OUTGOING_REQUEST`: "ยกเลิกคำขอ" (`UserXIcon`, secondary)
  - `INCOMING_REQUEST`: "ยืนยัน" (default) + "ลบคำขอ" (secondary)
  - `FRIENDS`: "เพื่อน" (`UserCheckIcon`, secondary) เปิด `DropdownMenu` → "เลิกเป็นเพื่อน" → `AlertDialog` "เลิกเป็นเพื่อนกับ {name} ใช่ไหม" [ยกเลิก] [ยืนยัน]
- dialog เปิดด้วย state ของตัวเองและวางไว้นอก `DropdownMenuContent` (ถ้าวางไว้ในเมนู dialog จะปิดตามเมนู)
- `useTransition` ตัวเดียว ทุกปุ่ม `disabled` ระหว่างรอ และเก็บว่ากดปุ่มไหนอยู่ ปุ่มนั้นจึงแสดง `<Spinner data-icon="inline-start" />`
- ผล action: ไม่สำเร็จ → `toast.error(formError)` จากนั้นทั้งสองกรณี `startTransition(() => router.refresh())` ส่วน `catch` → `toast.error(CONNECTION_ERROR)` ไม่ต้อง refresh

### ปุ่มบนโปรไฟล์: `src/features/friend/components/friendship-actions.tsx`

- Server Component `FriendshipActions({ userId, name })` โหลดสถานะด้วย `getFriendshipStatus` แล้ว render `FriendshipButtons`
- error: `redirectIfUnauthenticated` แล้ว `throw` (ตาม conventions)
- `ProfileHeader` วาง `<Suspense fallback={<FriendshipActionsSkeleton />}>` ไว้ในแถวชื่อ (`md:ml-auto`) เฉพาะเมื่อ `!isOwner` ส่ง `profile.id` (id ที่ API คืน) และ `profileName(profile)`
- โหลดใน Suspense ของตัวเอง เพราะต้องรู้ `isOwner` ก่อน (รู้หลังได้ profile และ current user) ถ้ารวมไว้ใน `Promise.all` เดิมจะทำให้ทั้งหน้ารอเพิ่มอีกรอบ
- `ProfileSkeleton` ไม่ต้องแก้ เพราะไม่รู้ว่าเป็นเจ้าของหรือไม่ จอแคบปุ่มอยู่ใต้ชื่อ หน้าจึงขยับลงเล็กน้อยตอนปุ่มโหลดเสร็จ (ยอมรับได้)

### หน้า `/friends`

| ไฟล์                                                         | หน้าที่                                                                                                        |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `app/(main)/friends/layout.tsx`                             | เมนูซ้าย + พื้นที่เนื้อหา (`md:grid-cols-[280px_1fr]`)                                                              |
| `app/(main)/friends/page.tsx`                               | คำขอเป็นเพื่อน (incoming) metadata "คำขอเป็นเพื่อน \| Fakebuck"                                                   |
| `app/(main)/friends/sent/page.tsx`                          | คำขอที่ส่งไป (outgoing)                                                                                        |
| `app/(main)/friends/list/page.tsx`                          | เพื่อนทั้งหมด (`getFriends(currentUser.id)`)                                                                    |
| `features/friend/components/friends-nav.tsx`                | `'use client'` ลิงก์ 3 หน้า active ตาม `usePathname()` อยู่ใน Suspense + fallback ไม่มีตัว active (แบบ `HeaderNav`) |
| `features/friend/components/incoming-requests-view.tsx` ฯลฯ | Server Component โหลดรายการ จัดการ error แบบ `ProfileView` แล้ว render หัวข้อพร้อมจำนวน + grid หรือข้อความว่าง      |
| `features/friend/components/friend-card.tsx`                | การ์ด: รูปสี่เหลี่ยม (`UserPhoto`) + ชื่อลิงก์ไป `/profile/{id}` + `FriendshipButtons` เต็มความกว้าง                    |
| `features/friend/components/user-photo.tsx`                 | รูปสี่เหลี่ยมจัตุรัส (`next/image` `unoptimized` แบบรูปหน้าปก) ถ้าไม่มีรูปแสดง `UserIcon` บนพื้น `bg-muted`                 |
| `features/friend/components/friend-grid-skeleton.tsx`       | fallback ของแต่ละหน้า (`Skeleton`)                                                                            |

- grid: `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2`
- ข้อความว่าง: "ยังไม่มีคำขอเป็นเพื่อน" / "ยังไม่มีคำขอที่ส่งไป" / "ยังไม่มีเพื่อน" (`text-muted-foreground`)
- ชื่อใช้ `profileName()` จาก `features/profile/format`
- `HeaderNav`: เพิ่ม `{ href: '/friends', label: 'เพื่อน', icon: UsersIcon }` ซึ่ง `isActive` เดิมจับ `/friends/*` ได้อยู่แล้ว

### (ขั้น 15) การ์ด "เพื่อน" บนโปรไฟล์: `features/friend/components/profile-friends-card.tsx`

- Server Component `ProfileFriendsCard({ userId, isOwner })` โหลด `getFriends(userId)` ใน Suspense ของตัวเอง
- `Card` หัวข้อ "เพื่อน" + "{n} คน" แล้ว grid 3 คอลัมน์ ไม่เกิน 9 คน (`UserPhoto` + ชื่อ ลิงก์ไปโปรไฟล์) ถ้าไม่มีเพื่อนแสดง "ยังไม่มีเพื่อน"
- เจ้าของเห็นลิงก์ "ดูเพื่อนทั้งหมด" → `/friends/list` (โปรไฟล์คนอื่นยังไม่มีหน้ารายการเต็ม)
- วางใต้ `ProfileIntro` ในคอลัมน์ซ้ายของ `ProfileView` และเพิ่ม skeleton การ์ดใน `ProfileSkeleton`

### Conventions

อัปเดต `docs/conventions.md` ในขั้นที่มีแนวทางใหม่:

- action ที่ไม่มี field คืน `{ ok: false; formError }` ไม่มี `fieldErrors`
- refresh หลัง action ที่ล้มเหลวเพราะสถานะเปลี่ยน
- เปิด `AlertDialog` จาก `DropdownMenuItem` ด้วย state ที่อยู่นอกเมนู
- โครงสร้างโฟลเดอร์ (`friends/` route, `features/friend/`)

## ลำดับการ implement

ทำทีละขั้น: ทำเฉพาะขั้นนั้น → ตรวจ (`pnpm format`, `pnpm lint`, `tsc`, `pnpm build`) → ผู้ใช้ทดสอบ → commit → push เมื่อสั่ง

- [ ] **12. types + api functions + schema + 5 actions** ยังไม่มี UI ตรวจด้วย tsc, lint, build
- [ ] **13. ปุ่มเพื่อนบนโปรไฟล์** `shadcn add alert-dialog` (ตอบ no ถ้าถามทับไฟล์) + `FriendshipButtons` + `FriendshipActions` + วางใน `ProfileHeader`
  - ทดสอบในเบราว์เซอร์ด้วย 2 บัญชี: ครบทั้ง 4 สถานะ, เลิกเป็นเพื่อนต้องผ่าน dialog, เปิดสองแท็บแล้วยกเลิกจากอีกแท็บ → กดในแท็บเก่าได้ toast และปุ่มเปลี่ยนตามจริง, โปรไฟล์ตัวเองไม่มีปุ่ม
- [ ] **14. หน้า `/friends` + แท็บ "เพื่อน" ใน header** layout + เมนูซ้าย + 3 หน้า + การ์ด + skeleton
  - ทดสอบ: แต่ละหน้าเห็นรายการถูกทิศ เรียงใหม่สุดก่อน, กดปุ่มในการ์ดแล้วการ์ดหายหรือเปลี่ยน, เมนูและแท็บ header active ถูกหน้า, จอแคบเมนูอยู่ด้านบน
- [ ] **15. การ์ด "เพื่อน" บนโปรไฟล์**
  - ทดสอบ: โปรไฟล์ตัวเองและคนอื่นเห็นเพื่อนชุดเดียวกับ API, ไม่เกิน 9 คน, ลิงก์ "ดูเพื่อนทั้งหมด" เฉพาะเจ้าของ

(เลขขั้นต่อจากฝั่ง API ซึ่งเป็นขั้น 1–11)

## การทดสอบ

- `pnpm format`, `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` ผ่านทุกขั้น
- ในเบราว์เซอร์ใช้ 2 บัญชี (A, B) คนละ browser profile:
  1. A เปิดโปรไฟล์ B → เพิ่มเพื่อน → ปุ่มเป็น "ยกเลิกคำขอ"
  2. B เปิด `/friends` เห็น A → ยืนยัน → A อยู่ใน "เพื่อนทั้งหมด"
  3. A เปิดโปรไฟล์ B ปุ่มเป็น "เพื่อน" → เลิกเป็นเพื่อน → dialog → ยืนยัน → ปุ่มเป็น "เพิ่มเพื่อน"
  4. A ส่งใหม่ → B "ลบคำขอ" จากโปรไฟล์ A → ทั้งคู่กลับเป็น "เพิ่มเพื่อน"
  5. cookie เสีย (แก้ค่าใน devtools) แล้วกดปุ่ม → ไป `/login`
