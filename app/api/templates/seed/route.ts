import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Template from '@/models/Template';

// Seed templates - call this once to populate the database
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const templates = [
      {
        name: 'Modern Professional',
        description: 'Clean and contemporary design optimized for ATS systems. Perfect for tech and modern companies.',
        tier: 'free',
        templateId: 'modern',
        features: ['ATS-Friendly', 'Single Column', 'Clear Sections', 'Professional Fonts', 'Easy to customize'],
        atsScore: 95,
        category: 'professional',
        isPopular: true,
      },
      {
        name: 'Classic',
        description: 'Traditional resume format that works with all ATS systems. Ideal for conservative industries.',
        tier: 'free',
        templateId: 'classic',
        features: ['Traditional Layout', 'Easy to Read', '100% ATS Compatible', 'Time-Tested', 'Universal appeal'],
        atsScore: 98,
        category: 'professional',
        isPopular: false,
      },
      {
        name: 'Minimal',
        description: 'Minimalist design that highlights your content without distractions.',
        tier: 'free',
        templateId: 'minimal',
        features: ['Simple Design', 'Content-Focused', 'Clean Lines', 'ATS-Optimized', 'Quick to scan'],
        atsScore: 96,
        category: 'minimal',
        isPopular: true,
      },
      {
        name: 'Professional Plus',
        description: 'Enhanced corporate-style resume with modern touches for business professionals.',
        tier: 'standard',
        templateId: 'professional-plus',
        features: ['Business-Ready', 'Structured Layout', 'Formal Style', 'ATS-Compatible', 'Visual hierarchy', 'Achievement focus'],
        atsScore: 94,
        category: 'professional',
        isPopular: true,
      },
      {
        name: 'Technical Pro',
        description: 'Advanced template optimized for tech roles with enhanced skills showcase.',
        tier: 'standard',
        templateId: 'technical-pro',
        features: ['Tech-Focused', 'Skills Matrix', 'Project Highlights', 'ATS-Optimized', 'GitHub integration', 'Portfolio links'],
        atsScore: 97,
        category: 'technical',
        isPopular: true,
      },
      {
        name: 'Creative Professional',
        description: 'Balanced creativity and professionalism for design and creative roles.',
        tier: 'standard',
        templateId: 'creative-pro',
        features: ['Creative Layout', 'Portfolio Ready', 'Visual Appeal', 'ATS-Friendly', 'Brand showcase', 'Color accents'],
        atsScore: 92,
        category: 'creative',
        isPopular: false,
      },
      {
        name: 'Executive Leadership',
        description: 'Premium template for C-suite and senior leadership positions.',
        tier: 'premium',
        templateId: 'executive',
        features: ['Leadership Focus', 'Achievement-Oriented', 'Sophisticated Design', 'ATS-Friendly', 'Board presentation ready', 'Metrics-focused'],
        atsScore: 93,
        category: 'executive',
        isPopular: true,
      },
      {
        name: 'Elite Professional',
        description: 'Top-tier template combining elegance with maximum ATS compatibility.',
        tier: 'premium',
        templateId: 'elite',
        features: ['Premium Design', 'Multi-page support', 'Advanced formatting', 'Perfect ATS Score', 'Custom branding', 'International format'],
        atsScore: 99,
        category: 'professional',
        isPopular: true,
      },
      {
        name: 'Tech Executive',
        description: 'Premium technical template for senior engineering and tech leadership roles.',
        tier: 'premium',
        templateId: 'tech-executive',
        features: ['Technical Leadership', 'Architecture focus', 'Patent showcase', 'ATS-Optimized', 'Open source contributions', 'Speaking engagements'],
        atsScore: 96,
        category: 'technical',
        isPopular: false,
      },
      {
        name: 'International Executive',
        description: 'Premium template designed for global executive positions with CV-style formatting.',
        tier: 'premium',
        templateId: 'international',
        features: ['Global Standard', 'Multi-language ready', 'Publications section', 'ATS-Compatible', 'Conference presentations', 'International experience'],
        atsScore: 94,
        category: 'executive',
        isPopular: false,
      },
    ];

    // Clear existing templates
    await Template.deleteMany({});

    // Insert templates
    const createdTemplates = await Template.insertMany(templates);

    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${createdTemplates.length} templates`,
      templates: createdTemplates.map(t => ({
        name: t.name,
        tier: t.tier,
        templateId: t.templateId,
      })),
    });
  } catch (error) {
    console.error('Error seeding templates:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to seed templates' },
      { status: 500 }
    );
  }
}

