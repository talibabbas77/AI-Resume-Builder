import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

export async function GET(request: NextRequest) {
  try {
    // Get all cookies
    const allCookies = request.cookies.getAll();
    
    // Get token from cookie
    const token = request.cookies.get('token')?.value;

    console.log('🔍 Test Auth - All Cookies:', allCookies);
    console.log('🔍 Test Auth - Token Cookie:', token ? 'EXISTS' : 'MISSING');

    if (!token) {
      return NextResponse.json({
        authenticated: false,
        message: 'No token found in cookies',
        allCookies: allCookies.map(c => ({ 
          name: c.name, 
          hasValue: !!c.value,
          preview: c.value?.substring(0, 10) + '...' 
        })),
        headers: {
          cookie: request.headers.get('cookie'),
          authorization: request.headers.get('authorization')
        }
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any;
      
      return NextResponse.json({
        authenticated: true,
        message: '✅ Token is valid and user is authenticated',
        user: {
          userId: decoded.userId,
          email: decoded.email,
          plan: decoded.plan
        },
        tokenPreview: token.substring(0, 20) + '...',
        cookieCount: allCookies.length
      });
    } catch (err: any) {
      return NextResponse.json({
        authenticated: false,
        message: 'Invalid or expired token',
        error: err.message,
        tokenPreview: token.substring(0, 20) + '...'
      });
    }
  } catch (error: any) {
    return NextResponse.json({
      authenticated: false,
      message: 'Error checking authentication',
      error: error.message
    }, { status: 500 });
  }
}

