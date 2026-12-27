import { FaqSection } from "@/components/faq/faq-section";
import { Hero } from "@/components/home/hero/hero";
import { Journal } from "@/components/home/journal/journal";
import { Newsletter } from "@/components/home/newsletter/newsletter";
import { Popular } from "@/components/home/popular/popular";
import { Reviews } from "@/components/home/reviews/reviews";
import { HowItWorks } from "@/components/home/ritual/how-it-works";
import { ShopBySpace } from "@/components/home/spaces/shop-by-space";
import { NewArrivals } from "@/components/home/stories/new-arrivals";
import { NewsletterModal } from "@/components/newsletter/newsletter-modal";

/** Homepage. Each section is its own component under src/components/home/. */
export default function Home() {
  return (
    <main>
      <Hero />
      <Popular />
      <ShopBySpace />
      <HowItWorks />
      <NewArrivals />
      <Newsletter />
      <Journal />
      <NewsletterModal />
      <Reviews />
      <FaqSection place="home" />
    </main>
  );
}
