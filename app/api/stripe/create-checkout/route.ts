import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import bcrypt from 'bcryptjs';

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

export async function POST(request: NextRequest) {
  try {
    const { plan, email, name, password } = await request.json();

    // Validate input
    if (!plan || !email || !name || !password) {
      return NextResponse.json(
        { error: 'Please fill in all required fields' },
        { status: 400 }
      );
    }

    // Only create checkout for paid plans
    if (plan === 'free') {
      return NextResponse.json(
        { error: 'Free plan registration should be handled differently' },
        { status: 400 }
      );
    }

    // Define plan price IDs
    const planPriceIds: { [key: string]: string } = {
      professional: 'price_1SGcw9LaUPMquNzpVfNzAbLx',
      enterprise: 'price_1SGcxvLaUPMquNzpmcLGl5GK',
    };

    const priceId = planPriceIds[plan];
    if (!priceId) {
      return NextResponse.json(
        { error: 'The selected plan is not available. Please try again.' },
        { status: 400 }
      );
    }

    // Hash password for metadata (we'll create the user after successful payment)
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create Stripe Checkout Session
    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/register/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/register?canceled=true`,
      customer_email: email,
      metadata: {
        plan,
        email,
        name,
        hashedPassword,
      },
    });

    return NextResponse.json({
      sessionId: session.id,
      url: session.url
    });
  } catch (error: any) {
    console.error('Stripe checkout error:', error);

    // User-friendly error messages
    let userMessage = 'Unable to process payment at this time. Please try again later.';

    if (error.type === 'StripeInvalidRequestError') {
      userMessage = 'There was an issue with the payment setup. Please refresh the page and try again.';
    } else if (error.message?.includes('email')) {
      userMessage = 'Please enter a valid email address.';
    } else if (error.message?.includes('price')) {
      userMessage = 'The selected plan is temporarily unavailable. Please try again.';
    }

    return NextResponse.json(
      { error: userMessage },
      { status: 500 }
    );
  }
}
