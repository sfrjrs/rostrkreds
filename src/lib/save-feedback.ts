import type { ActionResult } from "@/types/domain";

export type SaveActionResult<T = unknown> = ActionResult<T> | void;

export function isNextControlFlowError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const digest = "digest" in error && typeof error.digest === "string" ? error.digest : "";
  if (
    digest.startsWith("NEXT_REDIRECT") ||
    digest.startsWith("NEXT_NOT_FOUND") ||
    digest.startsWith("NEXT_HTTP_ERROR_FALLBACK")
  ) {
    return true;
  }
  const message = error instanceof Error ? error.message : "";
  return message === "NEXT_REDIRECT" || message === "NEXT_NOT_FOUND";
}

export function toErrorMessage(error: unknown, fallback = "Could not save. Try again."): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  if (typeof error === "string" && error.trim()) return error;
  return fallback;
}

export function isFailedResult(result: SaveActionResult<unknown>): result is { ok: false; error: string } {
  return Boolean(result && typeof result === "object" && "ok" in result && result.ok === false);
}

export async function firstFailure(
  actions: Array<() => Promise<SaveActionResult<unknown>>>,
): Promise<ActionResult> {
  for (const action of actions) {
    const result = await action();
    if (isFailedResult(result)) return result;
  }
  return { ok: true };
}
