"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

/** Landing page navigation on small screens. */
export function SiteMenu({ anchors }: { anchors: { href: string; label: string }[] }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Open menu"
          className="-mr-3 ml-auto text-foreground md:hidden"
        >
          <MenuIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent className="gap-6 p-4 data-[side=right]:w-76">
        <SheetTitle className="flex h-8 items-center">
          <Logo />
        </SheetTitle>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>
        <nav aria-label="Page sections" className="flex flex-col">
          {anchors.map(({ href, label }) => (
            <SheetClose asChild key={href}>
              <a
                href={href}
                className="flex h-11 items-center rounded-md text-base font-medium text-muted-foreground hover:text-foreground"
              >
                {label}
              </a>
            </SheetClose>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          <Button asChild variant="outline" className="h-11">
            <Link href="/login">Log In</Link>
          </Button>
          <Button asChild className="h-11">
            <Link href="/dashboard">Launch Dashboard</Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
