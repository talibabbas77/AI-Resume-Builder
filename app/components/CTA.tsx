'use client';

import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle, ArrowRight, DollarSign, Shield, Clock, Globe } from "lucide-react";

const CTA = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6
      }
    }
  };

  const fadeInUp = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6
      }
    }
  };

  return (
    <section className="py-16 bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.h2 
            variants={fadeInUp}
            className="text-3xl md:text-4xl font-bold text-white mb-6"
          >
            Ready to land your <span className="gradient-text">dream job</span>?
          </motion.h2>
          <motion.p 
            variants={itemVariants}
            className="text-lg md:text-xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed"
          >
            Join over 50,000 professionals who have transformed their careers with our AI-powered resume builder. 
            Start building your winning resume today.
          </motion.p>
          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
          >
            <Link
              href="#get-started"
              className="btn-gradient relative inline-flex items-center px-8 py-4 text-lg font-semibold text-white rounded-xl overflow-hidden group transition-all duration-300"
            >
              <span className="absolute inset-0 gradient-bg"></span>
              <span className="relative z-10 flex items-center gap-3">
                <CheckCircle className="w-5 h-5" />
                Get Started for Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
            <Link
              href="#pricing"
              className="inline-flex items-center px-8 py-4 text-lg font-semibold text-white border-2 border-white rounded-xl hover:bg-white hover:text-gray-900 transition-all duration-300 gap-3"
            >
              <DollarSign className="w-5 h-5" />
              View Pricing Plans
            </Link>
          </motion.div>
          
          <motion.div 
            variants={itemVariants}
            className="pt-12 border-t border-gray-800"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div>
                <Shield className="w-10 h-10 text-green-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-white mb-2">Secure & Private</h3>
                <p className="text-gray-400 text-sm">Your data is encrypted and never shared</p>
              </div>
              <div>
                <Clock className="w-10 h-10 text-blue-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-white mb-2">Quick & Easy</h3>
                <p className="text-gray-400 text-sm">Create your resume in just 15 minutes</p>
              </div>
              <div>
                <Globe className="w-10 h-10 text-purple-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-white mb-2">Global Support</h3>
                <p className="text-gray-400 text-sm">Available in 50+ countries worldwide</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;
