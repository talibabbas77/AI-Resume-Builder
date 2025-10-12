import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';
import bcrypt from 'bcryptjs';

export async function GET(request: NextRequest) {
  try {
    console.log('🧪 Testing registration process...');
    
    // Connect to database
    await connectDB();
    console.log('✅ Database connected');
    
    // Test creating a user (similar to free plan registration)
    const testEmail = `test-${Date.now()}@example.com`;
    const hashedPassword = await bcrypt.hash('testpassword123', 12);
    
    const testUser = new User({
      name: 'Test User',
      email: testEmail,
      password: hashedPassword,
      plan: 'professional',
      isActive: true,
      stripeCustomerId: 'cus_test_123',
      stripeSessionId: 'cs_test_123',
      stripePaymentIntentId: 'pi_test_123',
      paymentDate: new Date(),
    });
    
    console.log('💾 Saving test user...');
    await testUser.save();
    console.log('✅ Test user created successfully');
    
    // Count total users
    const userCount = await User.countDocuments();
    console.log(`📊 Total users in database: ${userCount}`);
    
    // Get recent users
    const recentUsers = await User.find({}).sort({ createdAt: -1 }).limit(5);
    
    return NextResponse.json({
      success: true,
      message: 'Registration test successful',
      userCount,
      testUser: {
        id: testUser._id,
        name: testUser.name,
        email: testUser.email,
        plan: testUser.plan,
        isActive: testUser.isActive,
        stripeCustomerId: testUser.stripeCustomerId,
        stripeSessionId: testUser.stripeSessionId,
        paymentDate: testUser.paymentDate,
      },
      recentUsers: recentUsers.map(user => ({
        name: user.name,
        email: user.email,
        plan: user.plan,
        isActive: user.isActive,
        createdAt: user.createdAt
      }))
    });
    
  } catch (error: any) {
    console.error('❌ Registration test failed:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message,
        stack: error.stack 
      },
      { status: 500 }
    );
  }
}
