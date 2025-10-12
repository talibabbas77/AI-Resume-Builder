import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import jwt from 'jsonwebtoken';
import connectDB from '../../../../lib/mongodb';
import User from '../../../../models/User';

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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    // Retrieve the session from Stripe
    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    // Check if payment was completed
    if (session.payment_status !== 'paid') {
      return NextResponse.json(
        { error: 'Payment not completed' },
        { status: 400 }
      );
    }

    // Get metadata from session
    const { email, plan } = session.metadata || {};

    if (!email || !plan) {
      return NextResponse.json(
        { error: 'Invalid session metadata' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Check if user was created (or create if not exists)
    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // User doesn't exist - create it now (webhook might not have fired in dev)
      const { name, hashedPassword } = session.metadata || {};

      if (!name || !hashedPassword) {
        return NextResponse.json(
          { error: 'User data not found in session. Please try registering again.' },
          { status: 400 }
        );
      }

      user = new User({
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

      await user.save();
      console.log('✅ User created in verify-session endpoint');
    } else if (user.plan !== plan || !user.isActive) {
      // Update existing user if plan doesn't match
      user.plan = plan;
      user.isActive = true;
      user.stripeCustomerId = session.customer as string;
      user.stripeSessionId = session.id;
      user.stripePaymentIntentId = session.payment_intent as string;
      user.paymentDate = new Date();
      await user.save();
      console.log('✅ User updated in verify-session endpoint');
    }

    // Generate JWT token for the user
    const token = jwt.sign(
      {
        userId: user._id.toString(),
        email: user.email,
        plan: user.plan
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    return NextResponse.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        plan: user.plan,
        isActive: user.isActive,
      },
      token,
      session: {
        id: session.id,
        paymentStatus: session.payment_status,
        customerEmail: session.customer_email,
      },
    });

  } catch (error: any) {
    console.error('Session verification error:', error);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);

    // Provide more specific error messages
    let errorMessage = 'Failed to verify session';
    let statusCode = 500;

    if (error.message?.includes('STRIPE_SECRET_KEY')) {
      errorMessage = 'Stripe configuration error';
      console.error('❌ STRIPE_SECRET_KEY not configured');
    } else if (error.message?.includes('MongoDB') || error.message?.includes('connect')) {
      errorMessage = 'Database connection error';
      console.error('❌ MongoDB connection failed');
    } else if (error.type === 'StripeInvalidRequestError') {
      errorMessage = 'Invalid Stripe session';
      statusCode = 400;
    } else if (error.message?.includes('JWT_SECRET')) {
      errorMessage = 'Authentication configuration error';
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: statusCode }
    );
  }
}
