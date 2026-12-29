export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import Enquiry from '@/models/Enquiry';
import { requireAdmin } from '@/lib/apiAuth';

export const PUT = requireAdmin(async (req, { params }) => {
  const { id } = await params;
  await dbConnect();
  const body = await req.json();
  const allowed = {};
  if (['new', 'contacted', 'quoted', 'closed'].includes(body.status)) allowed.status = body.status;
  if (typeof body.notes === 'string') allowed.notes = body.notes.slice(0, 1000);

  const enquiry = await Enquiry.findByIdAndUpdate(id, allowed, { new: true });
  if (!enquiry) return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
  return NextResponse.json({ enquiry });
});

export const DELETE = requireAdmin(async (req, { params }) => {
  const { id } = await params;
  await dbConnect();
  await Enquiry.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
});
