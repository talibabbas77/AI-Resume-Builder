'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { CheckCircle, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { AppDispatch } from '../../store';
import { loginSuccess } from '../../store/slices/authSlice';

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch<AppDispatch>();
  const [isVerifying, setIsVerifying] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 10; // Try for up to 20 seconds (10 retries * 2 seconds)

  useEffect(() => {
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      setError('No session ID found');
      setIsVerifying(false);
      return;
    }

    // Verify payment and check if user was created
    const verifyPayment = async () => {
      try {
        toast.loading('Verifying payment and creating your account...', { id: 'verify' });
        
        // Poll the verify-session endpoint until user is created or max retries reached
        let attempts = 0;
        let verified = false;
        let userData = null;
        let authToken = null;
        
        while (attempts < maxRetries && !verified) {
          try {
            // Wait before checking (except first attempt)
            if (attempts > 0) {
              await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between attempts
            }
            
            const response = await fetch(`/api/stripe/verify-session?session_id=${sessionId}`);
            const data = await response.json();
            
            if (response.ok && data.success && data.user && data.token) {
              verified = true;
              userData = data.user;
              authToken = data.token;
              break;
            }
            
            attempts++;
            setRetryCount(attempts);
          } catch (err) {
            console.error('Verification attempt failed:', err);
            attempts++;
            setRetryCount(attempts);
          }
        }
        
        if (verified && userData && authToken) {
          // Save token to localStorage
          localStorage.setItem('token', authToken);
          
          // Update Redux state
          dispatch(loginSuccess({
            user: userData,
            token: authToken
          }));
          
          toast.success('Account created successfully! Redirecting to dashboard...', { id: 'verify' });
          setIsVerifying(false);
          
          // Redirect to dashboard after a short delay
          setTimeout(() => {
            router.push('/dashboard');
          }, 1500);
        } else {
          // Max retries reached, but payment was successful
          toast.error('Payment completed! Your account is being created. You can try logging in shortly.', { id: 'verify' });
          setError('Account creation is taking longer than expected. Please try logging in after a few moments.');
          setIsVerifying(false);
        }
        
      } catch (err: any) {
        console.error('Verification error:', err);
        toast.error('Payment completed! Your account is being created. You can try logging in shortly.', { id: 'verify' });
        setError('Account verification failed. Please try logging in after a few moments.');
        setIsVerifying(false);
      }
    };

    verifyPayment();
  }, [searchParams, dispatch, router]);

  const handleContinue = () => {
    router.push('/login');
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-lg border border-red-200 p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-red-600 text-2xl">✕</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Error</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => router.push('/register')}
              className="w-full bg-gradient-to-r from-purple-600 to-orange-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-orange-600 transition-all duration-200"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-purple-600 animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Verifying Payment...</h2>
          <p className="text-gray-600">Please wait while we create your account</p>
          {retryCount > 0 && (
            <p className="text-sm text-gray-500 mt-2">Checking... (attempt {retryCount + 1}/{maxRetries})</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full"
      >
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle className="w-12 h-12 text-green-600" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-bold text-gray-900 mb-3"
          >
            Payment Successful!
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-gray-600 mb-6"
          >
            Your payment was successful and your account has been created! You'll be automatically redirected to your dashboard.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-r from-purple-50 to-orange-50 border border-purple-200 rounded-lg p-4 mb-6"
          >
            <p className="text-sm font-medium text-gray-900 mb-2">What's next?</p>
            <ul className="text-sm text-gray-600 space-y-2 text-left">
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                Your account has been created successfully
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                You're automatically logged in
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                Start creating professional resumes now!
              </li>
            </ul>
          </motion.div>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            onClick={() => router.push('/dashboard')}
            className="w-full bg-gradient-to-r from-purple-600 to-orange-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-orange-600 transition-all duration-200 flex items-center justify-center"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Go to Dashboard
            <ArrowRight className="ml-2 h-5 w-5" />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-16 h-16 text-purple-600 animate-spin" />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
