const SUPPORTED_HOSTS = [
  "instagram.com",
  "tiktok.com",
  "youtube.com",
  "youtu.be",
];

export function extractVideoUrl(message: string): string | null {
  const candidates = message.match(/https:\/\/[^\s<>]+/gi) ?? [];
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate.replace(/[),.!?;]+$/, ""));
      const host = url.hostname.toLowerCase();
      if (
        url.protocol === "https:" &&
        !url.username &&
        !url.password &&
        !url.port &&
        SUPPORTED_HOSTS.some(
          (domain) => host === domain || host.endsWith(`.${domain}`),
        )
      ) {
        return url.toString();
      }
    } catch {
      // Keep looking for another URL in the message.
    }
  }
  return null;
}
