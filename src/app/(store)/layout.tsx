import { AnnouncementBar } from "@/components/announcement-bar";
import { ChatWidget } from "@/components/chat/chat-widget";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/navbar";

/** The storefront's frame: announcement bar, navbar, footer and the scent assistant. */
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AnnouncementBar />
      <SiteHeader />
      <div className="flex flex-1 flex-col">{children}</div>
      <Footer />
      <ChatWidget />
    </>
  );
}
