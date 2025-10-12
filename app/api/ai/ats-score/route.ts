import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Resume from '@/models/Resume';
import { calculateATSScore } from '@/lib/gemini';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    // Get token from cookie or header
    const token = request.cookies.get('token')?.value || 
                  request.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };

    const body = await request.json();
    const { resumeId, resumeData } = body;

    let dataToAnalyze;

    // If resumeId is provided, fetch from database
    if (resumeId) {
      if (!mongoose.Types.ObjectId.isValid(resumeId)) {
        return NextResponse.json({ error: 'Invalid resume ID' }, { status: 400 });
      }

      const resume = await Resume.findById(resumeId);

      if (!resume) {
        return NextResponse.json({ error: 'Resume not found' }, { status: 404 });
      }

      if (resume.userId.toString() !== decoded.userId) {
        return NextResponse.json({ error: 'Unauthorized access' }, { status: 403 });
      }

      dataToAnalyze = resume.content;
    } else if (resumeData) {
      // Use provided resume data
      dataToAnalyze = resumeData;
    } else {
      return NextResponse.json(
        { error: 'Either resumeId or resumeData is required' },
        { status: 400 }
      );
    }

    // Calculate ATS score using Gemini AI
    const { score, feedback } = await calculateATSScore(dataToAnalyze);

    // If resumeId was provided, update the resume with the new score
    if (resumeId) {
      await Resume.findByIdAndUpdate(resumeId, { 
        atsScore: score,
        updatedAt: new Date()
      });
    }

    return NextResponse.json({
      success: true,
      score,
      feedback,
      message: 'ATS score calculated successfully'
    });
  } catch (error: any) {
    console.error('Error calculating ATS score:', error);

    if (error.name === 'JsonWebTokenError') {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    return NextResponse.json(
      { 
        error: 'Failed to calculate ATS score',
        message: error.message 
      },
      { status: 500 }
    );
  }
}

