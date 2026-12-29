import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { getNavCategories } from '@/lib/navCategories';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';

async function getLayoutSettings() {
  try {
    await dbConnect();
    const s = await Settings.findOne({ key: 'global' })
      .select('storeName tagline logo phone email whatsapp instagram address marquee codEnabled freeShippingAbove')
      .lean();
    return s ? JSON.parse(JSON.stringify(s)) : null;
  } catch {
    return null;
  }
}

export default async function ShopLayout({ children }) {
  const [categories, settings] = await Promise.all([
    getNavCategories(),
    getLayoutSettings(),
  ]);
  const whatsapp = (settings?.whatsapp || '919941984000').replace(/\D/g, '');

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EFE6] text-[#2B1B15]">
      <Navbar categories={categories} settings={settings} />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      {whatsapp && <WhatsAppButton phone={whatsapp} />}
    </div>
  );
}
