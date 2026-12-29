export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import Order from '@/models/Order';

export async function POST(req) {
  try {
    await dbConnect();
    const { orderNumber, phone } = await req.json();
    const cleanOrder = String(orderNumber || '').trim().toUpperCase();
    const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);

    if (!cleanOrder || cleanPhone.length !== 10) {
      return NextResponse.json(
        { error: 'Please enter both your order number and 10-digit mobile number.' },
        { status: 400 }
      );
    }

    const order = await Order.findOne({ orderNumber: cleanOrder }).lean();
    const orderPhone = String(order?.customer?.phone || '').replace(/\D/g, '').slice(-10);

    if (!order || orderPhone !== cleanPhone) {
      return NextResponse.json(
        { error: 'No matching order found. Please check your order number and mobile number.' },
        { status: 404 }
      );
    }

    // Return only non-sensitive tracking fields
    return NextResponse.json({
      order: {
        _id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        total: order.total,
        subtotal: order.subtotal,
        discount: order.discount,
        shippingFee: order.shippingFee,
        createdAt: order.createdAt,
        courier: {
          partner: order.courier?.partner || '',
          trackingId: order.courier?.trackingId || order.courier?.awbNumber || '',
          shippedAt: order.courier?.shippedAt || null,
        },
        shippingAddress: {
          city: order.shippingAddress?.city || '',
          state: order.shippingAddress?.state || '',
          pincode: order.shippingAddress?.pincode || '',
        },
        items: (order.items || []).map((i) => ({
          name: i.name,
          image: i.image,
          size: i.size,
          qty: i.qty,
          price: i.price,
        })),
      },
    });
  } catch (err) {
    console.error('POST /api/orders/track error:', err);
    return NextResponse.json({ error: 'Could not look up order.' }, { status: 500 });
  }
}
