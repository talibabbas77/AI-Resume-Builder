'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Check, Star, Crown, Sparkles, Lock, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import UpgradeModal from '@/app/components/UpgradeModal';
import TemplatePreviewModal from '@/app/components/TemplatePreviewModal';

interface Template {
  id: string;
  name: string;
  description: string;
  tier: 'free' | 'professional' | 'enterprise';
  features: string[];
  atsScore: number;
  category: string;
  isPopular: boolean;
  canAccess: boolean;
  requiredTier: 'professional' | 'enterprise' | null;
}

const TemplatesPage = () => {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [userPlan, setUserPlan] = useState<'free' | 'professional' | 'enterprise'>('free');
  const [loading, setLoading] = useState(true);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [requiredTier, setRequiredTier] = useState<'professional' | 'enterprise'>('professional');
  const [filterTier, setFilterTier] = useState<'all' | 'free' | 'professional' | 'enterprise'>('all');

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await fetch('/api/templates');
      const data = await response.json();
      
      if (data.success) {
        setTemplates(data.templates);
        setUserPlan(data.userPlan);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTemplate = (template: Template) => {
    if (!template.canAccess) {
      setRequiredTier(template.requiredTier as 'professional' | 'enterprise');
      setSelectedTemplate(template);
      setUpgradeModalOpen(true);
    } else {
      router.push(`/dashboard/resumes/create?template=${template.id}`);
    }
  };

  const handlePreview = (template: Template) => {
    setSelectedTemplate(template);
    setPreviewModalOpen(true);
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'free':
        return Check;
      case 'professional':
        return Sparkles;
      case 'enterprise':
        return Crown;
      default:
        return Check;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'free':
        return 'from-green-600 to-emerald-500';
      case 'professional':
        return 'from-blue-600 to-cyan-500';
      case 'enterprise':
        return 'from-purple-600 to-orange-500';
      default:
        return 'from-gray-600 to-gray-500';
    }
  };

  const getTierBadgeColor = (tier: string) => {
    switch (tier) {
      case 'free':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'professional':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'enterprise':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const filteredTemplates = templates.filter(template => 
    filterTier === 'all' || template.tier === filterTier
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-orange-500 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Resume Templates</h1>
        <p className="text-purple-100">
          Choose from our collection of ATS-friendly resume templates
        </p>
        <div className="mt-4 inline-flex items-center space-x-2 bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
          <span className="text-sm font-medium">Your Plan:</span>
          <span className="text-sm font-bold capitalize">{userPlan}</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterTier('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
            filterTier === 'all'
              ? 'bg-gradient-to-r from-purple-600 to-orange-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All Templates
        </button>
        <button
          onClick={() => setFilterTier('free')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
            filterTier === 'free'
              ? 'bg-gradient-to-r from-green-600 to-emerald-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Free
        </button>
        <button
          onClick={() => setFilterTier('professional')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
            filterTier === 'professional'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Professional
        </button>
        <button
          onClick={() => setFilterTier('enterprise')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
            filterTier === 'enterprise'
              ? 'bg-gradient-to-r from-purple-600 to-orange-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Enterprise
        </button>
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
        {filteredTemplates.map((template, index) => {
          const TierIcon = getTierIcon(template.tier);
          const tierColor = getTierColor(template.tier);
          const tierBadgeColor = getTierBadgeColor(template.tier);
          
          return (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden hover:shadow-lg transition-all duration-200 ${
                !template.canAccess ? 'border-gray-300 opacity-90' : 'border-gray-200'
              }`}
            >
              {/* Template Preview */}
              <div className="relative h-64 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                <FileText className="h-24 w-24 text-gray-400" />
                
                {/* Badges */}
                <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
                  <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-full border ${tierBadgeColor} backdrop-blur-sm`}>
                    <TierIcon className="h-3.5 w-3.5" />
                    <span className="text-xs font-semibold capitalize">{template.tier}</span>
                  </div>
                  
                  {template.isPopular && (
                    <div className="bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center space-x-1">
                      <Star className="h-3 w-3" />
                      <span>Popular</span>
                    </div>
                  )}
                </div>

                {/* Locked Overlay */}
                {!template.canAccess && (
                  <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px] flex items-center justify-center">
                    <div className="text-center">
                      <Lock className="h-12 w-12 text-white mx-auto mb-2" />
                      <p className="text-white font-semibold text-sm">
                        {template.requiredTier === 'professional' ? 'Professional' : 'Enterprise'} Plan Required
                      </p>
                    </div>
                  </div>
                )}

                {/* ATS Score */}
                <div className="absolute bottom-3 left-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                  ATS Score: {template.atsScore}%
                </div>
              </div>

              {/* Template Info */}
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{template.name}</h3>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{template.description}</p>

                {/* Features */}
                <div className="space-y-2 mb-6">
                  {template.features.slice(0, 3).map((feature, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{feature}</span>
                    </div>
                  ))}
                  {template.features.length > 3 && (
                    <p className="text-xs text-gray-500 ml-6">+{template.features.length - 3} more features</p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  {template.canAccess ? (
                    <>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSelectTemplate(template)}
                        className={`flex-1 bg-gradient-to-r ${tierColor} text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-shadow`}
                      >
                        Use Template
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handlePreview(template)}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Preview
                      </motion.button>
                    </>
                  ) : (
                    <>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSelectTemplate(template)}
                        className={`flex-1 bg-gradient-to-r ${tierColor} text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-shadow flex items-center justify-center space-x-2`}
                      >
                        <Lock className="h-4 w-4" />
                        <span>Upgrade to Use</span>
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handlePreview(template)}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Preview
                      </motion.button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* No Templates Message */}
      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No templates found</h3>
          <p className="text-gray-600">Try selecting a different filter</p>
        </div>
      )}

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

      {/* Modals */}
      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        requiredTier={requiredTier}
        templateName={selectedTemplate?.name}
      />

      <TemplatePreviewModal
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        template={selectedTemplate}
        onSelectTemplate={handleSelectTemplate}
      />
    </div>
  );
};

export default TemplatesPage;
