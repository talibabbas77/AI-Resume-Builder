import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Verify Token - Starting verification');
    
    // Get token from cookie or header
    const token = request.cookies.get('token')?.value || 
                  request.headers.get('authorization')?.replace('Bearer ', '');
    
    console.log('🔍 Verify Token - Token found:', !!token);
    console.log('🔍 Verify Token - JWT_SECRET exists:', !!process.env.JWT_SECRET);
    
    if (!token) {
      console.error('❌ Verify Token - No token provided');
      return NextResponse.json(
        { message: 'No token provided' },
        { status: 401 }
      );
    }

    // Verify JWT token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      console.log('✅ Verify Token - Token verified for user:', decoded.userId);
    } catch (err: any) {
      console.error('❌ Verify Token - Token verification failed:', err.message);
      return NextResponse.json(
        { message: 'Invalid token' },
        { status: 401 }
      );
    }
    
    await connectDB();
    
    // Find user in database
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      console.error('❌ Verify Token - User not found or inactive');
      return NextResponse.json(
        { message: 'User not found or inactive' },
        { status: 401 }
      );
    }
   
    console.log('✅ Verify Token - User verified successfully:', user.email);
    return NextResponse.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        plan: user.plan,
        isActive: user.isActive,
      },
    });
  } catch (error: any) {
    console.error('❌ Token verification error:', error.message || error);
    return NextResponse.json(
      { message: 'Invalid token' },
      { status: 401 }
    );
  }
}
