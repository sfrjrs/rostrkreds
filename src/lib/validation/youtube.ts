const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const ALLOWED_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

export function isYoutubeId(value: string): boolean {
  return YOUTUBE_ID.test(value);
}

export function extractYoutubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID.test(trimmed)) return trimmed;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (url.protocol !== "https:") return null;
  if (!ALLOWED_HOSTS.has(url.hostname)) return null;

  if (url.hostname === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0] ?? "";
    return YOUTUBE_ID.test(id) ? id : null;
  }

  const parts = url.pathname.split("/").filter(Boolean);
  if (parts[0] === "watch") {
    const id = url.searchParams.get("v") ?? "";
    return YOUTUBE_ID.test(id) ? id : null;
  }
  if ((parts[0] === "shorts" || parts[0] === "embed" || parts[0] === "live") && parts[1]) {
    return YOUTUBE_ID.test(parts[1]) ? parts[1] : null;
  }

  const queryId = url.searchParams.get("v") ?? "";
  return YOUTUBE_ID.test(queryId) ? queryId : null;
}

export function youtubeEmbedUrl(videoId: string): string {
  if (!YOUTUBE_ID.test(videoId)) {
    throw new Error("Invalid YouTube video id.");
  }
  return `https://www.youtube-nocookie.com/embed/${videoId}`;
}

export function youtubePosterUrl(videoId: string): string {
  if (!YOUTUBE_ID.test(videoId)) {
    throw new Error("Invalid YouTube video id.");
  }
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}
