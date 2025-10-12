import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Resume from '@/models/Resume';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

// GET - Fetch all resumes for the authenticated user
export async function GET(request: NextRequest) {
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

    // Fetch user's resumes
    const resumes = await Resume.find({ userId: decoded.userId })
      .sort({ updatedAt: -1 })
      .select('-__v');

    return NextResponse.json({ 
      success: true, 
      resumes,
      count: resumes.length 
    });
  } catch (error: any) {
    console.error('Error fetching resumes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch resumes', message: error.message },
      { status: 500 }
    );
  }
}

// POST - Create a new resume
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
    const { title, template, content } = body;

    // Validate required fields
    if (!title || !content?.personalInfo) {
      return NextResponse.json(
        { error: 'Title and personal information are required' },
        { status: 400 }
      );
    }

    // Create new resume
    const resume = await Resume.create({
      userId: decoded.userId,
      title,
      template: template || 'modern',
      content,
      atsScore: 0
    });

    // Add resume to user's resumes array
    await User.findByIdAndUpdate(
      decoded.userId,
      { $push: { resumes: resume._id } }
    );

    return NextResponse.json({
      success: true,
      message: 'Resume created successfully',
      resume
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating resume:', error);
    return NextResponse.json(
      { error: 'Failed to create resume', message: error.message },
      { status: 500 }
    );
  }
}

