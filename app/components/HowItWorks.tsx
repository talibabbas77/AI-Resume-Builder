'use client';

import { motion } from "framer-motion";
import { Upload, Sparkles, FileCheck } from "lucide-react";

const HowItWorks = () => {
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

  const steps = [
    {
      title: "Upload or Create",
      description: "Upload your existing resume or start from scratch with our intuitive form. AI will analyze and suggest improvements.",
      icon: Upload
    },
    {
      title: "AI Enhancement",
      description: "Our AI analyzes and optimizes your content for ATS compatibility, keyword optimization, and maximum impact.",
      icon: Sparkles
    },
    {
      title: "Download & Apply",
      description: "Download your optimized resume in multiple formats and start applying to your dream jobs with confidence.",
      icon: FileCheck
    }
  ];

  return (
    <section id="how-to" className="py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          className="text-center mb-16"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.h2 
            variants={fadeInUp}
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-6"
          >
            How it <span className="gradient-text">works</span>
          </motion.h2>
          <motion.p 
            variants={itemVariants}
            className="text-lg text-gray-600 max-w-3xl mx-auto"
          >
            Create your perfect resume in just 3 simple steps with our intelligent AI system
          </motion.p>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <motion.div 
                key={index} 
                variants={itemVariants}
                className="text-center relative"
              >
                <motion.div 
                  className="inline-flex items-center justify-center w-16 h-16 rounded-full text-white font-bold text-xl mb-6 gradient-bg mx-auto"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <IconComponent className="w-8 h-8" />
                </motion.div>
                
                {index < 2 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-purple-600 to-orange-500 transform translate-x-4"></div>
                )}
                
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed">{step.description}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;
