"use client";

import { usePathname } from "@/i18n/navigation";
import { SiteHeader } from "@/components/layout/site-header";

export function BranchHeader() {
  const pathname = usePathname();
  const onDepot = pathname.startsWith("/deposito");
  return <SiteHeader variant={onDepot ? "deposito" : "site"} />;
}
