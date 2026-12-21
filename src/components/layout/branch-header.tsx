"use client";

import { usePathname } from "@/i18n/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { DepositoHeader } from "@/components/layout/deposito-header";

export function BranchHeader() {
  const pathname = usePathname();
  return pathname.startsWith("/deposito") ? <DepositoHeader /> : <SiteHeader />;
}
