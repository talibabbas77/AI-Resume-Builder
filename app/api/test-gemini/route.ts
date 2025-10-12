import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function GET(request: NextRequest) {
  try {
    console.log('Testing Gemini API connection...');
    
    // Check if API key exists
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({
        success: false,
        error: 'GEMINI_API_KEY not found in environment variables'
      }, { status: 500 });
    }
    
    console.log('API Key found, length:', process.env.GEMINI_API_KEY.length);
    
    // Initialize Gemini
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log('Gemini client initialized');
    
    // Try different models
    const models = ['gemini-2.0-flash-exp', 'gemini-2.0-flash', 'gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-pro'];
    let lastError = null;
    
    for (const modelName of models) {
      try {
        console.log(`Trying model: ${modelName}`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent('Say "Hello, Gemini API is working!"');
        const response = result.response.text();
        
        console.log(`Success with model ${modelName}:`, response);
        
        return NextResponse.json({
          success: true,
          message: 'Gemini API is working',
          model: modelName,
          response: response
        });
      } catch (error: any) {
        console.error(`Error with model ${modelName}:`, error.message);
        lastError = error;
        continue;
      }
    }
    
    // If all models failed
    return NextResponse.json({
      success: false,
      error: 'All models failed',
      lastError: lastError?.message,
      modelsTried: models
    }, { status: 500 });
    
  } catch (error: any) {
    console.error('Gemini API test failed:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    
    return NextResponse.json({
      success: false,
      error: error.message,
      details: {
        name: error.name,
        message: error.message
      }
    }, { status: 500 });
  }
}
