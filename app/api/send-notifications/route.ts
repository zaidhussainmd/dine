import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { handleNewOrderNotifications } from '@/lib/notifications';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderNumber } = body;

    if (!orderNumber) {
      return NextResponse.json({ error: 'Order number is required' }, { status: 400 });
    }

    const supabase = createServerClient();

    // Fetch the order from database
    const { data: order, error } = await supabase
      .from('orders')
      .select('*')
      .eq('order_number', orderNumber)
      .single();

    if (error || !order) {
      console.error('Failed to retrieve order for notification:', error);
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Trigger WhatsApp & Email notifications using helper
    await handleNewOrderNotifications({
      order_number: order.order_number,
      order_source: order.order_source,
      table_number: order.table_number,
      customer_name: order.customer_name,
      customer_phone: order.customer_phone,
      customer_email: order.customer_email,
      items: order.items,
      total: order.total,
      payment_method: order.payment_method,
      payment_status: order.payment_status,
      order_status: order.order_status,
      delivery_address: order.delivery_address,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('API send-notifications error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
