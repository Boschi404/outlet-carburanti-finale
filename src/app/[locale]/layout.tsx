import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { fontVariables } from "@/lib/fonts";
import { SITE_URL } from "@/lib/site";
import { BranchHeader } from "@/components/layout/branch-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CookieBanner } from "@/components/layout/cookie-banner";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { EventNotices } from "@/components/events/event-notices";
import { getUpcomingEvents } from "@/lib/events/service";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const lang = locale === "en" ? "en" : locale === "sl" ? "sl" : "it";
  const ogLocale = locale === "en" ? "en_GB" : locale === "sl" ? "sl_SI" : "it_IT";
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("defaultTitle"),
      template: "%s — Outlet Carburanti",
    },
    description: t("defaultDescription"),
    openGraph: { siteName: "Outlet Carburanti", type: "website", locale: ogLocale },
    alternates: {
      canonical: `/${lang}`,
      languages: { "it-IT": "/it", "en-GB": "/en", "sl-SI": "/sl", "x-default": "/it" },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("meta");
  const events = await getUpcomingEvents();

  return (
    <html lang={locale} className={fontVariables}>
      {/* Palette bone/giallo/verde voluta dal cliente (bozze): il fondo crema è intenzionale. */}
      <body className="min-h-screen bg-bone text-ink antialiased" data-impeccable-ignore="cream-palette">
        <NextIntlClientProvider>
          <ScrollToTop />
          <a href="#main-content" className="skip-link">
            Vai al contenuto principale
          </a>
          {locale === "sl" && (
            <p className="bg-[#FBF0CF] px-4 py-1.5 text-center text-xs font-semibold text-[#141A16]">
              {t("translationNotice") || "Samodejni prevod — osnutek v preverjanju"}
            </p>
          )}
          <BranchHeader />
          <EventNotices events={events} />
          <main id="main-content">{children}</main>
          <SiteFooter />
          <CookieBanner />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
