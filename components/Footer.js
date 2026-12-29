import Link from 'next/link';
import Image from 'next/image';
import { Phone, Mail, MapPin, MessageCircle, Instagram } from 'lucide-react';
import { dbConnect } from '@/lib/mongodb';
import Category from '@/models/Category';
import Settings from '@/models/Settings';

async function getFooterData() {
  try {
    await dbConnect();
    const [categories, settings] = await Promise.all([
      Category.find({ isActive: true, parent: null }).sort({ sortOrder: 1 }).select('name slug').limit(6).lean(),
      Settings.findOne({ key: 'global' }).lean(),
    ]);
    return {
      categories: JSON.parse(JSON.stringify(categories)),
      settings: settings ? JSON.parse(JSON.stringify(settings)) : null,
    };
  } catch {
    return { categories: [], settings: null };
  }
}

function FooterLink({ href, children, className }) {
  const isExternal = /^https?:\/\//i.test(href);
  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export default async function Footer() {
  const { categories, settings } = await getFooterData();
  if (!settings) return null;

  const storeName = settings.storeName || '';
  const tagline = settings.tagline || '';
  const rawLogo = settings.logo || '/logo.png?v=spiceyard';
  const logoSrc = rawLogo === '/logo.png' ? '/logo.png?v=spiceyard' : rawLogo;
  const phone = settings.phone || '';
  const phone2 = settings.phone2 || '';
  const email = settings.email || '';
  const whatsapp = String(settings.whatsapp || '').replace(/\D/g, '');
  const instagram = settings.instagram || '';
  const address = settings.address || '';

  const footer = settings.footer || {};
  const description = footer.description || '';
  const aboutTitle = footer.aboutTitle || '';
  const aboutLinks = Array.isArray(footer.aboutLinks) ? footer.aboutLinks.filter((l) => l?.label && l?.href) : [];
  const shopTitle = footer.shopTitle || '';
  const supportTitle = footer.supportTitle || '';
  const supportLinks = Array.isArray(footer.supportLinks) ? footer.supportLinks.filter((l) => l?.label && l?.href) : [];
  const contactTitle = footer.contactTitle || '';

  return (
    <footer className="bg-[#452A20] text-[#F6EFE6]">
      <div className="sy-container py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-6">
          {/* Brand */}
          <div className="lg:col-span-3 space-y-4">
            <Link href="/" className="inline-flex items-center bg-[#F6EFE6] rounded-[12px] px-3 py-2">
              <div className="relative h-12 w-32">
                <Image
                  src={logoSrc}
                  alt={storeName || 'Logo'}
                  fill
                  sizes="128px"
                  className="object-contain"
                />
              </div>
            </Link>

            {tagline && (
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D8B28C]">
                {tagline}
              </p>
            )}

            {description && (
              <p className="text-sm text-[#F6EFE6]/75 leading-relaxed max-w-xs">
                {description}
              </p>
            )}
          </div>

          {/* About Links */}
          {(aboutTitle || aboutLinks.length > 0) && (
            <div className="lg:col-span-2">
              {aboutTitle && (
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#D8B28C] mb-4">
                  {aboutTitle}
                </h3>
              )}
              {aboutLinks.length > 0 && (
                <ul className="space-y-2.5 text-sm text-[#F6EFE6]/80">
                  {aboutLinks.map((link, idx) => (
                    <li key={`${link.href}-${idx}`}>
                      <FooterLink href={link.href} className="hover:text-white transition-colors">
                        {link.label}
                      </FooterLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Shop Categories */}
          <div className="lg:col-span-2">
            {shopTitle && (
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#D8B28C] mb-4">
                {shopTitle}
              </h3>
            )}
            <ul className="space-y-2.5 text-sm text-[#F6EFE6]/80">
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c._id}>
                  <Link href={`/category/${c.slug}`} className="hover:text-white transition-colors">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Support Links */}
          {(supportTitle || supportLinks.length > 0) && (
            <div className="lg:col-span-2">
              {supportTitle && (
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#D8B28C] mb-4">
                  {supportTitle}
                </h3>
              )}
              {supportLinks.length > 0 && (
                <ul className="space-y-2.5 text-sm text-[#F6EFE6]/80">
                  {supportLinks.map((link, idx) => (
                    <li key={`${link.href}-${idx}`}>
                      <FooterLink href={link.href} className="hover:text-white transition-colors">
                        {link.label}
                      </FooterLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Get In Touch */}
          <div className="lg:col-span-3 min-w-0">
            {contactTitle && (
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#D8B28C] mb-4">
                {contactTitle}
              </h3>
            )}
            <ul className="space-y-3 text-sm text-[#F6EFE6]/80">
              {phone && (
                <li>
                  <a href={`tel:${phone}`} className="flex items-start gap-2 hover:text-white transition-colors">
                    <Phone size={15} className="text-[#D8B28C] shrink-0 mt-0.5" />
                    <span>{phone}</span>
                  </a>
                </li>
              )}
              {phone2 && (
                <li>
                  <a href={`tel:${phone2}`} className="flex items-start gap-2 hover:text-white transition-colors">
                    <Phone size={15} className="text-[#D8B28C] shrink-0 mt-0.5" />
                    <span>{phone2}</span>
                  </a>
                </li>
              )}
              {email && (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="flex items-start gap-2 hover:text-white transition-colors min-w-0"
                  >
                    <Mail size={15} className="text-[#D8B28C] shrink-0 mt-0.5" />
                    <span className="lg:whitespace-nowrap break-words min-w-0">{email}</span>
                  </a>
                </li>
              )}
              {whatsapp && (
                <li>
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 hover:text-white transition-colors"
                  >
                    <MessageCircle size={15} className="text-[#D8B28C] shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                </li>
              )}
              {instagram && (
                <li>
                  <a
                    href={instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace('@', '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 hover:text-white transition-colors"
                  >
                    <Instagram size={15} className="text-[#D8B28C] shrink-0" />
                    <span>Instagram</span>
                  </a>
                </li>
              )}
              {address && (
                <li className="flex items-start gap-2 text-xs text-[#F6EFE6]/70 pt-1">
                  <MapPin size={14} className="text-[#D8B28C] shrink-0 mt-0.5" />
                  <span>{address}</span>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-[#D8B28C]/20">
        <div className="sy-container py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#F6EFE6]/70">
          <p>© {new Date().getFullYear()} {storeName}. All rights reserved.</p>
          <p>
            Crafted &amp; Designed by{' '}
            <a
              href="https://www.nexirasolution.in"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#D8B28C] hover:text-white underline-offset-4 hover:underline transition-colors"
            >
              Nexira Solution
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
