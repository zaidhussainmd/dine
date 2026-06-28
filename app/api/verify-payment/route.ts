import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createServerClient } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      orderNumber,
    } = body;

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature || !orderNumber) {
      return NextResponse.json({ error: 'Missing verification details' }, { status: 400 });
    }

    // Verify signature
    const secret = process.env.RAZORPAY_KEY_SECRET!;
    const shasum = crypto.createHmac('sha256', secret);
    shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const digest = shasum.digest('hex');

    const supabase = createServerClient();

    if (digest !== razorpay_signature) {
      // Payment signature verification failed
      console.warn('Payment signature verification failed for order:', orderNumber);
      
      // Update payment status to failed in database
      await supabase
        .from('orders')
        .update({ payment_status: 'failed' })
        .eq('order_number', orderNumber);

      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
    }

    // Payment signature is valid, update order in Supabase
    const { data: updatedOrder, error: updateError } = await supabase
      .from('orders')
      .update({
        payment_status: 'paid',
        payment_id: razorpay_payment_id, // Store actual transaction ID
        order_status: 'received',
      })
      .eq('order_number', orderNumber)
      .select()
      .single();

    if (updateError) {
      console.error('Failed to update order status to paid:', updateError);
      return NextResponse.json({ error: 'Failed to update order status' }, { status: 500 });
    }

    // Trigger WhatsApp & Email notifications
    try {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      // Call send-notifications API asynchronously
      fetch(`${appUrl}/api/send-notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber }),
      }).catch((e) => console.error('Background fetch notification error:', e));
    } catch (notifErr) {
      console.error('Error triggering notifications:', notifErr);
    }

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error: any) {
    console.error('API verify-payment error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
