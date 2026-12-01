import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { FirebaseProvider } from '@/components/providers/FirebaseProvider';
import { AudioProvider } from '@/components/providers/AudioProvider';
import { CartProvider } from '@/components/providers/CartProvider';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DJ Eddy Rady — Official Portfolio',
  description:
    'Official music portfolio, Progressive House & Big Room discography, live tour calendar, promoter booking portal, photography gallery, member-only fan forum, and merchandise shop for DJ Eddy Rady.',
  icons: {
    icon: '/assets/aistudio/DJ_Eddy_Rady_Logo-02_b23bee1d.svg',
    shortcut: '/assets/aistudio/DJ_Eddy_Rady_Logo-02_b23bee1d.svg',
    apple: '/assets/aistudio/DJ_Eddy_Rady_Logo-02_b23bee1d.svg',
  },
  openGraph: {
    title: 'DJ Eddy Rady — Official Portfolio',
    description:
      'Official music portfolio, Progressive House & Big Room discography, live tour calendar, promoter booking portal, photography gallery, member-only fan forum, and merchandise shop for DJ Eddy Rady.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DJ Eddy Rady — Official Portfolio',
    description:
      'Official music portfolio, Progressive House & Big Room discography, live tour calendar, promoter booking portal, photography gallery, member-only fan forum, and merchandise shop for DJ Eddy Rady.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} dark`}>
      <body
        suppressHydrationWarning
        className="font-sans bg-[#050505] text-white antialiased selection:bg-white selection:text-[#050505]"
      >
        <ErrorBoundary>
          <FirebaseProvider>
            <AudioProvider>
              <CartProvider>{children}</CartProvider>
            </AudioProvider>
          </FirebaseProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
