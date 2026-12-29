import { redirect } from 'next/navigation';

export default async function SearchRedirect({ searchParams }) {
  const sp = await searchParams;
  const q = String(sp?.q || '').trim();
  redirect(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
}
