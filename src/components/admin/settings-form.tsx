"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field, Input, Textarea } from "@/components/ui/primitives";

export interface SettingsValues {
  siteName: string;
  tagline: string;
  description: string;
  contactEmail: string;
  announcement: string;
  maintenanceMode: boolean;
  showEstimates: boolean;
  automationEnabled: boolean;
  automationSchedule: string;
  automationRequireApproval: boolean;
}

export function SettingsForm({ initial, role }: { initial: SettingsValues; role: string }) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const readonly = role !== "admin";

  function set<K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    const response = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteName: values.siteName,
        tagline: values.tagline,
        description: values.description,
        contactEmail: values.contactEmail,
        announcement: values.announcement || undefined,
        maintenanceMode: values.maintenanceMode,
        priceDefaults: { ...initial, primaryCurrency: "BDT", secondaryCurrency: "USD", showEstimates: values.showEstimates },
        automation: {
          enabled: values.automationEnabled,
          scheduleCron: values.automationSchedule,
          requireApproval: values.automationRequireApproval,
        },
      }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error ?? "Could not save settings");
      return;
    }
    setMessage("Settings saved.");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {error ? <Alert tone="danger" title="Not saved">{error}</Alert> : null}
      {message ? <Alert tone="success" title="Saved">{message}</Alert> : null}
      {readonly ? <Alert tone="warning" title="Read-only">Only admins can change site settings.</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Site name" htmlFor="siteName">
          <Input id="siteName" value={values.siteName} onChange={(event) => set("siteName", event.target.value)} disabled={readonly} />
        </Field>
        <Field label="Tagline" htmlFor="tagline">
          <Input id="tagline" value={values.tagline} onChange={(event) => set("tagline", event.target.value)} disabled={readonly} />
        </Field>
      </div>

      <Field label="Description" htmlFor="description" hint="Used as the default meta description.">
        <Textarea id="description" rows={3} value={values.description} onChange={(event) => set("description", event.target.value)} disabled={readonly} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Contact email" htmlFor="contactEmail">
          <Input id="contactEmail" type="email" value={values.contactEmail} onChange={(event) => set("contactEmail", event.target.value)} disabled={readonly} />
        </Field>
        <Field label="Announcement banner" htmlFor="announcement" hint="Leave blank to hide.">
          <Input id="announcement" value={values.announcement} onChange={(event) => set("announcement", event.target.value)} disabled={readonly} />
        </Field>
      </div>

      <fieldset className="card space-y-2 p-4">
        <legend className="px-1 text-[11.5px] font-bold uppercase tracking-wide ink-muted">Features</legend>
        {[
          { key: "maintenanceMode" as const, label: "Maintenance mode (public site shows a notice)" },
          { key: "showEstimates" as const, label: "Show estimated prices with warning badges" },
        ].map((toggle) => (
          <label key={toggle.key} className="flex items-center gap-2 text-[12.5px]">
            <input
              type="checkbox"
              checked={values[toggle.key]}
              onChange={(event) => set(toggle.key, event.target.checked)}
              disabled={readonly}
              className="h-4 w-4 accent-brand-600"
            />
            {toggle.label}
          </label>
        ))}
      </fieldset>

      <fieldset className="card space-y-2 p-4">
        <legend className="px-1 text-[11.5px] font-bold uppercase tracking-wide ink-muted">Automation</legend>
        <label className="flex items-center gap-2 text-[12.5px]">
          <input type="checkbox" checked={values.automationEnabled} onChange={(event) => set("automationEnabled", event.target.checked)} disabled={readonly} className="h-4 w-4 accent-brand-600" />
          Enable scheduled collection
        </label>
        <label className="flex items-center gap-2 text-[12.5px]">
          <input type="checkbox" checked={values.automationRequireApproval} onChange={(event) => set("automationRequireApproval", event.target.checked)} disabled={readonly} className="h-4 w-4 accent-brand-600" />
          Require editor approval before publishing collected data
        </label>
        <Field label="Cron schedule" htmlFor="schedule" hint="Example: 0 6 * * * (daily at 06:00 UTC).">
          <Input id="schedule" value={values.automationSchedule} onChange={(event) => set("automationSchedule", event.target.value)} disabled={readonly} />
        </Field>
      </fieldset>

      <div className="flex items-center justify-between">
        <p className="text-[10.5px] ink-muted">Secrets (AUTH_SECRET, MONGODB_URI, CRON_SECRET) stay in environment variables.</p>
        <Button type="submit" loading={busy} disabled={readonly}>Save settings</Button>
      </div>
    </form>
  );
}
