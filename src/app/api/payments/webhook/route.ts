import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabaseAdmin } from '@/lib/supabase';

const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY!;

// Verify Cashfree webhook signature
function verifySignature(payload: string, signature: string): boolean {
  const computedSignature = crypto
    .createHmac('sha256', CASHFREE_SECRET_KEY)
    .update(payload)
    .digest('base64');
  
  return computedSignature === signature;
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-webhook-signature');
    const timestamp = request.headers.get('x-webhook-timestamp');

    // Verify webhook signature in production
    if (process.env.NODE_ENV === 'production' && signature) {
      const payload = timestamp + rawBody;
      if (!verifySignature(payload, signature)) {
        console.error('Invalid webhook signature');
        return NextResponse.json(
          { error: 'Invalid signature' },
          { status: 401 }
        );
      }
    }

    const data = JSON.parse(rawBody);
    const { type, data: webhookData } = data;

    console.log('Received Cashfree webhook:', type, webhookData);

    switch (type) {
      case 'PAYMENT_SUCCESS':
        await handlePaymentSuccess(webhookData);
        break;
      case 'PAYMENT_FAILED':
        await handlePaymentFailed(webhookData);
        break;
      case 'PAYMENT_USER_DROPPED':
        await handlePaymentDropped(webhookData);
        break;
      default:
        console.log('Unhandled webhook type:', type);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { error: error.message || 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

async function handlePaymentSuccess(data: any) {
  const { order, payment } = data;
  const orderId = order.order_id;
  
  // Extract original order ID from Cashfree order ID (RELYO_originalId_timestamp)
  const originalOrderId = orderId.split('_')[1];

  try {
    // Get the order from database
    const { data: orderData, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('id', originalOrderId)
      .single();

    if (orderError || !orderData) {
      console.error('Order not found:', originalOrderId);
      return;
    }

    // Update order status
    await supabaseAdmin
      .from('orders')
      .update({
        status: 'completed',
        payment_id: payment.cf_payment_id,
        payment_method: payment.payment_method,
        updated_at: new Date().toISOString(),
      })
      .eq('id', originalOrderId);

    // Create or update subscription
    const { data: existingSub } = await supabaseAdmin
      .from('subscriptions')
      .select('*')
      .eq('user_id', orderData.user_id)
      .eq('status', 'active')
      .single();

    const subscriptionData = {
      user_id: orderData.user_id,
      plan_id: orderData.plan_id,
      mailbox_count: orderData.mailbox_count,
      amount: orderData.amount,
      status: 'active',
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    };

    let subscription;
    if (existingSub) {
      const { data } = await supabaseAdmin
        .from('subscriptions')
        .update(subscriptionData)
        .eq('id', existingSub.id)
        .select()
        .single();
      subscription = data;
    } else {
      const { data } = await supabaseAdmin
        .from('subscriptions')
        .insert(subscriptionData)
        .select()
        .single();
      subscription = data;
    }

    // Create domain if not exists
    if (orderData.domain && subscription) {
      const { data: existingDomain } = await supabaseAdmin
        .from('domains')
        .select('*')
        .eq('user_id', orderData.user_id)
        .eq('domain', orderData.domain)
        .single();

      if (!existingDomain) {
        await supabaseAdmin
          .from('domains')
          .insert({
            user_id: orderData.user_id,
            subscription_id: subscription.id,
            domain: orderData.domain,
            mailbox_limit: orderData.mailbox_count,
            status: 'pending_verification',
          });
      }
    }

    // Log activity
    await supabaseAdmin.from('activity_log').insert({
      user_id: orderData.user_id,
      type: 'success',
      message: `Payment successful for ${orderData.domain}`,
    });

    console.log('Payment processed successfully for order:', originalOrderId);
  } catch (error) {
    console.error('Error processing payment success:', error);
  }
}

async function handlePaymentFailed(data: any) {
  const { order, payment } = data;
  const orderId = order.order_id;
  const originalOrderId = orderId.split('_')[1];

  try {
    await supabaseAdmin
      .from('orders')
      .update({
        status: 'failed',
        payment_id: payment?.cf_payment_id,
        error_message: payment?.payment_message || 'Payment failed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', originalOrderId);

    console.log('Payment failure recorded for order:', originalOrderId);
  } catch (error) {
    console.error('Error processing payment failure:', error);
  }
}

async function handlePaymentDropped(data: any) {
  const { order } = data;
  const orderId = order.order_id;
  const originalOrderId = orderId.split('_')[1];

  try {
    await supabaseAdmin
      .from('orders')
      .update({
        status: 'cancelled',
        updated_at: new Date().toISOString(),
      })
      .eq('id', originalOrderId);

    console.log('Payment dropped recorded for order:', originalOrderId);
  } catch (error) {
    console.error('Error processing payment dropped:', error);
  }
}
