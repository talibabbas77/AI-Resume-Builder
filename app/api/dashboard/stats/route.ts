import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Resume from '@/models/Resume';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    // Debug: Log all cookies
    const allCookies = request.cookies.getAll();
    console.log('📊 Dashboard Stats - All cookies:', allCookies.map(c => c.name));

    // Get token from cookie or header
    const token = request.cookies.get('token')?.value || 
                  request.headers.get('authorization')?.replace('Bearer ', '');

    console.log('📊 Dashboard Stats - Token found:', !!token);
    console.log('📊 Dashboard Stats - JWT_SECRET exists:', !!process.env.JWT_SECRET);

    if (!token) {
      console.error('❌ Dashboard Stats - No token in request');
      return NextResponse.json({ 
        error: 'Unauthorized',
        debug: {
          cookies: allCookies.map(c => c.name),
          hasAuthHeader: !!request.headers.get('authorization')
        }
      }, { status: 401 });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
      console.log('✅ Dashboard Stats - Token verified for user:', decoded.userId);
    } catch (err: any) {
      console.error('❌ Dashboard Stats - Token verification failed:', err.message);
      return NextResponse.json({ error: 'Invalid token', details: err.message }, { status: 401 });
    }

    // Fetch user
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch all user's resumes
    const resumes = await Resume.find({ userId: decoded.userId });

    // Calculate statistics
    const totalResumes = resumes.length;
    
    // Calculate average ATS score
    const avgATSScore = resumes.length > 0
      ? Math.round(resumes.reduce((sum, r) => sum + r.atsScore, 0) / resumes.length)
      : 0;

    // Get resumes created this month
    const currentDate = new Date();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const resumesThisMonth = resumes.filter(r => r.createdAt >= firstDayOfMonth).length;

    // Get resumes created this week
    const firstDayOfWeek = new Date(currentDate);
    firstDayOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    const resumesThisWeek = resumes.filter(r => r.createdAt >= firstDayOfWeek).length;

    // Get recent activity (last 10 resumes with their creation/update info)
    const recentActivity = resumes
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .slice(0, 10)
      .map(resume => ({
        id: resume._id,
        action: resume.createdAt.getTime() === resume.updatedAt.getTime() ? 'Resume created' : 'Resume updated',
        item: resume.title,
        time: getTimeAgo(resume.updatedAt),
        type: resume.createdAt.getTime() === resume.updatedAt.getTime() ? 'create' : 'update',
        atsScore: resume.atsScore
      }));

    return NextResponse.json({
      success: true,
      stats: {
        totalResumes,
        avgATSScore,
        resumesThisMonth,
        resumesThisWeek,
        plan: user.plan,
        userEmail: user.email,
        userName: user.name
      },
      recentActivity,
      resumes: resumes.map(r => ({
        id: r._id,
        title: r.title,
        template: r.template,
        atsScore: r.atsScore,
        updatedAt: r.updatedAt,
        createdAt: r.createdAt
      }))
    });
  } catch (error: any) {
    console.error('Error fetching dashboard stats:', error);

    if (error.name === 'JsonWebTokenError') {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    return NextResponse.json(
      { 
        error: 'Failed to fetch dashboard statistics',
        message: error.message 
      },
      { status: 500 }
    );
  }
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);

  let interval = Math.floor(seconds / 31536000);
  if (interval >= 1) return interval === 1 ? '1 year ago' : `${interval} years ago`;

  interval = Math.floor(seconds / 2592000);
  if (interval >= 1) return interval === 1 ? '1 month ago' : `${interval} months ago`;

  interval = Math.floor(seconds / 86400);
  if (interval >= 1) return interval === 1 ? '1 day ago' : `${interval} days ago`;

  interval = Math.floor(seconds / 3600);
  if (interval >= 1) return interval === 1 ? '1 hour ago' : `${interval} hours ago`;

  interval = Math.floor(seconds / 60);
  if (interval >= 1) return interval === 1 ? '1 minute ago' : `${interval} minutes ago`;

  return 'just now';
}

