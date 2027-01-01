import Link from "next/link";

import { SiteMenu } from "@/components/landing/site-menu";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export const ANCHORS = [
  { href: "#live-demo", label: "Live Demo" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#pricing", label: "Pricing" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="plate flex h-16 items-center gap-10 px-4 sm:px-6">
        <Link href="/" aria-label="Opsbraze home" className="relative flex touch-target rounded-md">
          <Logo />
        </Link>
        <nav aria-label="Page sections" className="hidden items-center gap-6 md:flex">
          {ANCHORS.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 md:flex">
          <Button asChild variant="ghost" size="sm">
            <Link href="/login">Log In</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard">Launch Dashboard</Link>
          </Button>
        </div>
        <SiteMenu anchors={ANCHORS} />
      </div>
    </header>
  );
}
