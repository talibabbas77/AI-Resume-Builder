'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Check, Crown, Sparkles } from 'lucide-react';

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

interface TemplatePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: Template | null;
  onSelectTemplate: (template: Template) => void;
}

const TemplatePreviewModal = ({ isOpen, onClose, template, onSelectTemplate }: TemplatePreviewModalProps) => {
  if (!template) return null;

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'free':
        return {
          icon: Check,
          color: 'bg-green-100 text-green-700 border-green-200',
          label: 'Free',
        };
      case 'professional':
        return {
          icon: Sparkles,
          color: 'bg-blue-100 text-blue-700 border-blue-200',
          label: 'Professional',
        };
      case 'enterprise':
        return {
          icon: Crown,
          color: 'bg-purple-100 text-purple-700 border-purple-200',
          label: 'Enterprise',
        };
      default:
        return {
          icon: Check,
          color: 'bg-gray-100 text-gray-700 border-gray-200',
          label: 'Free',
        };
    }
  };

  const tierBadge = getTierBadge(template.tier);
  const TierIcon = tierBadge.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-auto"
            >
              {/* Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between z-10">
                <div className="flex items-center space-x-4">
                  <h2 className="text-2xl font-bold text-gray-900">{template.name}</h2>
                  <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-full border ${tierBadge.color}`}>
                    <TierIcon className="h-4 w-4" />
                    <span className="text-sm font-semibold">{tierBadge.label}</span>
                  </div>
                  {template.isPopular && (
                    <div className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold">
                      Popular
                    </div>
                  )}
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-gray-600" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left: Preview */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Template Preview</h3>
                    <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl p-8 aspect-[8.5/11] flex items-center justify-center border-2 border-gray-300">
                      <div className="text-center">
                        <FileText className="h-32 w-32 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 font-medium">
                          Preview of {template.name}
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                          ATS Score: {template.atsScore}%
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right: Details */}
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                      <p className="text-gray-600">{template.description}</p>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Key Features</h3>
                      <div className="space-y-2">
                        {template.features.map((feature, index) => (
                          <div key={index} className="flex items-start space-x-3">
                            <Check className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                      <h4 className="font-semibold text-blue-900 mb-2">ATS Optimization</h4>
                      <p className="text-sm text-blue-800">
                        This template has an ATS score of <strong>{template.atsScore}%</strong>,
                        ensuring your resume passes through Applicant Tracking Systems successfully.
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4">
                      <h4 className="font-semibold text-gray-900 mb-2">Best For</h4>
                      <p className="text-sm text-gray-700 capitalize">
                        {template.category} positions and roles
                      </p>
                    </div>

                    {/* CTA */}
                    <div className="pt-4">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          onSelectTemplate(template);
                          onClose();
                        }}
                        className="w-full bg-gradient-to-r from-purple-600 to-orange-500 text-white px-6 py-4 rounded-xl font-semibold text-lg hover:shadow-lg transition-shadow"
                      >
                        Use This Template
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default TemplatePreviewModal;

