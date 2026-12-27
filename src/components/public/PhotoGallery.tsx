"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { publicMediaUrl } from "@/lib/supabase/storage";
import { DemoArt, isDemoArt } from "@/components/public/DemoArt";
import type { ProfilePhoto } from "@/types/domain";

export function PhotoGallery({ photos }: { photos: ProfilePhoto[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (photos.length === 0) return null;

  return (
    <section>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
        <h2 className="rk-section-title">Photo gallery</h2>
        <span style={{ color: "var(--ink-muted)", fontSize: 13 }}>{photos.length} photos</span>
      </div>
      <div className="rk-gallery" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
        {photos.map((photo, photoIndex) => (
          <button
            key={photo.id}
            ref={(node) => {
              thumbRefs.current[photoIndex] = node;
            }}
            type="button"
            onClick={() => setIndex(photoIndex)}
            aria-label={photo.caption || `Photo ${photoIndex + 1}`}
            style={{
              aspectRatio: "4 / 3",
              border: 0,
              padding: 0,
              borderRadius: 12,
              overflow: "hidden",
              cursor: "pointer",
              background: "var(--surface-2)",
            }}
          >
            <PhotoVisual photo={photo} />
          </button>
        ))}
      </div>
      {index !== null ? (
        <Lightbox
          photos={photos}
          index={index}
          onIndex={setIndex}
          onClose={() => {
            const current = index;
            setIndex(null);
            thumbRefs.current[current]?.focus();
          }}
        />
      ) : null}
      <style>{`
        @media (min-width: 768px) {
          .rk-gallery { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 12px !important; }
        }
      `}</style>
    </section>
  );
}

function PhotoVisual({ photo }: { photo: ProfilePhoto }) {
  if (isDemoArt(photo.storage_path)) {
    return <DemoArt path={photo.storage_path} label={photo.caption || "Gallery photo"} />;
  }
  const src = publicMediaUrl(photo.storage_path);
  if (!src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={photo.caption || ""} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  );
}

function Lightbox({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: ProfilePhoto[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const photo = photos[index];
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const node = dialogRef.current;
    const focusable = () => Array.from(node?.querySelectorAll<HTMLElement>("button") ?? []);
    focusable()[0]?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onIndex((index + 1) % photos.length);
      if (event.key === "ArrowLeft") onIndex((index - 1 + photos.length) % photos.length);
      if (event.key === "Tab") {
        const items = focusable();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, onClose, onIndex, photos.length]);

  return (
    <div className="rk-modal-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Photo lightbox"
        onClick={(event) => event.stopPropagation()}
        onTouchStart={(event) => {
          touchX.current = event.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchX.current == null) return;
          const delta = event.changedTouches[0].clientX - touchX.current;
          if (delta > 40) onIndex((index - 1 + photos.length) % photos.length);
          if (delta < -40) onIndex((index + 1) % photos.length);
        }}
        style={{
          width: "min(920px, 100%)",
          maxHeight: "calc(100vh - 32px)",
          overflow: "auto",
          background: "#0D0E11",
          color: "#F5F6F8",
          borderRadius: 16,
          padding: 16,
          boxShadow: "0 24px 64px rgba(0,0,0,0.35)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
          <span className="tabular">
            {index + 1} / {photos.length}
          </span>
          <button type="button" className="rk-icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div style={{ aspectRatio: "4 / 3", maxHeight: "calc(100vh - 220px)", background: "#000", borderRadius: 12, overflow: "hidden" }}>
          <PhotoVisual photo={photo} />
        </div>
        {photo.caption ? <p style={{ margin: "12px 0 0" }}>{photo.caption}</p> : null}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
          <button
            type="button"
            className="rk-btn rk-btn-secondary"
            onClick={() => onIndex((index - 1 + photos.length) % photos.length)}
          >
            <ChevronLeft size={16} /> Previous
          </button>
          <button
            type="button"
            className="rk-btn rk-btn-secondary"
            onClick={() => onIndex((index + 1) % photos.length)}
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
