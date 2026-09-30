import { existsSync } from "node:fs";
import { join } from "node:path";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import ffprobeInstaller from "@ffprobe-installer/ffprobe";

const bundledYtDlp = join(process.cwd(), "bin", "yt-dlp_linux");

export const binaries = {
  ytDlp:
    process.env.YT_DLP_PATH ||
    (existsSync(bundledYtDlp) ? bundledYtDlp : "yt-dlp"),
  ffmpeg: process.env.FFMPEG_PATH || ffmpegInstaller.path,
  ffprobe: process.env.FFPROBE_PATH || ffprobeInstaller.path,
};
