"use client";

import { useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { Alert, Button, Input } from "@/components/ui/primitives";

export interface MediaRow {
  _id: string;
  url: string;
  alt: string;
  folder: string;
  credit?: string;
  license?: string;
  sourceUrl?: string;
  uploadedBy?: string;
  createdAt: string;
}

export function MediaManager({ initial }: { initial: MediaRow[] }) {
  const [rows, setRows] = useState(initial);
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [folder, setFolder] = useState("sensors");
  const [credit, setCredit] = useState("");
  const [license, setLicense] = useState("Unknown");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const response = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, alt, folder, credit, license, kind: "photo", uploadedBy: "" }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Could not add the image");
      setBusy(false);
      return;
    }
    const refreshed = await fetch("/api/admin/media", { cache: "no-store" });
    if (refreshed.ok) {
      const list = (await refreshed.json()) as MediaRow[];
      setRows(Array.isArray(list) ? list : []);
    }
    setUrl("");
    setAlt("");
    setBusy(false);
  }

  async function remove(id: string) {
    if (!window.confirm("Remove this media reference? Files on disk are not deleted.")) return;
    const response = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    if (response.ok) setRows((current) => current.filter((row) => row._id !== id));
    else setError("Delete failed");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <div>
        {rows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border)] p-10 text-center text-[12.5px] ink-muted">
            No media references yet.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((row) => (
              <figure key={row._id} className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                <div className="flex h-32 items-center justify-center bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={row.url} alt={row.alt} className="h-full w-full object-contain p-2" loading="lazy" />
                </div>
                <figcaption className="p-2.5">
                  <p className="truncate text-[11.5px] font-semibold">{row.alt || row.url.split("/").pop()}</p>
                  <p className="truncate text-[10px] ink-muted">{row.folder} · {row.license}</p>
                  <p className="truncate text-[10px] ink-muted">{row.credit ?? "credit unknown"}</p>
                  <button onClick={() => remove(row._id)} className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-danger-500 hover:underline">
                    <Trash2 className="h-3 w-3" /> Remove
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={add} className="card h-fit space-y-3 p-4">
        <p className="flex items-center gap-1.5 text-[12px] font-bold">
          <ImagePlus className="h-4 w-4" /> Add image reference
        </p>
        {error ? <Alert tone="danger" title="Could not add">{error}</Alert> : null}
        <label className="block text-[11.5px] font-semibold">
          Image URL
          <Input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="/images/sensors/dht22.jpg" required className="mt-1" />
        </label>
        <label className="block text-[11.5px] font-semibold">
          Alt text
          <Input value={alt} onChange={(event) => setAlt(event.target.value)} placeholder="DHT22 sensor module" required className="mt-1" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-[11.5px] font-semibold">
            Folder
            <select value={folder} onChange={(event) => setFolder(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[12.5px]">
              {["sensors", "boards", "modules", "projects", "general"].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="block text-[11.5px] font-semibold">
            Licence
            <Input value={license} onChange={(event) => setLicense(event.target.value)} className="mt-1" />
          </label>
        </div>
        <label className="block text-[11.5px] font-semibold">
          Credit / source
          <Input value={credit} onChange={(event) => setCredit(event.target.value)} placeholder="Retailer photo, example.com" className="mt-1" />
        </label>
        <Button type="submit" size="sm" loading={busy} className="w-full">Save reference</Button>
        <p className="text-[10.5px] ink-muted">
          Only reference images you are allowed to use. Placeholder art is generated by the site when a photo is missing —
          never substitute an unrelated part.
        </p>
      </form>
    </div>
  );
}
