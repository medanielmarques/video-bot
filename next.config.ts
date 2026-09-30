import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "@ffmpeg-installer/ffmpeg",
    "@ffprobe-installer/ffprobe",
  ],
  outputFileTracingIncludes: {
    "/api/whatsapp/webhook": [
      "./bin/yt-dlp_linux",
      "./node_modules/@ffmpeg-installer/linux-*/ffmpeg",
      "./node_modules/@ffprobe-installer/linux-*/ffprobe",
    ],
  },
};

export default nextConfig;
