import type { Metadata } from "next";
import Link from "next/link";

import { signOut } from "@/app/auth/actions";
import { DashboardNav, MobileNav } from "@/components/dashboard/nav";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import { Logo } from "@/components/logo";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Overview", template: "%s | Opsbraze" },
  robots: { index: false },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  const account = (
    <div className="border-t pt-4">
      <p className="truncate px-3 text-[13px] text-muted-foreground" title={user.email}>
        {user.email}
      </p>
      <form action={signOut} className="mt-2">
        <SignOutButton />
      </form>
    </div>
  );

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-58 shrink-0 flex-col border-r bg-sidebar p-4 md:flex">
        <Link
          href="/dashboard"
          aria-label="Opsbraze overview"
          className="mt-2 mb-8 ml-2 flex w-fit rounded-md"
        >
          <Logo />
        </Link>
        <div className="flex-1">
          <DashboardNav />
        </div>
        {account}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/85 pr-1.5 pl-4 backdrop-blur-md md:hidden">
          <Link
            href="/dashboard"
            aria-label="Opsbraze overview"
            className="relative flex touch-target rounded-md"
          >
            <Logo />
          </Link>
          <MobileNav footer={account} />
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
