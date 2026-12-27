export const SOCIAL_PLATFORMS = [
  "instagram",
  "youtube",
  "tiktok",
  "x",
  "spotify",
  "soundcloud",
  "website",
  "email",
  "other",
] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export type SocialLink = {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
};

const BLOCKED_PROTOCOLS = /^(javascript|data|vbscript|http):/i;

export function validateSocialUrl(platform: SocialPlatform, raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const value = raw.trim();
  if (!value) {
    return { ok: false, error: "Enter a URL." };
  }
  if (BLOCKED_PROTOCOLS.test(value)) {
    return { ok: false, error: "Only https:// links are allowed. Email uses mailto:." };
  }

  if (platform === "email") {
    const email = value.startsWith("mailto:") ? value.slice("mailto:".length) : value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: "Enter a valid email address." };
    }
    return { ok: true, url: `mailto:${email}` };
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, error: "Enter a full https:// URL." };
  }

  if (url.protocol !== "https:") {
    return { ok: false, error: "Only https:// URLs are allowed." };
  }
  return { ok: true, url: url.toString() };
}

export function sanitizeSocialLinks(links: SocialLink[]): SocialLink[] {
  const cleaned: SocialLink[] = [];
  for (const link of links) {
    const result = validateSocialUrl(link.platform, link.url);
    if (!result.ok) continue;
    cleaned.push({
      ...link,
      label: link.label.trim() || defaultSocialLabel(link.platform),
      url: result.url,
    });
  }
  return cleaned.slice(0, 10);
}

export function defaultSocialLabel(platform: SocialPlatform): string {
  switch (platform) {
    case "instagram":
      return "Instagram";
    case "youtube":
      return "YouTube";
    case "tiktok":
      return "TikTok";
    case "x":
      return "X";
    case "spotify":
      return "Spotify";
    case "soundcloud":
      return "SoundCloud";
    case "website":
      return "Website";
    case "email":
      return "Contact";
    default:
      return "Link";
  }
}
