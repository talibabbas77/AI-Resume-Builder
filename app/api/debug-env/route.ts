import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const geminiKey = process.env.GEMINI_API_KEY;
    const jwtSecret = process.env.JWT_SECRET;
    
    return NextResponse.json({
      success: true,
      env: {
        hasGeminiKey: !!geminiKey,
        geminiKeyLength: geminiKey ? geminiKey.length : 0,
        geminiKeyPrefix: geminiKey ? geminiKey.substring(0, 10) + '...' : 'undefined',
        hasJwtSecret: !!jwtSecret,
        jwtSecretLength: jwtSecret ? jwtSecret.length : 0,
        nodeEnv: process.env.NODE_ENV
      }
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
