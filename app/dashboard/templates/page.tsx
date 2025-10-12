'use client';

import { motion } from 'framer-motion';
import { FileText, Check, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';

const TemplatesPage = () => {
  const router = useRouter();

  const templates = [
    {
      id: 'modern',
      name: 'Modern Professional',
      description: 'Clean and contemporary design optimized for ATS systems',
      features: ['ATS-Friendly', 'Single Column', 'Clear Sections', 'Professional Fonts'],
      atsScore: 95,
      image: '/templates/modern.png',
      popular: true,
    },
    {
      id: 'classic',
      name: 'Classic',
      description: 'Traditional resume format that works with all ATS systems',
      features: ['Traditional Layout', 'Easy to Read', 'Compatible', 'Time-Tested'],
      atsScore: 98,
      image: '/templates/classic.png',
      popular: false,
    },
    {
      id: 'minimal',
      name: 'Minimal',
      description: 'Minimalist design that highlights your content',
      features: ['Simple Design', 'Content-Focused', 'Clean Lines', 'ATS-Optimized'],
      atsScore: 96,
      image: '/templates/minimal.png',
      popular: true,
    },
    {
      id: 'professional',
      name: 'Professional',
      description: 'Corporate-style resume for business professionals',
      features: ['Business-Ready', 'Structured', 'Formal Style', 'ATS-Compatible'],
      atsScore: 94,
      image: '/templates/professional.png',
      popular: false,
    },
    {
      id: 'executive',
      name: 'Executive',
      description: 'Perfect for senior-level positions and leadership roles',
      features: ['Leadership Focus', 'Achievement-Oriented', 'Sophisticated', 'ATS-Friendly'],
      atsScore: 93,
      image: '/templates/executive.png',
      popular: false,
    },
    {
      id: 'technical',
      name: 'Technical',
      description: 'Optimized for tech roles with skills showcase',
      features: ['Tech-Focused', 'Skills Highlight', 'Project-Ready', 'ATS-Optimized'],
      atsScore: 97,
      image: '/templates/technical.png',
      popular: true,
    },
  ];

  const handleSelectTemplate = (templateId: string) => {
    // Navigate to create page with selected template
    router.push(`/dashboard/resumes/create?template=${templateId}`);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-orange-500 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Resume Templates</h1>
        <p className="text-purple-100">
          Choose from our collection of ATS-friendly resume templates
        </p>
      </div>

      {/* ATS Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-start space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Star className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-blue-900 mb-1">All Templates Are ATS-Optimized</h3>
            <p className="text-sm text-blue-800">
              Every template is designed to pass Applicant Tracking Systems (ATS) with high scores. 
              They use standard formatting, clear section headers, and avoid graphics that ATS systems can't read.
            </p>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template, index) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-200"
          >
            {/* Template Preview */}
            <div className="relative h-64 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <FileText className="h-24 w-24 text-gray-400" />
              {template.popular && (
                <div className="absolute top-3 right-3 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center space-x-1">
                  <Star className="h-3 w-3" />
                  <span>Popular</span>
                </div>
              )}
              <div className="absolute bottom-3 left-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                ATS Score: {template.atsScore}%
              </div>
            </div>

            {/* Template Info */}
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{template.name}</h3>
              <p className="text-sm text-gray-600 mb-4">{template.description}</p>

              {/* Features */}
              <div className="space-y-2 mb-6">
                {template.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <Check className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelectTemplate(template.id)}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-orange-500 text-white px-4 py-2 rounded-lg font-semibold hover:from-purple-700 hover:to-orange-600 transition-colors"
                >
                  Use Template
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Preview
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tips Section */}
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
        <h3 className="font-semibold text-purple-900 mb-3">Choosing the Right Template</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-purple-800">
          <div>
            <h4 className="font-medium mb-2">For Corporate/Traditional Industries:</h4>
            <p>Choose Classic or Professional templates for finance, law, healthcare, and government positions.</p>
          </div>
          <div>
            <h4 className="font-medium mb-2">For Tech/Creative Industries:</h4>
            <p>Use Modern, Technical, or Minimal templates for tech, startups, and creative fields.</p>
          </div>
          <div>
            <h4 className="font-medium mb-2">For Leadership Roles:</h4>
            <p>Select the Executive template to highlight achievements and leadership experience.</p>
          </div>
          <div>
            <h4 className="font-medium mb-2">Not Sure?</h4>
            <p>The Modern Professional template works well for most industries and has a 95% ATS score.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplatesPage;
