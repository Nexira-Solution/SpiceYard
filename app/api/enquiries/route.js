export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import Enquiry from '@/models/Enquiry';
import { requireAdmin } from '@/lib/apiAuth';

export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();

    const type = body.type === 'contact' ? 'contact' : 'bulk';
    const contactPerson = String(body.contactPerson || body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').replace(/\D/g, '').slice(-10);

    if (!contactPerson) {
      return NextResponse.json({ error: 'Contact name is required' }, { status: 400 });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
    }
    if (phone.length !== 10) {
      return NextResponse.json({ error: 'Please enter a valid 10-digit phone number' }, { status: 400 });
    }

    const enquiry = await Enquiry.create({
      type,
      businessName: String(body.businessName || '').trim().slice(0, 150),
      contactPerson: contactPerson.slice(0, 120),
      phone,
      email: email.slice(0, 150),
      businessType: String(body.businessType || '').trim().slice(0, 100),
      productRequirements: String(body.productRequirements || body.product || '').trim().slice(0, 500),
      estimatedQuantity: String(body.estimatedQuantity || body.quantity || '').trim().slice(0, 100),
      message: String(body.message || '').trim().slice(0, 2000),
      status: 'new',
    });

    return NextResponse.json({ enquiry: { _id: enquiry._id, status: enquiry.status }, message: 'Enquiry submitted successfully.' }, { status: 201 });
  } catch (err) {
    console.error('POST /api/enquiries error:', err);
    return NextResponse.json({ error: 'Could not submit enquiry. Please try again.' }, { status: 500 });
  }
}

export const GET = requireAdmin(async (req) => {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const type = searchParams.get('type');
  const query = {};
  if (status) query.status = status;
  if (type) query.type = type;

  const enquiries = await Enquiry.find(query).sort({ createdAt: -1 }).limit(200).lean();
  return NextResponse.json({ enquiries });
});
