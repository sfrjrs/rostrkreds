"use client";

import { useEffect, useId, useRef, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, QrCode, Share2, X } from "lucide-react";

export function ShareActions({ url, label = "Share / Copy link" }: { url: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const qrButtonRef = useRef<HTMLButtonElement>(null);
  const liveId = useId();

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  }

  async function share() {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (coarse && navigator.share) {
      try {
        await navigator.share({ url, title: "RostrKreds" });
        return;
      } catch {
        // Fall through to copy.
      }
    }
    await copyLink();
  }

  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <button type="button" className="rk-btn rk-btn-primary" onClick={share} style={{ borderRadius: 999 }}>
        {copied ? <Check size={16} /> : <Share2 size={16} />}
        {copied ? "Copied!" : label}
      </button>
      <button
        type="button"
        className="rk-icon-btn"
        aria-label="Copy link"
        onClick={copyLink}
      >
        <Copy size={18} />
      </button>
      <button
        ref={qrButtonRef}
        type="button"
        className="rk-btn rk-btn-secondary"
        onClick={() => setQrOpen(true)}
      >
        <QrCode size={16} />
        QR code
      </button>
      <span id={liveId} className="sr-only" aria-live="polite">
        {copied ? "Link copied." : copyError ? "Couldn’t copy. Select the link instead." : ""}
      </span>
      {copyError ? (
        <label style={{ width: "100%" }}>
          <span className="rk-help">Couldn’t copy. Select the link instead.</span>
          <input className="rk-input" readOnly value={url} onFocus={(event) => event.currentTarget.select()} />
        </label>
      ) : null}
      {qrOpen ? (
        <QrModal
          url={url}
          onClose={() => {
            setQrOpen(false);
            qrButtonRef.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
}

function QrModal({ url, onClose }: { url: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>("");
  const titleId = useId();

  useEffect(() => {
    QRCode.toString(url, {
      type: "svg",
      errorCorrectionLevel: "H",
      margin: 2,
      color: { dark: "#0D0E11", light: "#FFFFFF" },
    }).then(setSvg);
  }, [url]);

  useEffect(() => {
    const node = dialogRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusable = () =>
      Array.from(node?.querySelectorAll<HTMLElement>("button, [href], input, textarea, select") ?? []);
    focusable()[0]?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "Tab") {
        const items = focusable();
        if (items.length === 0) return;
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
    return () => {
      document.removeEventListener("keydown", onKey);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  async function downloadPng() {
    const dataUrl = await QRCode.toDataURL(url, {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 1024,
      color: { dark: "#0D0E11", light: "#FFFFFF" },
    });
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "rostrkreds-qr.png";
    link.click();
  }

  async function copyLink() {
    await navigator.clipboard.writeText(url);
  }

  return (
    <div className="rk-modal-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="rk-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 id={titleId} style={{ margin: 0, fontSize: 18 }}>
            Share this page
          </h2>
          <button type="button" className="rk-icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div
          style={{ margin: "16px auto", width: 220, height: 220, background: "#fff" }}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
        <p className="tabular" style={{ textAlign: "center", fontSize: 13, wordBreak: "break-all" }}>
          {url}
        </p>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button type="button" className="rk-btn rk-btn-primary" onClick={downloadPng} style={{ flex: 1 }}>
            Download PNG
          </button>
          <button type="button" className="rk-btn rk-btn-secondary" onClick={copyLink} style={{ flex: 1 }}>
            Copy link
          </button>
        </div>
      </div>
    </div>
  );
}
