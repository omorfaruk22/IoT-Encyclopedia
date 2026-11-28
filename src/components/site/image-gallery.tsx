"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";
import type { ImageRef } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ImageGallery({ images, name }: { images: ImageRef[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active];

  if (!images.length) {
    return (
      <div className="flex h-72 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)] text-[var(--ink-muted)]">
        <ImageIcon className="h-8 w-8" />
        <p className="text-xs font-medium">No product photo registered yet</p>
        <p className="max-w-[16rem] text-center text-[11px]">
          Images are added by the editorial team from the manufacturer or an authorised distributor. We never substitute
          a photo from another model.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="relative flex h-72 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-white sm:h-80">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.url}
          alt={current.alt || name}
          className="max-h-full max-w-full object-contain p-4"
          loading="eager"
        />
        <span className="absolute left-3 top-3 rounded-full bg-navy-900/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
          {current.kind}
        </span>
      </div>
      {images.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-thin">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              className={cn(
                "h-16 w-16 shrink-0 overflow-hidden rounded-lg border bg-white p-1 transition-colors",
                index === active ? "border-brand-600 ring-2 ring-brand-500/25" : "border-[var(--border)]",
              )}
              aria-label={`View image ${index + 1}`}
              aria-pressed={index === active}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="" className="h-full w-full object-contain" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}
      {current.credit ? (
        <p className="mt-2 text-[10.5px] leading-relaxed ink-muted">
          {current.credit}
          {current.license ? ` · ${current.license}` : ""}
          {current.sourceUrl ? (
            <>
              {" · "}
              <a href={current.sourceUrl} className="underline hover:text-brand-600" target="_blank" rel="noopener noreferrer nofollow">
                source
              </a>
            </>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
