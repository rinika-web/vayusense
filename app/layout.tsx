import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "VayuSense — Your Personal Clean Air Intelligence Assistant",
    template: "%s | VayuSense",
  },
  description:
    "Understand your air, protect your family, and build cleaner communities with real-time air quality intelligence and personalised guidance.",
  applicationName: "VayuSense",
  keywords: [
    "VayuSense",
    "air quality",
    "AQI",
    "air pollution",
    "family air care",
    "clean air",
    "pollution awareness",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}