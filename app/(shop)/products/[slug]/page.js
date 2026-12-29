import { cache } from 'react';
import { notFound } from 'next/navigation';
import { getProductPageData } from '@/lib/products';
import { toCardProduct } from '@/lib/cardProduct';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';
import SpiceProductDetail from '@/components/SpiceProductDetail';

export const dynamic = 'force-dynamic';
const getData = cache(getProductPageData);

async function getTrustFeatures() {
  try {
    await dbConnect();
    const s = await Settings.findOne({ key: 'global' }).select('trustFeatures').lean();
    return Array.isArray(s?.trustFeatures) ? s.trustFeatures.filter(Boolean) : [];
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getData(slug);
  if (!data?.product) return {};
  const p = data.product;
  const firstImage = p.variants?.[0]?.images?.[0];
  return {
    title: p.seoTitle || p.name,
    description: p.seoDescription || p.shortDescription || p.description?.slice(0, 160),
    alternates: { canonical: `/products/${slug}` },
    openGraph: { images: firstImage ? [firstImage] : [] },
  };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const [data, trustFeatures] = await Promise.all([getData(slug), getTrustFeatures()]);
  if (!data?.product) notFound();

  const related = (data.related || []).map((p) => toCardProduct(p));
  const p = data.product;
  const firstImg = p.variants?.[0]?.images?.[0] || '';

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.shortDescription || p.description,
    image: firstImg ? [firstImg] : undefined,
    sku: p.sku,
    brand: { '@type': 'Brand', name: 'Spiceyard' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: p.basePrice,
      availability: 'https://schema.org/InStock',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }}
      />
      <SpiceProductDetail data={{ ...data, related }} trustFeatures={trustFeatures} />
    </>
  );
}
