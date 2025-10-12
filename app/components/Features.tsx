'use client';

import { motion } from "framer-motion";
import { Target, Brain, FileText, Zap, Building, Download } from "lucide-react";

const Features = () => {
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

  const features = [
    {
      title: "ATS Optimization",
      description: "Automatically format your resume to pass Applicant Tracking Systems with 98% success rate. Our AI analyzes and optimizes for over 50+ ATS platforms with keyword optimization and structure analysis.",
      icon: Target
    },
    {
      title: "AI-Powered Content",
      description: "Generate compelling bullet points and optimize your content using advanced AI algorithms. Get smart suggestions, action verb optimization, and impact quantification.",
      icon: Brain
    },
    {
      title: "Professional Templates",
      description: "Choose from 100+ professionally designed templates tailored for different industries. All templates are industry-specific, modern, and mobile-optimized.",
      icon: FileText
    },
    {
      title: "Real-time Feedback",
      description: "Get instant suggestions to improve your resume's impact and readability with live scoring, improvement tips, and grammar checking.",
      icon: Zap
    },
    {
      title: "Industry Expertise",
      description: "Tailor your resume for specific industries with our specialized content suggestions, sector insights, and role-specific tips based on market trends.",
      icon: Building
    },
    {
      title: "Multiple Formats",
      description: "Download your resume in multiple formats including PDF, Word, and LinkedIn-ready formats. Seamless integration with job application platforms.",
      icon: Download
    }
  ];

  return (
    <section id="about" className="py-16 bg-gray-50">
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
            Why choose our <span className="gradient-text">AI Resume Builder</span>?
          </motion.h2>
          <motion.p 
            variants={itemVariants}
            className="text-lg text-gray-600 max-w-3xl mx-auto"
          >
            Our AI-powered platform ensures your resume stands out to both human recruiters 
            and ATS systems with cutting-edge technology and industry expertise.
          </motion.p>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <motion.div 
                key={index} 
                variants={itemVariants}
                className="glass p-6 rounded-2xl transition-all duration-300 hover:shadow-lg"
                whileHover={{ y: -2 }}
              >
                <div className="mb-4">
                  <IconComponent className="w-10 h-10 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default Features;
