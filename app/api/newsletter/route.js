export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import Newsletter from '@/models/Newsletter';
import { requireAdmin } from '@/lib/apiAuth';

export async function POST(req) {
  try {
    await dbConnect();
    const { email, source } = await req.json();
    const clean = String(email || '').trim().toLowerCase();

    if (!/^\S+@\S+\.\S+$/.test(clean)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const existing = await Newsletter.findOne({ email: clean }).lean();
    if (existing) {
      return NextResponse.json({ error: 'This email is already subscribed to SpiceYard updates.' }, { status: 409 });
    }

    await Newsletter.create({ email: clean, source: String(source || 'homepage').slice(0, 50) });
    return NextResponse.json({ message: 'Welcome to SpiceYard! You are subscribed.' }, { status: 201 });
  } catch (err) {
    if (err.code === 11000) {
      return NextResponse.json({ error: 'This email is already subscribed to SpiceYard updates.' }, { status: 409 });
    }
    console.error('POST /api/newsletter error:', err);
    return NextResponse.json({ error: 'Could not subscribe right now.' }, { status: 500 });
  }
}

export const GET = requireAdmin(async () => {
  await dbConnect();
  const subscribers = await Newsletter.find({}).sort({ createdAt: -1 }).limit(500).lean();
  return NextResponse.json({ subscribers });
});
