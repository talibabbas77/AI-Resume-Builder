'use client';

import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, CreditCard, CheckCircle, ArrowLeft, ArrowRight, Shield } from 'lucide-react';
import { registerUser, clearError } from '../store/slices/authSlice';
import { RootState, AppDispatch } from '../store';
import { loadStripe } from '@stripe/stripe-js';
import toast from 'react-hot-toast';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');

const pricingPlans = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    priceDisplay: '$0',
    period: 'forever',
    description: 'Perfect for getting started',
    features: ['1 Resume Template', 'Basic ATS Check', 'PDF Download', 'Email Support'],
    popular: false,
    stripePriceId: null
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 1900,
    priceDisplay: '$19',
    period: 'one-time',
    description: 'Most popular choice',
    features: ['50+ Premium Templates', 'Advanced ATS Optimization', 'AI Content Suggestions', 'Multiple Format Downloads', 'LinkedIn Integration', 'Priority Support'],
    popular: true,
    stripePriceId: 'price_1SGcw9LaUPMquNzpVfNzAbLx'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 4900,
    priceDisplay: '$49',
    period: 'one-time',
    description: 'For career coaches and agencies',
    features: ['Everything in Professional', 'Unlimited Resumes', 'White-label Options', 'API Access', 'Bulk Processing', 'Dedicated Support'],
    popular: false,
    stripePriceId: 'price_1SGcxvLaUPMquNzpmcLGl5GK'
  }
];

const RegisterForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    plan: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);

  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { error } = useSelector((state: RootState) => state.auth);

  const selectedPlan = pricingPlans.find(p => p.id === formData.plan);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) {
      dispatch(clearError());
    }
  };

  const handlePlanSelect = (planId: string) => {
    setFormData({
      ...formData,
      plan: planId,
    });
  };

  const handlePayment = async () => {
    // Validate form data
    if (!formData.name.trim()) {
      toast.error('Please enter your full name');
      return;
    }
    
    if (!formData.email.trim()) {
      toast.error('Please enter your email address');
      return;
    }
    
    if (!formData.password) {
      toast.error('Please enter a password');
      return;
    }
    
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsLoading(true);
    
    try {
      toast.loading('Creating payment session...', { id: 'payment' });
      
      const response = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: formData.plan,
          email: formData.email.trim(),
          name: formData.name.trim(),
          password: formData.password,
        }),
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      toast.success('Redirecting to payment...', { id: 'payment' });

      // Redirect to Stripe Checkout using session URL
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      
      // User-friendly error messages
      let userMessage = 'Unable to process payment at this time. Please try again later.';
      
      if (error.message?.includes('email')) {
        userMessage = 'Please enter a valid email address.';
      } else if (error.message?.includes('plan')) {
        userMessage = 'The selected plan is not available. Please refresh the page and try again.';
      } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
        userMessage = 'Network error. Please check your connection and try again.';
      } else if (error.message?.includes('fields')) {
        userMessage = 'Please fill in all required fields.';
      } else if (error.message) {
        userMessage = error.message;
      }
      
      toast.error(userMessage, { id: 'payment' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    // Validate form data
    if (!formData.name.trim()) {
      toast.error('Please enter your full name');
      return;
    }
    
    if (!formData.email.trim()) {
      toast.error('Please enter your email address');
      return;
    }
    
    if (!formData.password) {
      toast.error('Please enter a password');
      return;
    }
    
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (selectedPlan?.id === 'free') {
      setIsLoading(true);
      try {
        toast.loading('Creating your account...', { id: 'register' });
        
        await dispatch(registerUser({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          plan: formData.plan,
        })).unwrap();
        
        toast.success('Account created successfully! Redirecting to dashboard...', { id: 'register' });
        router.push('/dashboard');
      } catch (error: any) {
        console.error('Registration failed:', error);
        
        // User-friendly error messages for registration
        let userMessage = 'Unable to create your account at this time. Please try again later.';
        
        if (error.message?.includes('email')) {
          userMessage = 'An account with this email already exists. Please use a different email or try logging in.';
        } else if (error.message?.includes('password')) {
          userMessage = 'Password requirements not met. Please use a stronger password.';
        } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
          userMessage = 'Network error. Please check your connection and try again.';
        } else if (error.message?.includes('validation')) {
          userMessage = 'Please check your information and try again.';
        } else if (error.message) {
          userMessage = error.message;
        }
        
        toast.error(userMessage, { id: 'register' });
      } finally {
        setIsLoading(false);
      }
    } else {
      // For paid plans, proceed to payment step
      setStep(3);
    }
  };

  const nextStep = () => {
    if (step === 1 && formData.plan) {
      setStep(2);
    } else if (step === 2) {
      if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
        alert('Please fill in all fields');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        alert('Passwords do not match');
        return;
      }
      handleSubmit();
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case 1: return 'Choose Your Plan';
      case 2: return 'Create Your Account';
      case 3: return 'Complete Payment';
      default: return 'Register';
    }
  };

  const getStepDescription = () => {
    switch (step) {
      case 1: return 'Select the perfect plan for your needs';
      case 2: return 'Fill in your details to get started';
      case 3: return 'Secure payment to activate your account';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-7xl w-full space-y-8"
      >
        {/* Progress Steps */}
        <div className="flex items-center justify-center space-x-4 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                step >= s ? 'bg-gradient-to-r from-purple-600 to-orange-500 text-white' : 'bg-gray-200 text-gray-500'
              } font-semibold transition-all duration-300`}>
                {step > s ? <CheckCircle className="w-5 h-5" /> : s}
              </div>
              {s < 3 && (
                <div className={`w-16 h-1 ${
                  step > s ? 'bg-gradient-to-r from-purple-600 to-orange-500' : 'bg-gray-200'
                } transition-all duration-300`}></div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {getStepTitle()}
          </h2>
          <p className="text-gray-600">
            {getStepDescription()}
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200"
        >
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg"
            >
              <p className="text-red-600 text-sm">{error}</p>
            </motion.div>
          )}

          {/* Step 1: Plan Selection */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {pricingPlans.map((plan) => (
                  <motion.div
                    key={plan.id}
                    className={`relative p-6 rounded-xl border-2 cursor-pointer transition-all duration-200 flex flex-col ${
                      formData.plan === plan.id
                        ? 'border-purple-500 bg-purple-50 shadow-lg scale-105'
                        : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                    } ${plan.popular ? 'md:scale-105 md:z-10' : ''}`}
                    onClick={() => handlePlanSelect(plan.id)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <span className="bg-gradient-to-r from-purple-600 to-orange-500 text-white px-4 py-1 rounded-full text-xs font-semibold shadow-lg">
                          Most Popular
                        </span>
                      </div>
                    )}
                    
                    <div className="text-center mb-6">
                      <h4 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h4>
                      <p className="text-gray-600 text-sm mb-4">{plan.description}</p>
                      <div className="flex items-baseline justify-center mb-2">
                        <span className="text-4xl font-bold text-gray-900">{plan.priceDisplay}</span>
                        <span className="text-gray-500 text-sm ml-2">/{plan.period}</span>
                      </div>
                    </div>
                    
                    {formData.plan === plan.id && (
                      <div className="absolute top-4 right-4">
                        <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                          <CheckCircle className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    )}
                    
                    <ul className="space-y-3 flex-grow">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
              </div>

              <div className="flex justify-center">
                <motion.button
                  type="button"
                  onClick={nextStep}
                  disabled={!formData.plan}
                  className="flex justify-center items-center py-3 px-8 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  whileHover={{ scale: formData.plan ? 1.02 : 1 }}
                  whileTap={{ scale: formData.plan ? 0.98 : 1 }}
                >
                  Continue to Account Details
                  <ArrowRight className="ml-2 h-5 w-5" />
                </motion.button>
              </div>
            </div>
          )}

          {/* Step 2: User Details */}
          {step === 2 && (
            <div className="space-y-6">
              {/* Selected Plan Display */}
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Selected Plan</p>
                    <p className="text-lg font-bold text-gray-900">{selectedPlan?.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-purple-600">{selectedPlan?.priceDisplay}</p>
                    <p className="text-sm text-gray-500">{selectedPlan?.period}</p>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                    placeholder="Enter your full name"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                    placeholder="Create a password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex space-x-4">
                <motion.button
                  type="button"
                  onClick={prevStep}
                  className="flex-1 flex justify-center items-center py-3 px-4 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <ArrowLeft className="mr-2 h-5 w-5" />
                  Back to Plans
                </motion.button>
                
                <motion.button
                  type="button"
                  onClick={nextStep}
                  disabled={isLoading}
                  className="flex-1 flex justify-center items-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  whileHover={{ scale: !isLoading ? 1.02 : 1 }}
                  whileTap={{ scale: !isLoading ? 0.98 : 1 }}
                >
                  {isLoading ? (
                    <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                  ) : (
                    <>
                      {selectedPlan?.id === 'free' ? 'Create Account' : 'Proceed to Payment'}
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-purple-50 to-orange-50 border border-purple-200 rounded-xl p-6 mb-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Order Summary</h3>
                    <p className="text-gray-600">You're almost there!</p>
                  </div>
                  <Shield className="h-8 w-8 text-purple-600" />
                </div>
                
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Plan</span>
                    <span className="font-semibold text-gray-900">{selectedPlan?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Email</span>
                    <span className="font-medium text-gray-900">{formData.email}</span>
                  </div>
                  <div className="border-t border-gray-300 pt-3 flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-purple-600">{selectedPlan?.priceDisplay}</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <Shield className="h-5 w-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">Secure Payment</p>
                    <p className="text-xs text-blue-700 mt-1">
                      Your payment is secured by Stripe. We never store your card information.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4">
                <motion.button
                  type="button"
                  onClick={prevStep}
                  disabled={isLoading}
                  className="flex-1 flex justify-center items-center py-3 px-4 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 transition-all duration-200"
                  whileHover={{ scale: !isLoading ? 1.02 : 1 }}
                  whileTap={{ scale: !isLoading ? 0.98 : 1 }}
                >
                  <ArrowLeft className="mr-2 h-5 w-5" />
                  Back
                </motion.button>
                
                <motion.button
                  type="button"
                  onClick={handlePayment}
                  disabled={isLoading}
                  className="flex-1 flex justify-center items-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  whileHover={{ scale: !isLoading ? 1.02 : 1 }}
                  whileTap={{ scale: !isLoading ? 0.98 : 1 }}
                >
                  {isLoading ? (
                    <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-5 w-5" />
                      Pay {selectedPlan?.priceDisplay} Securely
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link href="/login" className="font-medium text-purple-600 hover:text-purple-500 transition-colors">
                Sign in here
              </Link>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default RegisterForm;
