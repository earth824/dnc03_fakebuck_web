import Link from 'next/link';
import { Suspense } from 'react';
import { Logo } from '@/components/logo';
import { TooltipProvider } from '@/components/ui/tooltip';
import { getCurrentUser } from '@/features/auth/current-user';
import { AccountMenu, AccountMenuFallback } from './account-menu';
import { HeaderNav, HeaderNavFallback } from './header-nav';

// Reads the session, so it sits behind Suspense: the rest of the header stays
// in the static shell and shows at once.
async function CurrentAccountMenu() {
  const user = await getCurrentUser();

  // Pick the fields here: the whole user (email included) must not reach the
  // Client Component.
  return (
    <AccountMenu
      user={{
        id: user.id,
        displayName: user.displayName,
        profileImageUrl: user.profileImageUrl,
      }}
    />
  );
}

// The top bar of every signed-in page, laid out like Facebook's: logo on the
// left, tabs in the middle, account menu on the right. It shows only what
// works; search and the round action buttons come with their features.
export function Header() {
  return (
    <TooltipProvider delayDuration={300}>
      <header className="sticky top-0 z-50 grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-2 bg-card px-4 shadow-sm">
        <div className="flex items-center">
          <Link href="/" aria-label="Fakebuck หน้าหลัก">
            <Logo className="text-3xl" />
          </Link>
        </div>
        <Suspense fallback={<HeaderNavFallback />}>
          <HeaderNav />
        </Suspense>
        <div className="flex items-center justify-end">
          <Suspense fallback={<AccountMenuFallback />}>
            <CurrentAccountMenu />
          </Suspense>
        </div>
      </header>
    </TooltipProvider>
  );
}
