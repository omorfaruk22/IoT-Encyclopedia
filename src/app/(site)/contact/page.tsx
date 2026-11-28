import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageSquare, Timer } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { ContactForm } from "@/components/site/contact-form";
import { getSettings } from "@/lib/data/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Report a correction, request a component, or ask about the IoT Encyclopedia data and automation.",
};

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> / <span className="text-[var(--ink)]">Contact</span>
      </nav>
      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Contact</h1>
        <p className="mt-1 max-w-3xl text-[13.5px] ink-muted">
          Corrections with a source get priority. For part requests, tell us what you are building — it helps us judge
          which details matter.
        </p>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_260px]">
        <ContactForm />
        <aside className="space-y-3">
          <Card className="p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ink-muted">
              <Mail className="h-3.5 w-3.5" /> Email
            </p>
            <a href={`mailto:${settings.contactEmail ?? "hello@iotencyclopedia.dev"}`} className="mt-1 block text-[12.5px] font-semibold text-brand-600 hover:underline">
              {settings.contactEmail ?? "hello@iotencyclopedia.dev"}
            </a>
          </Card>
          <Card className="p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ink-muted">
              <Timer className="h-3.5 w-3.5" /> Response time
            </p>
            <p className="mt-1 text-[12.5px] ink-muted">Usually within two working days. Corrections affecting safety are handled first.</p>
          </Card>
          <Card className="p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ink-muted">
              <MessageSquare className="h-3.5 w-3.5" /> Before you write
            </p>
            <ul className="mt-1 space-y-1 text-[12px] ink-muted">
              <li>Start with the <Link href="/tutorials" className="text-brand-600 hover:underline">tutorials</Link> — most wiring questions are answered there.</li>
              <li>Price reports: include the shop URL and the date you saw it.</li>
              <li>Datasheet corrections: link the exact page or table.</li>
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  );
}
