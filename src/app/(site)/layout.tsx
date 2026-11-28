import { getSettings } from "@/lib/data/admin";
import { listBoards, listCategories } from "@/lib/data/catalog";
import { getSession } from "@/lib/auth/session";
import { ensureSeeded } from "@/lib/bootstrap";
import { databaseDegraded } from "@/lib/db";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { CurrencyProvider } from "@/components/site/currency";
import { CompareProvider, CompareDock } from "@/components/site/compare";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  await ensureSeeded();
  const [settings, categories, boards, session] = await Promise.all([
    getSettings(),
    listCategories().catch(() => []),
    listBoards().catch(() => []),
    getSession().catch(() => null),
  ]);

  const navCategories = categories.map((category) => ({ name: category.name, slug: category.slug }));
  const navBoards = boards.slice(0, 10).map((board) => ({ name: board.name, slug: board.slug }));

  return (
    <CurrencyProvider>
      <CompareProvider>
        <div className="flex min-h-screen flex-col">
          <Header
            siteName={settings.siteName}
            tagline={settings.tagline}
            categories={navCategories}
            boards={navBoards}
            session={session ? { name: session.name, role: session.role } : null}
            announcement={settings.announcement || undefined}
          />
          {databaseDegraded() ? (
            <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-[12px] font-medium text-amber-900 dark:text-amber-200">
              Database unreachable — showing bundled demo data. Admin edits are not persisted until MongoDB connects.
            </div>
          ) : null}
          {settings.maintenanceMode ? (
            <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-[12px] font-medium text-amber-900 dark:text-amber-200">
              The site is in maintenance mode — data may be temporarily out of date.
            </div>
          ) : null}
          <main className="flex-1">{children}</main>
          <Footer
            siteName={settings.siteName}
            description={settings.description}
            contactEmail={settings.contactEmail}
            categories={navCategories}
            features={{ newsletter: settings.features.newsletter }}
          />
          <CompareDock />
        </div>
      </CompareProvider>
    </CurrencyProvider>
  );
}
