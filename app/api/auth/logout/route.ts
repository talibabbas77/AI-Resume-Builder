import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import connectDB from '../../../../lib/mongodb';
import User from '../../../../models/User';

export async function POST(request: NextRequest) {
  try {
    // Get token from cookie or header
    const token = request.cookies.get('token')?.value || 
                  request.headers.get('authorization')?.replace('Bearer ', '');
    
    if (token) {
      try {
        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any;
        
        await connectDB();
        
        // Update user's last logout time (optional)
        await User.findByIdAndUpdate(decoded.userId, { 
          updatedAt: new Date() 
        });
      } catch (err) {
        // Token is invalid, but we'll still clear the cookie
        console.log('Invalid token during logout:', err);
      }
    }

    // Create response and clear the token cookie
    const response = NextResponse.json({
      message: 'Logged out successfully'
    });

    response.cookies.set('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0, // Expire immediately
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Logout error:', error);
    
    // Still clear cookie even if there's an error
    const response = NextResponse.json(
      { message: 'Logged out' },
      { status: 200 }
    );

    response.cookies.set('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });

    return response;
  }
}
