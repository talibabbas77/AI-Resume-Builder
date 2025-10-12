import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { headers } from 'next/headers';
import connectDB from '../../../../lib/mongodb';
import User from '../../../../models/User';
import jwt from 'jsonwebtoken';

let stripeClient: Stripe | null = null;

function getStripeClient() {
  if (!stripeClient) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('STRIPE_SECRET_KEY is not defined in environment variables');
    }
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-09-30.clover',
    });
  }
  return stripeClient;
}

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function POST(request: NextRequest) {
  console.log('🔔 Webhook received!');

  try {
    const body = await request.text();
    const headersList = await headers();
    const signature = headersList.get('stripe-signature') || '';

    console.log('📝 Webhook body length:', body.length);
    console.log('🔐 Signature present:', !!signature);

    let event: Stripe.Event;

    try {
      const stripe = getStripeClient();
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
      console.log('✅ Webhook signature verified');
      console.log('📋 Event type:', event.type);
    } catch (err: any) {
      console.error('❌ Webhook signature verification failed:', err.message);
      console.error('🔐 Webhook secret configured:', !!webhookSecret);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed':
        console.log('💳 Processing checkout.session.completed event');
        const session = event.data.object as Stripe.Checkout.Session;

        console.log('📋 Session ID:', session.id);
        console.log('💰 Payment status:', session.payment_status);
        console.log('📧 Customer email:', session.customer_email);
        console.log('🏷️ Session metadata:', session.metadata);

        // Get metadata from session
        const { plan, email, name, hashedPassword } = session.metadata || {};

        console.log('🔍 Extracted metadata:', {
          plan: !!plan,
          email: !!email,
          name: !!name,
          hashedPassword: !!hashedPassword,
          planValue: plan,
          emailValue: email
        });

        if (!plan || !email || !name || !hashedPassword) {
          console.error('❌ Missing metadata in session:', {
            plan: !!plan,
            email: !!email,
            name: !!name,
            hashedPassword: !!hashedPassword,
            sessionId: session.id
          });
          return NextResponse.json(
            { error: 'Missing metadata' },
            { status: 400 }
          );
        }

        console.log('🔌 Connecting to database...');
        await connectDB();
        console.log('✅ Database connected');

        // Check if user already exists
        console.log('🔍 Checking if user exists:', email.toLowerCase());
        const existingUser = await User.findOne({ email: email.toLowerCase() });

        if (existingUser) {
          console.log('👤 User exists, updating plan...');
          // Update existing user's plan
          existingUser.plan = plan;
          existingUser.stripeCustomerId = session.customer as string;
          existingUser.stripeSessionId = session.id;
          existingUser.stripePaymentIntentId = session.payment_intent as string;
          existingUser.paymentDate = new Date();
          existingUser.isActive = true;
          await existingUser.save();
          console.log('✅ Existing user updated successfully');
        } else {
          console.log('👤 User does not exist, creating new user...');
          // Create new user
          const newUser = new User({
            name: name.trim(),
            email: email.toLowerCase(),
            password: hashedPassword,
            plan,
            stripeCustomerId: session.customer as string,
            stripeSessionId: session.id,
            stripePaymentIntentId: session.payment_intent as string,
            paymentDate: new Date(),
            isActive: true,
          });

          console.log('💾 Saving new user to database...');
          await newUser.save();
          console.log('✅ New user created successfully');
        }

        console.log('✅ User created/updated successfully after payment:', {
          email: email,
          plan: plan,
          customerId: session.customer,
          sessionId: session.id
        });
        break;

      case 'payment_intent.succeeded':
        console.log('Payment succeeded');
        break;

      case 'payment_intent.payment_failed':
        console.log('Payment failed');
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    console.log('✅ Webhook processed successfully');
    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('❌ Webhook error:', error);
    console.error('❌ Error stack:', error.stack);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}
