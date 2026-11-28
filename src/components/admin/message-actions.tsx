"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, Check } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function MessageActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function update(next: "read" | "archived") {
    setBusy(true);
    await fetch(`/api/admin/contact-messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex gap-1">
      {status === "new" ? (
        <Button size="sm" variant="outline" loading={busy} onClick={() => update("read")}>
          <Check className="h-3 w-3" /> Mark read
        </Button>
      ) : null}
      {status !== "archived" ? (
        <Button size="sm" variant="ghost" loading={busy} onClick={() => update("archived")}>
          <Archive className="h-3 w-3" /> Archive
        </Button>
      ) : null}
    </div>
  );
}
