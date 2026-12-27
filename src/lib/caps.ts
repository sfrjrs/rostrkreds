export const CAPS = {
  stats: 8,
  videos: 12,
  photos: 24,
  collectionItems: 20,
  specRows: 12,
  socialLinks: 10,
} as const;

export type CapKey = keyof typeof CAPS;

export function remainingSlots(used: number, cap: number): number {
  return Math.max(0, cap - used);
}

export function assertWithinCap(used: number, cap: number, label: string): void {
  if (used >= cap) {
    throw new Error(`${label} is limited to ${cap}.`);
  }
}
