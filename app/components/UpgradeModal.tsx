'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Crown, Sparkles, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  requiredTier: 'professional' | 'enterprise';
  templateName?: string;
}

const UpgradeModal = ({ isOpen, onClose, requiredTier, templateName }: UpgradeModalProps) => {
  const router = useRouter();

  const handleUpgrade = () => {
    router.push('/dashboard/billing');
  };

  const pricingPlans = {
    professional: {
      name: 'Professional',
      price: 29,
      icon: Sparkles,
      color: 'from-blue-600 to-cyan-500',
      features: [
        'All Free features',
        'Access to Professional templates',
        '10 AI-powered resume optimizations per month',
        'Advanced ATS scoring',
        'Priority email support',
        'Export to multiple formats',
      ],
    },
    enterprise: {
      name: 'Enterprise',
      price: 49,
      icon: Crown,
      color: 'from-purple-600 to-orange-500',
      features: [
        'All Professional features',
        'Access to ALL Enterprise templates',
        'Unlimited AI optimizations',
        'Cover letter generation',
        'LinkedIn profile optimization',
        'Interview preparation tips',
        'Priority support with 24h response',
        'Custom branding options',
      ],
    },
  };

  const plan = pricingPlans[requiredTier];
  const Icon = plan.icon;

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
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto"
            >
              {/* Header */}
              <div className={`bg-gradient-to-r ${plan.color} p-8 text-white relative`}>
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-3 bg-white/20 rounded-xl">
                    <Icon className="h-8 w-8" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold">Upgrade to {plan.name}</h2>
                    <p className="text-white/90">Unlock premium features and templates</p>
                  </div>
                </div>

                {templateName && (
                  <div className="bg-white/20 rounded-lg p-4 mt-4">
                    <p className="text-sm text-white/90">
                      <strong>"{templateName}"</strong> requires a {plan.name} subscription to use.
                    </p>
                  </div>
                )}
              </div>

              {/* Pricing */}
              <div className="p-8">
                <div className="text-center mb-8">
                  <div className="inline-block">
                    <div className="flex items-baseline">
                      <span className="text-5xl font-bold text-gray-900">${plan.price}</span>
                      <span className="text-xl text-gray-600 ml-2">/month</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">Cancel anytime, no questions asked</p>
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-4 mb-8">
                  <h3 className="font-semibold text-gray-900 text-lg">What's included:</h3>
                  <div className="grid gap-3">
                    {plan.features.map((feature, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-start space-x-3"
                      >
                        <div className={`p-1 bg-gradient-to-r ${plan.color} rounded-full mt-0.5`}>
                          <Check className="h-4 w-4 text-white" />
                        </div>
                        <span className="text-gray-700">{feature}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="space-y-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleUpgrade}
                    className={`w-full bg-gradient-to-r ${plan.color} text-white px-6 py-4 rounded-xl font-semibold text-lg hover:shadow-lg transition-shadow flex items-center justify-center space-x-2`}
                  >
                    <Zap className="h-5 w-5" />
                    <span>Upgrade to {plan.name} Now</span>
                  </motion.button>

                  <button
                    onClick={onClose}
                    className="w-full px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                  >
                    Maybe Later
                  </button>
                </div>

                {/* Trust Badges */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <div className="flex items-center justify-center space-x-8 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      <Check className="h-4 w-4 text-green-600" />
                      <span>30-day money back</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Check className="h-4 w-4 text-green-600" />
                      <span>Cancel anytime</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Check className="h-4 w-4 text-green-600" />
                      <span>Secure payment</span>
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

export default UpgradeModal;

