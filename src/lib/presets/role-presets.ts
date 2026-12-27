export const ROLE_PRESETS = ["racer", "musician", "athlete", "general"] as const;
export type RolePreset = (typeof ROLE_PRESETS)[number];

export const ROLE_PRESET_META: Record<
  RolePreset,
  {
    label: string;
    collectionTitle: string;
    collectionNoun: string;
    stats: string[];
  }
> = {
  racer: {
    label: "Racer",
    collectionTitle: "Garage",
    collectionNoun: "car",
    stats: ["Class", "Car #", "Home Track", "PB / Best Lap"],
  },
  musician: {
    label: "Musician",
    collectionTitle: "Instruments & Gear",
    collectionNoun: "instrument",
    stats: ["Genre", "Primary Instrument", "Releases", "Booking"],
  },
  athlete: {
    label: "Athlete",
    collectionTitle: "Events & Gear",
    collectionNoun: "item",
    stats: ["Sport", "Division", "Personal Best", "Team / Club"],
  },
  general: {
    label: "General",
    collectionTitle: "Featured Work",
    collectionNoun: "item",
    stats: ["Specialty", "Based In", "Experience", "Availability"],
  },
};

export function collectionTitleFor(
  preset: RolePreset,
  override: string | null | undefined,
): string {
  const custom = override?.trim();
  return custom || ROLE_PRESET_META[preset].collectionTitle;
}
