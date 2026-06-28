import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { handleStatusUpdateNotification } from '@/lib/notifications';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderId, orderNumber, status } = body;

    if ((!orderId && !orderNumber) || !status) {
      return NextResponse.json({ error: 'Order reference and status are required' }, { status: 400 });
    }

    const supabase = createServerClient();

    let query = supabase.from('orders').update({
      order_status: status,
      updated_at: new Date().toISOString(),
    });

    if (orderId) {
      query = query.eq('id', orderId);
    } else {
      query = query.eq('order_number', orderNumber);
    }

    const { data: updatedData, error } = await query.select().single();

    if (error || !updatedData) {
      console.error('Failed to update order status:', error);
      return NextResponse.json({ error: 'Order not found or update failed' }, { status: 404 });
    }

    // Trigger WhatsApp notification for takeaway/delivery status updates
    try {
      await handleStatusUpdateNotification({
        order_number: updatedData.order_number,
        order_source: updatedData.order_source,
        customer_name: updatedData.customer_name,
        customer_phone: updatedData.customer_phone,
        items: updatedData.items,
        total: updatedData.total,
        payment_method: updatedData.payment_method,
        payment_status: updatedData.payment_status,
        order_status: updatedData.order_status,
      });
    } catch (notifErr) {
      console.error('Error sending order status WhatsApp notification:', notifErr);
    }

    return NextResponse.json({ success: true, order: updatedData });
  } catch (error: any) {
    console.error('API update-order-status error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
