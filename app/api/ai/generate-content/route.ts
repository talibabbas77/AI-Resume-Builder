import { NextRequest, NextResponse } from 'next/server';
import { 
  generateProfessionalSummary, 
  improveResumeSection, 
  suggestSkills 
} from '@/lib/gemini';
import jwt from 'jsonwebtoken';

export async function POST(request: NextRequest) {
  try {
    // Get token from cookie or header
    const token = request.cookies.get('token')?.value || 
                  request.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify token
    jwt.verify(token, process.env.JWT_SECRET!);

    const body = await request.json();
    const { type, data } = body;

    if (!type) {
      return NextResponse.json(
        { error: 'Type parameter is required' },
        { status: 400 }
      );
    }

    let result;

    switch (type) {
      case 'summary':
        if (!data?.jobRole || !data?.experience || !data?.skills) {
          return NextResponse.json(
            { error: 'jobRole, experience, and skills are required for summary generation' },
            { status: 400 }
          );
        }
        result = await generateProfessionalSummary(
          data.jobRole,
          data.experience,
          data.skills
        );
        break;

      case 'improve':
        if (!data?.sectionType || !data?.content) {
          return NextResponse.json(
            { error: 'sectionType and content are required for improvement' },
            { status: 400 }
          );
        }
        result = await improveResumeSection(
          data.sectionType,
          data.content,
          data.jobRole
        );
        break;

      case 'skills':
        if (!data?.jobRole || !data?.currentSkills) {
          return NextResponse.json(
            { error: 'jobRole and currentSkills are required for skill suggestions' },
            { status: 400 }
          );
        }
        result = await suggestSkills(data.jobRole, data.currentSkills);
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid type. Use: summary, improve, or skills' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      result
    });
  } catch (error: any) {
    console.error('Error generating AI content:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    
    if (error.name === 'JsonWebTokenError') {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    return NextResponse.json(
      { 
        error: 'Failed to generate content',
        message: error.message || 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}

