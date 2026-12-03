import Link from 'next/link';
import { Button } from '@/components/ui/button';

// Shown when ProfileView calls notFound(): the id is unknown or not a UUID.
export default function ProfileNotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 p-12 text-center">
      <h1 className="text-xl font-bold">ไม่พบผู้ใช้</h1>
      <p className="text-muted-foreground">
        ลิงก์ที่คุณเปิดอาจไม่ถูกต้อง หรือบัญชีนี้ถูกลบไปแล้ว
      </p>
      <Button asChild>
        <Link href="/">ไปที่หน้าหลัก</Link>
      </Button>
    </div>
  );
}
