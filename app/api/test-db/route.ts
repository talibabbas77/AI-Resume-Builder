import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';

export async function GET(request: NextRequest) {
  try {
    console.log('🧪 Testing database connection...');
    
    // Connect to database
    await connectDB();
    console.log('✅ Database connected successfully');
    
    // Test creating a user
    const testUser = new User({
      name: 'Test User',
      email: `test-${Date.now()}@example.com`,
      password: '$2a$12$test.hash.for.testing.purposes.only',
      plan: 'professional',
      isActive: true,
    });
    
    console.log('💾 Saving test user...');
    await testUser.save();
    console.log('✅ Test user created successfully');
    
    // Count total users
    const userCount = await User.countDocuments();
    console.log(`📊 Total users in database: ${userCount}`);
    
    return NextResponse.json({
      success: true,
      message: 'Database test successful',
      userCount,
      testUser: {
        id: testUser._id,
        name: testUser.name,
        email: testUser.email,
        plan: testUser.plan,
        isActive: testUser.isActive,
      }
    });
    
  } catch (error: any) {
    console.error('❌ Database test failed:', error);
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
