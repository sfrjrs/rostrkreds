import { describe, expect, it } from "vitest";
import { extractYoutubeId, youtubeEmbedUrl } from "@/lib/validation/youtube";

describe("YouTube URL/ID parser", () => {
  it("accepts a bare 11-character id", () => {
    expect(extractYoutubeId("dQw4w9wgGcQ")).toBe("dQw4w9wgGcQ");
  });

  it("extracts ids from watch, short, embed, and youtu.be URLs", () => {
    expect(extractYoutubeId("https://www.youtube.com/watch?v=dQw4w9wgGcQ")).toBe("dQw4w9wgGcQ");
    expect(extractYoutubeId("https://youtu.be/dQw4w9wgGcQ")).toBe("dQw4w9wgGcQ");
    expect(extractYoutubeId("https://www.youtube.com/shorts/dQw4w9wgGcQ")).toBe("dQw4w9wgGcQ");
    expect(extractYoutubeId("https://www.youtube-nocookie.com/embed/dQw4w9wgGcQ")).toBe("dQw4w9wgGcQ");
    expect(extractYoutubeId("https://m.youtube.com/watch?v=dQw4w9wgGcQ")).toBe("dQw4w9wgGcQ");
  });

  it("rejects http, foreign hosts, and malformed ids", () => {
    expect(extractYoutubeId("http://www.youtube.com/watch?v=dQw4w9wgGcQ")).toBeNull();
    expect(extractYoutubeId("https://example.com/watch?v=dQw4w9wgGcQ")).toBeNull();
    expect(extractYoutubeId("https://www.youtube.com/watch?v=short")).toBeNull();
    expect(extractYoutubeId("not a url")).toBeNull();
  });

  it("builds privacy-enhanced embed URLs", () => {
    expect(youtubeEmbedUrl("dQw4w9wgGcQ")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9wgGcQ");
  });
});
