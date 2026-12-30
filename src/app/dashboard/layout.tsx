import { LogOutIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { signOut } from "@/app/auth/actions";
import { DashboardNav, MobileNav } from "@/components/dashboard/nav";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Overview", template: "%s | Opsbraze" },
  robots: { index: false },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  const account = (
    <div className="border-t pt-3">
      <p className="truncate px-2.5 text-sm text-muted-foreground" title={user.email}>
        {user.email}
      </p>
      <form action={signOut} className="mt-1">
        <Button
          type="submit"
          variant="ghost"
          className="w-full justify-start gap-2.5 text-muted-foreground"
        >
          <LogOutIcon />
          Sign Out
        </Button>
      </form>
    </div>
  );

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r bg-sidebar p-3 md:flex">
        <Link href="/dashboard" aria-label="Opsbraze overview" className="mb-6 w-fit rounded-md px-2 pt-2">
          <Logo />
        </Link>
        <div className="flex-1">
          <DashboardNav />
        </div>
        {account}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background px-4 md:hidden">
          <Link href="/dashboard" aria-label="Opsbraze overview">
            <Logo />
          </Link>
          <MobileNav footer={account} />
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
