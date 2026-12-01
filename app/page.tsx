import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { DiscographySection } from '@/components/DiscographySection';
import { TourAndBookingSection } from '@/components/TourAndBookingSection';
import { GallerySection } from '@/components/GallerySection';
import { MerchShopSection } from '@/components/MerchShopSection';
import { FanForumSection } from '@/components/FanForumSection';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { PersistentAudioPlayer } from '@/components/PersistentAudioPlayer';
import { LiveToast } from '@/components/LiveToast';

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
        <FanForumSection />
      </main>
      <Footer />
      <CartDrawer />
      <PersistentAudioPlayer />
      <LiveToast />
    </div>
  );
}
