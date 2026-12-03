'use client';

import {
  SendIcon,
  UserPlusIcon,
  UsersIcon,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/friends', label: 'คำขอเป็นเพื่อน', icon: UserPlusIcon },
  { href: '/friends/sent', label: 'คำขอที่ส่งไป', icon: SendIcon },
  { href: '/friends/list', label: 'เพื่อนทั้งหมด', icon: UsersIcon },
];

// The /friends menu: a column on the left from md up, a row of buttons above
// the content on narrower screens. The current page's item is gray. Without a
// pathname none is.
function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="เมนูเพื่อน"
      className="flex gap-2 overflow-x-auto md:flex-col md:gap-1"
    >
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        // Exact match: /friends is a prefix of the other two.
        const active = pathname === href;

        return (
          <Button
            key={href}
            variant={active ? 'secondary' : 'ghost'}
            size="lg"
            className="md:justify-start"
            asChild
          >
            <Link href={href} aria-current={active ? 'page' : undefined}>
              <Icon data-icon="inline-start" />
              {label}
            </Link>
          </Button>
        );
      })}
    </nav>
  );
}

// Behind Suspense like HeaderNav: a layout's usePathname may not resolve
// while prerendering.
export function FriendsNav() {
  return <NavLinks pathname={usePathname()} />;
}

// The same menu with no item active, until the pathname is known.
export function FriendsNavFallback() {
  return <NavLinks pathname={null} />;
}
