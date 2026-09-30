import { createHash } from "node:crypto";
import { chmod, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

if (process.platform !== "linux" || process.arch !== "x64") {
  console.info("Skipping Linux yt-dlp binary on this platform.");
  process.exit(0);
}

const destination = join(process.cwd(), "bin", "yt-dlp_linux");
const expectedSha256 =
  "58162f9bfdc27458ea47bfcb311cf47028f17d8154a8bf7d689861d46399230a";
const checksum = (data) => createHash("sha256").update(data).digest("hex");

try {
  if (checksum(await readFile(destination)) === expectedSha256) {
    await chmod(destination, 0o755);
    console.info("yt-dlp binary is ready.");
    process.exit(0);
  }
} catch {
  // Download the pinned binary below.
}

const url =
  "https://github.com/yt-dlp/yt-dlp/releases/download/2026.08.19/yt-dlp_linux";
const response = await fetch(url);
if (!response.ok)
  throw new Error(`yt-dlp binary download failed: HTTP ${response.status}`);
const binary = Buffer.from(await response.arrayBuffer());
if (checksum(binary) !== expectedSha256)
  throw new Error("yt-dlp binary checksum mismatch");
await mkdir(join(process.cwd(), "bin"), { recursive: true });
await writeFile(destination, binary, { mode: 0o755 });
await chmod(destination, 0o755);
console.info("yt-dlp binary is ready.");
