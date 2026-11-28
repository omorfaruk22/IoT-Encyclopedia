import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { I18nProvider } from "@/components/site/i18n-provider";
import { getI18n } from "@/lib/i18n/server";
import { getSettings } from "@/lib/data/admin";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f8fd" },
    { media: "(prefers-color-scheme: dark)", color: "#060d1c" },
  ],
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings().catch(() => null);
  const siteName = settings?.siteName ?? "IoT Encyclopedia";
  const title = settings?.seo?.defaultTitle ?? "IoT Encyclopedia — Global IoT Sensors & Devices Reference";
  const description = settings?.seo?.defaultDescription ?? "Datasheet-backed IoT sensor specifications, pinouts and code.";
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    metadataBase: new URL(base),
    title: { default: title, template: `%s · ${siteName}` },
    description,
    keywords: settings?.seo?.keywords ?? ["IoT sensors", "ESP32", "Arduino", "datasheet", "pinout"],
    applicationName: siteName,
    authors: [{ name: siteName }],
    openGraph: {
      type: "website",
      title,
      description,
      siteName,
      url: base,
      images: [{ url: settings?.seo?.ogImage ?? "/images/og-default.svg", width: 1200, height: 630, alt: siteName }],
    },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
    alternates: { canonical: "/" },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale } = await getI18n();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <I18nProvider locale={locale}>{children}</I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
