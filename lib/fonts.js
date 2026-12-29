import { Outfit } from 'next/font/google';

export const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-outfit',
});

// Export aliases so existing imports across the codebase use Outfit everywhere
export const display = outfit;
export const body = outfit;
