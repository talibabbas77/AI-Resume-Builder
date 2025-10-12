'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Crown, Sparkles, Zap, CreditCard, Calendar, AlertCircle, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

const BillingPage = () => {
  const router = useRouter();
  const [currentPlan, setCurrentPlan] = useState<'free' | 'professional' | 'enterprise'>('free');
  const [loading, setLoading] = useState(true);
  const [processingUpgrade, setProcessingUpgrade] = useState<string | null>(null);

  useEffect(() => {
    fetchUserPlan();
  }, []);

  const fetchUserPlan = async () => {
    try {
      const response = await fetch('/api/auth/verify');
      const data = await response.json();
      
      if (data.success && data.user) {
        setCurrentPlan(data.user.plan || 'free');
      }
    } catch (error) {
      console.error('Error fetching user plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (planType: 'professional' | 'enterprise') => {
    setProcessingUpgrade(planType);
    
    try {
      const response = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: planType,
        }),
      });

      const data = await response.json();

      if (data.success && data.url) {
        window.location.href = data.url;
      } else {
        alert('Failed to create checkout session. Please try again.');
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setProcessingUpgrade(null);
    }
  };

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      icon: Check,
      color: 'from-green-600 to-emerald-500',
      description: 'Get started with basic features',
      features: [
        '3 Free templates',
        '3 Resume exports per month',
        'Basic ATS scoring',
        'Email support',
        'Standard formatting',
      ],
      cta: 'Current Plan',
      disabled: true,
    },
    {
      id: 'professional',
      name: 'Professional',
      price: 29,
      icon: Sparkles,
      color: 'from-blue-600 to-cyan-500',
      description: 'Perfect for active job seekers',
      features: [
        'All Free features',
        '6 Professional templates',
        'Unlimited resume exports',
        '10 AI optimizations/month',
        'Advanced ATS scoring',
        'Priority email support',
        'Multiple format exports',
        'Custom styling options',
      ],
      cta: 'Upgrade to Professional',
      popular: true,
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 49,
      icon: Crown,
      color: 'from-purple-600 to-orange-500',
      description: 'For serious professionals',
      features: [
        'All Professional features',
        'ALL 10 Enterprise templates',
        'Unlimited AI optimizations',
        'Cover letter generation',
        'LinkedIn optimization',
        'Interview prep tips',
        'Custom branding',
        '24/7 Priority support',
        'Early access to features',
      ],
      cta: 'Upgrade to Enterprise',
      recommended: true,
    },
  ];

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
        <h1 className="text-3xl font-bold mb-2">Billing & Subscription</h1>
        <p className="text-purple-100">
          Manage your subscription and upgrade your plan
        </p>
      </div>

      {/* Current Plan Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-start space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <CreditCard className="h-6 w-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-blue-900 mb-1">Current Plan: {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)}</h3>
            <p className="text-sm text-blue-800">
              {currentPlan === 'free' 
                ? 'You are currently on the free plan. Upgrade to unlock more features and templates.' 
                : `You have access to ${currentPlan === 'professional' ? 'Professional' : 'Enterprise'} features and templates.`
              }
            </p>
          </div>
        </div>
      </div>

      {/* Pricing Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan, index) => {
          const Icon = plan.icon;
          const isCurrentPlan = currentPlan === plan.id;
          const canUpgrade = 
            (currentPlan === 'free' && (plan.id === 'professional' || plan.id === 'enterprise')) ||
            (currentPlan === 'professional' && plan.id === 'enterprise');
          
          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden hover:shadow-lg transition-all duration-200 ${
                plan.recommended 
                  ? 'border-purple-500 ring-2 ring-purple-200' 
                  : isCurrentPlan
                  ? 'border-green-500'
                  : 'border-gray-200'
              }`}
            >
              {/* Header */}
              <div className={`bg-gradient-to-r ${plan.color} p-6 text-white`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Icon className="h-6 w-6" />
                    <h3 className="text-2xl font-bold">{plan.name}</h3>
                  </div>
                  {plan.popular && (
                    <div className="bg-white/20 px-2 py-1 rounded-full text-xs font-semibold">
                      Popular
                    </div>
                  )}
                  {plan.recommended && (
                    <div className="bg-white/20 px-2 py-1 rounded-full text-xs font-semibold">
                      Recommended
                    </div>
                  )}
                </div>
                <div className="flex items-baseline">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  {plan.price > 0 && <span className="text-white/80 ml-2">/month</span>}
                </div>
                <p className="text-white/90 text-sm mt-2">{plan.description}</p>
              </div>

              {/* Features */}
              <div className="p-6 space-y-4">
                <div className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start space-x-2">
                      <Check className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <div className="pt-4">
                  {isCurrentPlan ? (
                    <button
                      disabled
                      className="w-full bg-gray-100 text-gray-600 px-4 py-3 rounded-lg font-semibold cursor-not-allowed"
                    >
                      Current Plan
                    </button>
                  ) : canUpgrade ? (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleUpgrade(plan.id as 'professional' | 'enterprise')}
                      disabled={processingUpgrade === plan.id}
                      className={`w-full bg-gradient-to-r ${plan.color} text-white px-4 py-3 rounded-lg font-semibold hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2`}
                    >
                      {processingUpgrade === plan.id ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="h-5 w-5" />
                          <span>{plan.cta}</span>
                        </>
                      )}
                    </motion.button>
                  ) : (
                    <button
                      disabled
                      className="w-full bg-gray-100 text-gray-400 px-4 py-3 rounded-lg font-semibold cursor-not-allowed"
                    >
                      Not Available
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* FAQ Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h3>
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">Can I cancel my subscription anytime?</h4>
            <p className="text-sm text-gray-600">
              Yes, you can cancel your subscription at any time. You'll continue to have access to premium features until the end of your billing period.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">What payment methods do you accept?</h4>
            <p className="text-sm text-gray-600">
              We accept all major credit cards (Visa, MasterCard, American Express) through our secure payment processor Stripe.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">Can I upgrade or downgrade my plan?</h4>
            <p className="text-sm text-gray-600">
              Yes, you can upgrade your plan at any time. The price difference will be prorated. Downgrades take effect at the end of your current billing period.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">Is there a refund policy?</h4>
            <p className="text-sm text-gray-600">
              We offer a 30-day money-back guarantee. If you're not satisfied with your subscription, contact us within 30 days for a full refund.
            </p>
          </div>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-purple-800">
          <div className="flex items-center space-x-2">
            <Check className="h-5 w-5 text-purple-600" />
            <span className="font-medium">30-day money back guarantee</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="h-5 w-5 text-purple-600" />
            <span className="font-medium">Secure payment via Stripe</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="h-5 w-5 text-purple-600" />
            <span className="font-medium">Cancel anytime</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="h-5 w-5 text-purple-600" />
            <span className="font-medium">No hidden fees</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingPage;

