import Link from "next/link";
import { Cpu, Mail } from "lucide-react";
import { NewsletterForm } from "./newsletter-form";
import { getI18n } from "@/lib/i18n/server";
import type { NavCategory } from "./header";

export async function Footer({
  siteName,
  description,
  contactEmail,
  categories,
  features,
}: {
  siteName: string;
  description: string;
  contactEmail: string;
  categories: NavCategory[];
  features: { newsletter: boolean };
}) {
  const { t } = await getI18n();
  return (
    <footer className="mt-20 border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-brand-600 text-white">
                <Cpu className="h-4.5 w-4.5" />
              </span>
              <span className="text-sm font-bold">{siteName}</span>
            </Link>
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed ink-muted">{description}</p>
            <a
              href={`mailto:${contactEmail}`}
              className="mt-4 inline-flex items-center gap-2 text-[13px] font-medium text-brand-600 hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              {contactEmail}
            </a>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider ink-muted">{t("footer.explore")}</p>
            <ul className="mt-3 space-y-2 text-[13px]">
              {[
                { label: t("footer.allSensors"), href: "/sensors" },
                { label: t("nav.categories"), href: "/categories" },
                { label: t("nav.boards"), href: "/boards" },
                { label: t("footer.communicationModules"), href: "/communication" },
                { label: t("footer.compareSensors"), href: "/compare" },
                { label: t("footer.priceIndex"), href: "/prices" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="ink-muted transition-colors hover:text-brand-600">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider ink-muted">{t("footer.learn")}</p>
            <ul className="mt-3 space-y-2 text-[13px]">
              {[
                { label: t("footer.tutorials"), href: "/tutorials" },
                { label: t("footer.projects"), href: "/projects" },
                { label: t("footer.glossary"), href: "/glossary" },
                { label: t("footer.manufacturers"), href: "/manufacturers" },
                { label: t("footer.aboutData"), href: "/about" },
                { label: t("footer.contact"), href: "/contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="ink-muted transition-colors hover:text-brand-600">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider ink-muted">{t("footer.categories")}</p>
            <ul className="mt-3 space-y-2 text-[13px]">
              {categories.slice(0, 6).map((category) => (
                <li key={category.slug}>
                  <Link href={`/categories/${category.slug}`} className="ink-muted transition-colors hover:text-brand-600">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {features.newsletter ? (
          <div className="mt-12 grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-6 md:grid-cols-[1.2fr_1fr] md:items-center">
            <div>
              <h3 className="text-base font-bold">New sensor references, monthly</h3>
              <p className="mt-1 text-[13px] ink-muted">
                Datasheet-backed additions, price updates and tutorials. No spam, unsubscribe at any time.
              </p>
            </div>
            <NewsletterForm />
          </div>
        ) : null}

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--border)] pt-6 text-[11.5px] ink-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {siteName}. Technical data is compiled from manufacturer datasheets; see each
            sensor for sources and verification status.
          </p>
          <p className="max-w-xl md:text-right">
            Safety note: hobby sensors are indicators, not certified safety devices. Never rely on them for life-safety
            decisions.
          </p>
        </div>
      </div>
    </footer>
  );
}
