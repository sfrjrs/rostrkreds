"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  isFailedResult,
  isNextControlFlowError,
  toErrorMessage,
  type SaveActionResult,
} from "@/lib/save-feedback";
import type { ActionResult } from "@/types/domain";

export type SaveStatus = "idle" | "dirty" | "saving" | "saved" | "error";

const SAVED_MS = 2500;

export function useSaveFeedback(options?: { successMessage?: string; errorFallback?: string }) {
  const successMessage = options?.successMessage ?? "Saved";
  const errorFallback = options?.errorFallback ?? "Could not save. Try again.";
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const inFlightRef = useRef(false);
  const editedDuringSaveRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const successMessageRef = useRef(successMessage);
  const errorFallbackRef = useRef(errorFallback);
  successMessageRef.current = successMessage;
  errorFallbackRef.current = errorFallback;

  const clearTimer = useCallback(() => {
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const markDirty = useCallback(() => {
    if (inFlightRef.current) editedDuringSaveRef.current = true;
    clearTimer();
    setError(null);
    setAnnouncement("");
    setStatus("dirty");
  }, [clearTimer]);

  const run = useCallback(
    async <T,>(
      action: () => Promise<SaveActionResult<T>>,
      runOptions?: { successMessage?: string },
    ): Promise<ActionResult<T>> => {
      if (inFlightRef.current) {
        return { ok: false, error: "Save already in progress." };
      }

      inFlightRef.current = true;
      editedDuringSaveRef.current = false;
      clearTimer();
      setError(null);
      setAnnouncement("");
      setStatus("saving");

      try {
        const result = await action();
        if (isFailedResult(result)) {
          setError(result.error || errorFallbackRef.current);
          setStatus("error");
          return result;
        }

        const message = runOptions?.successMessage ?? successMessageRef.current;
        setAnnouncement(message);
        if (editedDuringSaveRef.current) {
          setStatus("dirty");
        } else {
          setStatus("saved");
          timerRef.current = window.setTimeout(() => {
            setStatus((current) => (current === "saved" ? "idle" : current));
            setAnnouncement("");
            timerRef.current = null;
          }, SAVED_MS);
        }
        return (result ?? { ok: true }) as ActionResult<T>;
      } catch (caught) {
        if (isNextControlFlowError(caught)) throw caught;
        const message = toErrorMessage(caught, errorFallbackRef.current);
        setError(message);
        setStatus("error");
        return { ok: false, error: message };
      } finally {
        inFlightRef.current = false;
      }
    },
    [clearTimer],
  );

  return {
    status,
    error,
    announcement,
    pending: status === "saving",
    markDirty,
    run,
    inFlight: inFlightRef,
  };
}
