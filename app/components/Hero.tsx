'use client';

import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, Play, Target, Users, TrendingUp, Award, ArrowRight, Sparkles } from "lucide-react";

const Hero = () => {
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

  return (
    <section id="home" className="relative pt-16 pb-20 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          className="text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="mb-6">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r from-purple-100 to-orange-100 text-purple-800 border border-purple-200">
              <Sparkles className="w-4 h-4 mr-2" />
              AI-Powered Resume Builder
            </span>
          </motion.div>

          <motion.h1 
            variants={itemVariants}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight"
          >
            The world's first{" "}
            <span className="gradient-text">AI platform</span>{" "}
            for resume building
          </motion.h1>

          <motion.p 
            variants={itemVariants}
            className="text-lg md:text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed"
          >
            Transform your career with our intelligent resume builder. Create ATS-optimized, 
            professional resumes that get you noticed by top employers. 
            <span className="gradient-text font-semibold"> 98% interview success rate.</span>
          </motion.p>
          
          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
          >
            <Link
              href="#get-started"
              className="btn-gradient relative inline-flex items-center px-6 py-3 text-base font-semibold text-white rounded-lg overflow-hidden group transition-all duration-300"
            >
              <span className="absolute inset-0 gradient-bg"></span>
              <span className="relative z-10 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Start Building Your Resume
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
            <Link
              href="#how-to"
              className="inline-flex items-center px-6 py-3 text-base font-semibold text-gray-700 bg-white border-2 border-gray-200 rounded-lg hover:border-gray-300 transition-all duration-300 gap-2"
            >
              <Play className="w-5 h-5" />
              Watch Demo
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div 
            variants={containerVariants}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mb-12"
          >
            <motion.div variants={itemVariants} className="text-center">
              <div className="flex justify-center mb-3">
                <Target className="w-8 h-8 text-purple-600" />
              </div>
              <div className="text-2xl md:text-3xl font-bold gradient-text mb-1">98%</div>
              <div className="text-gray-600 text-sm">ATS Pass Rate</div>
            </motion.div>
            <motion.div variants={itemVariants} className="text-center">
              <div className="flex justify-center mb-3">
                <Users className="w-8 h-8 text-orange-500" />
              </div>
              <div className="text-2xl md:text-3xl font-bold gradient-text mb-1">50K+</div>
              <div className="text-gray-600 text-sm">Resumes Created</div>
            </motion.div>
            <motion.div variants={itemVariants} className="text-center">
              <div className="flex justify-center mb-3">
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
              <div className="text-2xl md:text-3xl font-bold gradient-text mb-1">85%</div>
              <div className="text-gray-600 text-sm">Interview Rate</div>
            </motion.div>
            <motion.div variants={itemVariants} className="text-center">
              <div className="flex justify-center mb-3">
                <Award className="w-8 h-8 text-orange-500" />
              </div>
              <div className="text-2xl md:text-3xl font-bold gradient-text mb-1">4.9★</div>
              <div className="text-gray-600 text-sm">User Rating</div>
            </motion.div>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div 
            variants={itemVariants}
            className="border-t border-gray-200 pt-8"
          >
            <p className="text-gray-500 text-sm mb-6">Trusted by professionals at</p>
            <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
              <div className="text-lg font-bold text-gray-400">Google</div>
              <div className="text-lg font-bold text-gray-400">Microsoft</div>
              <div className="text-lg font-bold text-gray-400">Amazon</div>
              <div className="text-lg font-bold text-gray-400">Apple</div>
              <div className="text-lg font-bold text-gray-400">Meta</div>
              <div className="text-lg font-bold text-gray-400">Netflix</div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Background Elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-orange-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000"></div>
      </div>
    </section>
  );
};

export default Hero;
