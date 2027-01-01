import Link from "next/link";

import { CenteredPlate } from "@/components/centered-plate";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <CenteredPlate>
      <Link href="/" aria-label="Opsbraze home" className="relative mb-8 flex w-fit touch-target rounded-md">
        <Logo />
      </Link>
      {children}
    </CenteredPlate>
  );
}
