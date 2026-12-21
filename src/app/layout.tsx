import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { AnnouncementBar } from "@/components/announcement-bar";
import { ChatWidget } from "@/components/chat/chat-widget";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/navbar";

import "./globals.css";

// Inter is the only typeface. Italic is loaded for accent words.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: { default: "FURSD", template: "%s | FURSD" },
  description:
    "FURSD luxury home fragrance: naturally scented fragrance bags for closets, drawers, dressers, cars and every corner of your home.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <AnnouncementBar />
        <SiteHeader />
        <div className="flex flex-1 flex-col">{children}</div>
        <Footer />
        <ChatWidget />
      </body>
    </html>
  );
}
