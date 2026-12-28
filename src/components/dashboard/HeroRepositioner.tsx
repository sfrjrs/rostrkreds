"use client";

import React, { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { HeroBanner } from "@/components/public/HeroBanner";
import {
  centeredFocal,
  coverMetrics,
  focalFromDrag,
  focalFromKey,
  formatFocalReadout,
  type HeroFocalPoint,
} from "@/lib/hero-focal";
import { publicMediaUrl } from "@/lib/supabase/storage";

export function HeroRepositioner({
  path,
  demoPath,
  focal,
  onChange,
  onRemove,
}: {
  path: string | null;
  demoPath?: string;
  focal: HeroFocalPoint;
  onChange: (next: HeroFocalPoint) => void;
  onRemove?: () => void;
}) {
  const helpId = useId();
  const statusId = useId();
  const surfaceRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startFocal: HeroFocalPoint;
    overflowX: number;
    overflowY: number;
  } | null>(null);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const src = publicMediaUrl(path) ?? (path?.startsWith("demo:") ? path : demoPath ?? null);
  const hasImage = Boolean(src);

  useEffect(() => {
    if (!src || src.startsWith("demo:")) {
      setImageSize({ width: 2400, height: 900 });
      return;
    }
    const image = new Image();
    image.onload = () => setImageSize({ width: image.naturalWidth, height: image.naturalHeight });
    image.src = src;
  }, [src]);

  if (!hasImage) return null;

  function metricsForSurface() {
    const surface = surfaceRef.current;
    if (!surface) return { overflowX: 0, overflowY: 0 };
    const rect = surface.getBoundingClientRect();
    return coverMetrics(rect.width, rect.height, imageSize.width || 2400, imageSize.height || 900);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    const metrics = metricsForSurface();
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startFocal: focal,
      overflowX: metrics.overflowX,
      overflowY: metrics.overflowY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    onChange(
      focalFromDrag(
        drag.startFocal,
        event.clientX - drag.startX,
        event.clientY - drag.startY,
        { overflowX: drag.overflowX, overflowY: drag.overflowY },
      ),
    );
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const next = focalFromKey(focal, event.key, event.shiftKey);
    if (!next) return;
    event.preventDefault();
    onChange(next === "reset" ? centeredFocal() : next);
  }

  const readout = formatFocalReadout(focal);

  return (
    <div className="rk-hero-reposition">
      <div className="rk-label" id={`${helpId}-label`}>
        Hero position
      </div>
      <p className="rk-help" id={helpId}>
        Drag the image, or focus it and use the arrow keys, to choose which part shows on the public page. Hold Shift
        for larger steps. Press Home or Reset to center to restore the middle of the photo.
      </p>
      <div
        ref={surfaceRef}
        className="rk-hero-focal"
        tabIndex={0}
        role="group"
        aria-labelledby={`${helpId}-label`}
        aria-describedby={`${helpId} ${statusId}`}
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        <HeroBanner path={path} demoPath={demoPath} focalX={focal.x} focalY={focal.y} />
        <div className="rk-hero-focal-hint">Drag to reposition</div>
      </div>
      <div className="rk-hero-preview-grid">
        <figure className="rk-hero-preview">
          <figcaption className="rk-label">Desktop preview</figcaption>
          <ScaledHeroPreview variant="desktop" path={path} demoPath={demoPath} focal={focal} />
        </figure>
        <figure className="rk-hero-preview">
          <figcaption className="rk-label">Mobile preview</figcaption>
          <ScaledHeroPreview variant="mobile" path={path} demoPath={demoPath} focal={focal} />
        </figure>
      </div>
      <div className="rk-hero-focal-toolbar">
        <p className="rk-help tabular" id={statusId} aria-live="polite">
          {readout}
        </p>
        <button type="button" className="rk-btn rk-btn-secondary" onClick={() => onChange(centeredFocal())}>
          Reset to center
        </button>
        {onRemove ? (
          <button type="button" className="rk-btn rk-btn-secondary" onClick={onRemove}>
            Remove banner
          </button>
        ) : null}
      </div>
    </div>
  );
}

function ScaledHeroPreview({
  variant,
  path,
  demoPath,
  focal,
}: {
  variant: "mobile" | "desktop";
  path: string | null;
  demoPath?: string;
  focal: HeroFocalPoint;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const designHeight = variant === "mobile" ? 210 : 300;
  const [designWidth, setDesignWidth] = useState(variant === "mobile" ? 390 : 1280);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const update = () => {
      const nextWidth =
        variant === "mobile"
          ? Math.min(390, window.innerWidth)
          : Math.max(window.innerWidth, 1280);
      setDesignWidth(nextWidth);
      const width = frame.clientWidth;
      setScale(width > 0 ? Math.min(1, width / nextWidth) : 1);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [variant]);

  return (
    <div
      ref={frameRef}
      className={variant === "mobile" ? "rk-hero-preview-frame rk-hero-preview-frame-mobile" : "rk-hero-preview-frame"}
      style={{ height: designHeight * scale }}
    >
      <div
        className="rk-hero-preview-scale"
        style={{
          width: designWidth,
          height: designHeight,
          transform: `scale(${scale})`,
        }}
      >
        <HeroBanner
          path={path}
          demoPath={demoPath}
          focalX={focal.x}
          focalY={focal.y}
          variant={variant}
        />
      </div>
    </div>
  );
}
