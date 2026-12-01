import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { DiscographySection } from '@/components/DiscographySection';
import { TourAndBookingSection } from '@/components/TourAndBookingSection';
import { GallerySection } from '@/components/GallerySection';
import { MerchShopSection } from '@/components/MerchShopSection';
import { Footer } from '@/components/Footer';
import { LiveToast } from '@/components/LiveToast';
import { FloatingMonogramBadge } from '@/components/FloatingMonogramBadge';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar />
      <main>
        <HeroSection />
        <DiscographySection />
        <TourAndBookingSection />
        <GallerySection />
        <MerchShopSection />
      </main>
      <Footer />
      <FloatingMonogramBadge />
      <LiveToast />
    </div>
  );
}
