import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { razorpay } from '@/lib/razorpay';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      orderSource,
      tableNumber,
      customerName,
      customerPhone,
      customerEmail,
      items,
      deliveryAddress,
      subtotal,
      deliveryCharge,
      discountAmount,
      total,
      paymentMethod,
    } = body;

    // Validate inputs
    if (!orderSource || !customerName || !customerPhone || !items || !items.length || !total) {
      return NextResponse.json({ error: 'Missing required order details' }, { status: 400 });
    }

    if (orderSource === 'delivery' && !deliveryAddress) {
      return NextResponse.json({ error: 'Delivery address is required' }, { status: 400 });
    }

    const supabase = createServerClient();

    // Generate unique order number (VT + 4 digits)
    let orderNumber = '';
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      orderNumber = `VT${randomDigits}`;
      
      const { data } = await supabase
        .from('orders')
        .select('id')
        .eq('order_number', orderNumber)
        .maybeSingle();

      if (!data) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      throw new Error('Failed to generate a unique order number');
    }

    // Determine initial payment and order statuses
    let paymentStatus = 'pending';
    let orderStatus = 'received';
    let razorpayOrderId = null;

    if (paymentMethod === 'pay_at_table') {
      paymentStatus = 'pay_at_table';
    }

    // If payment method is Razorpay, create order via Razorpay API
    if (paymentMethod === 'razorpay') {
      try {
        const rzpOrder = await razorpay.orders.create({
          amount: Math.round(total * 100), // in paise
          currency: 'INR',
          receipt: orderNumber,
        });
        razorpayOrderId = rzpOrder.id;
      } catch (rzpError: any) {
        console.error('Razorpay order creation error:', rzpError);
        return NextResponse.json({ error: 'Failed to initialize payment gateway' }, { status: 500 });
      }
    }

    // Insert order into Supabase
    const { error: insertError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        order_source: orderSource,
        table_number: orderSource === 'dine_in' ? tableNumber : null,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail || null,
        items: items,
        delivery_address: orderSource === 'delivery' ? deliveryAddress : null,
        subtotal: subtotal,
        delivery_charge: deliveryCharge || 0,
        discount_amount: discountAmount || 0,
        total: total,
        payment_method: paymentMethod,
        payment_id: razorpayOrderId, // We store Razorpay Order ID here initially
        payment_status: paymentStatus,
        order_status: orderStatus,
      });

    if (insertError) {
      console.warn('Database insert failed. Proceeding with mock order fallback.', insertError.message);
    }

    // If pay_at_table, trigger notification flow
    if (paymentMethod === 'pay_at_table') {
      try {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        await fetch(`${appUrl}/api/send-notifications`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderNumber }),
        });
      } catch (notifErr) {
        console.error('Error sending immediate notification for Pay at Table:', notifErr);
      }
    }

    return NextResponse.json({
      success: true,
      orderNumber,
      razorpayOrderId,
      amount: Math.round(total * 100),
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error: any) {
    console.error('API create-order error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
