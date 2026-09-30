import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { binaries } from "@/lib/video/binaries";
import { runProcess } from "@/lib/video/process";

export const MAX_WHATSAPP_VIDEO_BYTES = 15_000_000;
const MAX_DOWNLOAD_BYTES = 64_000_000;

export class UnsendableVideoError extends Error {}

export type DownloadedVideo = {
  path: string;
  filename: string;
  mimeType: "video/mp4";
  size: number;
  cleanup: () => Promise<void>;
};

type Probe = {
  streams?: Array<{ codec_type?: string; codec_name?: string }>;
};

async function probeVideo(path: string): Promise<Probe> {
  const result = await runProcess(
    binaries.ffprobe,
    [
      "-v",
      "error",
      "-show_entries",
      "stream=codec_type,codec_name",
      "-of",
      "json",
      path,
    ],
    15_000,
  );
  return JSON.parse(result.stdout) as Probe;
}

function isCompatible(probe: Probe): boolean {
  const video =
    probe.streams?.filter((stream) => stream.codec_type === "video") ?? [];
  const audio =
    probe.streams?.filter((stream) => stream.codec_type === "audio") ?? [];
  return (
    video.length === 1 &&
    video[0].codec_name === "h264" &&
    audio.length <= 1 &&
    (audio.length === 0 || audio[0].codec_name === "aac")
  );
}

export async function downloadVideo(url: string): Promise<DownloadedVideo> {
  const directory = await mkdtemp(join(tmpdir(), "save-bot-"));
  const cleanup = () => rm(directory, { recursive: true, force: true });

  try {
    await runProcess(
      binaries.ytDlp,
      [
        "--ignore-config",
        "--js-runtimes",
        "node",
        "--remote-components",
        "ejs:github",
        "--no-playlist",
        "--no-cache-dir",
        "--max-filesize",
        String(MAX_DOWNLOAD_BYTES),
        "--socket-timeout",
        "20",
        "--ffmpeg-location",
        binaries.ffmpeg,
        "-f",
        "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b",
        "--merge-output-format",
        "mp4",
        "-o",
        join(directory, "video.%(ext)s"),
        url,
      ],
      180_000,
    );

    const files = (await readdir(directory)).filter(
      (name) => !name.endsWith(".part"),
    );
    if (files.length !== 1) throw new Error("yt-dlp did not produce one video");
    let path = join(directory, files[0]);
    const sourceStat = await stat(path);
    if (!sourceStat.isFile() || sourceStat.size > MAX_DOWNLOAD_BYTES) {
      throw new UnsendableVideoError("Downloaded file is too large");
    }

    const probe = await probeVideo(path);
    if (
      !path.toLowerCase().endsWith(".mp4") ||
      !isCompatible(probe) ||
      sourceStat.size > MAX_WHATSAPP_VIDEO_BYTES
    ) {
      const converted = join(directory, "save-bot.mp4");
      await runProcess(
        binaries.ffmpeg,
        [
          "-y",
          "-i",
          path,
          "-map",
          "0:v:0",
          "-map",
          "0:a:0?",
          "-vf",
          "scale=w='min(720,iw)':h=-2",
          "-c:v",
          "libx264",
          "-preset",
          "fast",
          "-crf",
          "28",
          "-c:a",
          "aac",
          "-b:a",
          "96k",
          "-movflags",
          "+faststart",
          converted,
        ],
        100_000,
      );
      path = converted;
    }

    const finalProbe = await probeVideo(path);
    const finalStat = await stat(path);
    if (
      !path.toLowerCase().endsWith(".mp4") ||
      !isCompatible(finalProbe) ||
      finalStat.size > MAX_WHATSAPP_VIDEO_BYTES
    ) {
      throw new UnsendableVideoError(
        "Video exceeds WhatsApp media constraints",
      );
    }
    return {
      path,
      filename: basename(path),
      mimeType: "video/mp4",
      size: finalStat.size,
      cleanup,
    };
  } catch (error) {
    await cleanup();
    throw error;
  }
}
