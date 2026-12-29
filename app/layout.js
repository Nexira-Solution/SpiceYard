import './globals.css';
import { Outfit } from 'next/font/google';
import { unstable_cache } from 'next/cache';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from '@/components/CartContext';
import { WishlistProvider } from '@/components/WhishlistContext';
import MotionProvider from '@/components/MotionProvider';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
});

const SITE_NAME = 'Spiceyard';
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://spiceyard.in').replace(/\/+$/, '');
const DEFAULT_TITLE = 'Spiceyard — Spices and Beyond | Pure Indian Spices & Masalas';
const DEFAULT_DESCRIPTION =
  'Handpicked, sun-dried and naturally processed pure Indian spices, whole spices, masala blends, herbs and seasonings from farm to kitchen.';

const getSeoSettings = unstable_cache(
  async () => {
    try {
      await dbConnect();
      const s = await Settings.findOne({ key: 'global' })
        .select('seoTitle seoDescription storeName')
        .lean();
      return s
        ? { seoTitle: s.seoTitle || null, seoDescription: s.seoDescription || null, storeName: s.storeName || null }
        : null;
    } catch {
      return null;
    }
  },
  ['global-seo-settings'],
  { revalidate: 3600, tags: ['settings'] }
);

export async function generateMetadata() {
  const settings = await getSeoSettings();
  const title = settings?.seoTitle || DEFAULT_TITLE;
  const description = settings?.seoDescription || DEFAULT_DESCRIPTION;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | Spiceyard` },
    description,
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: 'food',
    keywords: [
      'Indian spices online',
      'pure turmeric powder',
      'garam masala',
      'whole spices',
      'red chilli powder',
      'coriander powder',
      'SpiceYard',
      'bulk spices India',
    ],
    formatDetection: { email: false, address: false, telephone: false },
    openGraph: {
      title,
      description,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'en_IN',
      url: SITE_URL,
      images: ['/images/banners/hero-spices.jpg'],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/images/banners/hero-spices.jpg'],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    icons: {
      icon: '/logo.png?v=spiceyard',
      shortcut: '/logo.png?v=spiceyard',
      apple: '/logo.png?v=spiceyard',
    },
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#5B3A2D',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Spiceyard',
      description: 'Spices and Beyond — Pure Indian Spices & Masalas',
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png?v=spiceyard`,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Spiceyard',
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/products?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={outfit.variable}>
      <body className={`${outfit.variable} font-body antialiased bg-[#F6EFE6] text-[#2B1B15]`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />

        <MotionProvider>
          <CartProvider>
            <WishlistProvider>
              {children}
            </WishlistProvider>
          </CartProvider>
        </MotionProvider>

        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              fontFamily: 'var(--font-outfit), Outfit, sans-serif',
              background: '#FFFFFF',
              color: '#2B1B15',
              border: '1px solid #E8D8C8',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: '500',
              boxShadow: '0 10px 28px -10px rgba(91,58,45,0.2)',
            },
            success: {
              iconTheme: { primary: '#477A45', secondary: '#FFFFFF' },
            },
            error: {
              iconTheme: { primary: '#B54735', secondary: '#FFFFFF' },
            },
          }}
        />
      </body>
    </html>
  );
}
