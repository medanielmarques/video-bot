import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Save Bot — Send the link. Get the video.",
  description:
    "Send a video link to Save Bot on WhatsApp and get the file back in the same chat.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
