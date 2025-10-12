import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import connectDB from '@/lib/mongodb';
import Template from '@/models/Template';
import User from '@/models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// GET all templates
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    // Get user from token to determine access level
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token');
    
    let userPlan: 'free' | 'professional' | 'enterprise' = 'free';
    
    if (token?.value) {
      try {
        const decoded = jwt.verify(token.value, JWT_SECRET) as { userId: string };
        const user = await User.findById(decoded.userId);
        if (user) {
          userPlan = user.plan;
        }
      } catch (error) {
        console.log('Token verification failed:', error);
      }
    }

    // Fetch all active templates
    const templates = await Template.find({ isActive: true }).sort({ isPopular: -1, atsScore: -1 });

    // Map templates with access info
    const templatesWithAccess = templates.map(template => {
      const canAccess = 
        template.tier === 'free' ||
        (template.tier === 'professional' && (userPlan === 'professional' || userPlan === 'enterprise')) ||
        (template.tier === 'enterprise' && userPlan === 'enterprise');

      return {
        id: template.templateId,
        name: template.name,
        description: template.description,
        tier: template.tier,
        features: template.features,
        atsScore: template.atsScore,
        category: template.category,
        isPopular: template.isPopular,
        canAccess,
        requiredTier: !canAccess ? template.tier : null,
      };
    });

    return NextResponse.json({
      success: true,
      templates: templatesWithAccess,
      userPlan,
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}

// POST - Create a new template (admin only - you can add admin check later)
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { name, description, tier, templateId, features, atsScore, category, isPopular } = body;

    // Validation
    if (!name || !description || !tier || !templateId || !category) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if template already exists
    const existingTemplate = await Template.findOne({ templateId });
    if (existingTemplate) {
      return NextResponse.json(
        { success: false, error: 'Template with this ID already exists' },
        { status: 400 }
      );
    }

    const template = await Template.create({
      name,
      description,
      tier,
      templateId,
      features: features || [],
      atsScore: atsScore || 90,
      category,
      isPopular: isPopular || false,
      isActive: true,
    });

    return NextResponse.json({
      success: true,
      template: {
        id: template.templateId,
        name: template.name,
        description: template.description,
        tier: template.tier,
        features: template.features,
        atsScore: template.atsScore,
        category: template.category,
        isPopular: template.isPopular,
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating template:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create template' },
      { status: 500 }
    );
  }
}

