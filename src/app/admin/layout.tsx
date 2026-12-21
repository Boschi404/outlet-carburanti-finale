import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { fontVariables } from "@/lib/fonts";
import messages from "@/messages/it.json";
import "../globals.css";

export const metadata: Metadata = {
  title: "Area riservata — Outlet Carburanti",
  description: "Pannello di gestione dei prezzi dei carburanti.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it" className={fontVariables}>
      <body className="min-h-screen bg-bone text-ink antialiased">
        <NextIntlClientProvider locale="it" messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
