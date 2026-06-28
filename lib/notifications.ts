import twilio from 'twilio';
import { Resend } from 'resend';

// Initialize Twilio
const twilioSid = process.env.TWILIO_ACCOUNT_SID;
const twilioToken = process.env.TWILIO_AUTH_TOKEN;
const twilioFrom = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';
const restaurantPhone = process.env.RESTAURANT_WHATSAPP_NUMBER;

let twilioClient: any = null;
if (twilioSid && twilioToken) {
  twilioClient = twilio(twilioSid, twilioToken);
} else {
  console.warn('Twilio credentials missing. WhatsApp notifications will be logged to console.');
}

// Initialize Resend
const resendApiKey = process.env.RESEND_API_KEY;
const restaurantEmail = process.env.RESTAURANT_EMAIL || 'restaurant@verdanttable.com';

let resendClient: Resend | null = null;
if (resendApiKey) {
  resendClient = new Resend(resendApiKey);
} else {
  console.warn('Resend API key missing. Email notifications will be logged to console.');
}

interface OrderItem {
  name: string;
  quantity: number;
  selectedAddOns?: string[];
  price: number;
}

interface OrderNotificationData {
  order_number: string;
  order_source: 'dine_in' | 'takeaway' | 'delivery';
  table_number?: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  items: OrderItem[];
  total: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  delivery_address?: any;
}

export async function sendWhatsAppNotification(to: string, message: string) {
  const formattedTo = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
  
  if (twilioClient) {
    try {
      await twilioClient.messages.create({
        body: message,
        from: twilioFrom,
        to: formattedTo,
      });
      console.log(`WhatsApp sent to ${formattedTo}`);
      return true;
    } catch (error) {
      console.error(`Failed to send WhatsApp to ${formattedTo}:`, error);
      return false;
    }
  } else {
    console.log('--- MOCK WHATSAPP NOTIFICATION ---');
    console.log(`To: ${formattedTo}`);
    console.log(`From: ${twilioFrom}`);
    console.log(`Message:\n${message}`);
    console.log('----------------------------------');
    return true;
  }
}

export async function sendEmailNotification(to: string, subject: string, html: string) {
  if (resendClient) {
    try {
      await resendClient.emails.send({
        from: 'Verdant Table <onboarding@resend.dev>',
        to: [to],
        subject: subject,
        html: html,
      });
      console.log(`Email sent to ${to}`);
      return true;
    } catch (error) {
      console.error(`Failed to send Email to ${to}:`, error);
      return false;
    }
  } else {
    console.log('--- MOCK EMAIL NOTIFICATION ---');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`HTML Content:\n${html}`);
    console.log('--------------------------------');
    return true;
  }
}

// Generate templates and send notifications for a new order
export async function handleNewOrderNotifications(order: OrderNotificationData) {
  const itemsList = order.items
    .map(i => {
      const addons = i.selectedAddOns && i.selectedAddOns.length > 0 ? ` (+${i.selectedAddOns.join(', ')})` : '';
      return `- ${i.name} x${i.quantity}${addons}`;
    })
    .join('\n');

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  // 1. WhatsApp to Restaurant
  let restaurantMsg = '';
  if (order.order_source === 'dine_in') {
    const payLabel = order.payment_method === 'pay_at_table' ? 'Pay at Table' : 'Paid Online';
    restaurantMsg = `🌿 New Dine-In Order — ${order.order_number}\nTable: ${order.table_number}\nItems:\n${itemsList}\nTotal: ₹${order.total}\nPayment: ${payLabel}`;
  } else {
    const typeLabel = order.order_source === 'takeaway' ? 'Takeaway' : 'Delivery';
    let deliveryInfo = '';
    if (order.order_source === 'delivery' && order.delivery_address) {
      const addr = order.delivery_address;
      deliveryInfo = `\nAddress: ${addr.address}, ${addr.city}, ${addr.state} - ${addr.pinCode}`;
    }
    restaurantMsg = `🌿 New ${typeLabel} Order — ${order.order_number}\nCustomer: ${order.customer_name} | ${order.customer_phone}\nItems:\n${itemsList}\nTotal: ₹${order.total}${deliveryInfo}`;
  }

  if (restaurantPhone) {
    await sendWhatsAppNotification(restaurantPhone, restaurantMsg);
  } else {
    console.log('Restaurant WhatsApp number missing, logging notification:');
    await sendWhatsAppNotification('whatsapp:+restaurant', restaurantMsg);
  }

  // 2. WhatsApp to Customer (takeaway/delivery only)
  if (order.order_source !== 'dine_in') {
    const customerMsg = `Hi ${order.customer_name}! Your Verdant Table order ${order.order_number} is confirmed. Track status here: ${appUrl}/track-order?number=${order.order_number}`;
    await sendWhatsAppNotification(order.customer_phone, customerMsg);
  }

  // 3. Email notifications
  const emailSubject = `🌿 Order Confirmed — ${order.order_number}`;
  const emailHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #dcfce7; border-radius: 12px;">
      <h2 style="color: #2d8659; font-family: 'Poppins', sans-serif;">Verdant Table</h2>
      <p style="font-size: 16px; color: #1c2a1f;">Hi <strong>${order.customer_name}</strong>,</p>
      <p style="font-size: 14px; color: #6b7d6e;">Your order has been received and is being prepared in our organic kitchen.</p>
      
      <div style="background-color: #f4f9f4; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #1c2a1f; font-size: 14px;">Order Summary (${order.order_number})</h3>
        <p style="font-size: 12px; color: #1c2a1f; margin: 5px 0;"><strong>Source:</strong> ${order.order_source.toUpperCase()}</p>
        ${order.table_number ? `<p style="font-size: 12px; color: #1c2a1f; margin: 5px 0;"><strong>Table:</strong> ${order.table_number}</p>` : ''}
        <pre style="font-family: inherit; font-size: 13px; color: #1c2a1f; margin: 10px 0;">${itemsList}</pre>
        <p style="font-size: 14px; color: #2d8659; font-weight: bold; margin: 10px 0 0 0;">Total Paid: ₹${order.total}</p>
      </div>

      <p style="font-size: 14px; color: #1c2a1f;">Track status: <a href="${appUrl}/track-order?number=${order.order_number}" style="color: #2d8659; font-weight: bold; text-decoration: none;">Live Tracker</a></p>
    </div>
  `;

  // Send email to customer (if email provided)
  if (order.customer_email) {
    await sendEmailNotification(order.customer_email, emailSubject, emailHtml);
  }

  // Send email alert to restaurant
  const restaurantEmailHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #dcfce7; border-radius: 12px;">
      <h2 style="color: #2d8659;">New Order Alert — ${order.order_number}</h2>
      <p>A new order has been placed. Please review the details below:</p>
      <div style="background-color: #f4f9f4; padding: 15px; border-radius: 8px;">
        <p><strong>Source:</strong> ${order.order_source.toUpperCase()}</p>
        ${order.table_number ? `<p><strong>Table:</strong> ${order.table_number}</p>` : ''}
        <p><strong>Customer:</strong> ${order.customer_name} (${order.customer_phone})</p>
        <p><strong>Items:</strong></p>
        <pre>${itemsList}</pre>
        <p><strong>Total:</strong> ₹${order.total}</p>
        <p><strong>Payment:</strong> ${order.payment_method.toUpperCase()} (${order.payment_status.toUpperCase()})</p>
      </div>
      <p><a href="${appUrl}/admin/orders" style="color: #2d8659; font-weight: bold; text-decoration: none;">Go to Admin Panel</a></p>
    </div>
  `;
  await sendEmailNotification(restaurantEmail, `New Order Alert — ${order.order_number}`, restaurantEmailHtml);
}

// Send status update notification to customer
export async function handleStatusUpdateNotification(order: OrderNotificationData) {
  // Dine-in orders don't need status update notifications
  if (order.order_source === 'dine_in') return;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  
  // Format readable status text
  let statusText = order.order_status;
  if (order.order_status === 'ready_for_pickup') statusText = 'ready for pickup 🛍️';
  if (order.order_status === 'out_for_delivery') statusText = 'out for delivery 🚚';
  if (order.order_status === 'delivered') statusText = 'delivered 🎉';
  if (order.order_status === 'preparing') statusText = 'being prepared in the kitchen 🍳';

  const customerMsg = `Hi ${order.customer_name}! Your Verdant Table order ${order.order_number} is now ${statusText}. Track status here: ${appUrl}/track-order?number=${order.order_number}`;
  await sendWhatsAppNotification(order.customer_phone, customerMsg);
}
