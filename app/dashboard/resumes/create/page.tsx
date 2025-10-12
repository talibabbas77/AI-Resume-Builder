'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  User, Mail, Phone, MapPin, Briefcase, GraduationCap, 
  Award, Sparkles, Save, Eye, Loader2, Plus, X, Link as LinkIcon, FileText
} from 'lucide-react';
import axios from '@/lib/axios';
import toast from 'react-hot-toast';
import RichTextEditor from '@/app/components/RichTextEditor';

interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  portfolio?: string;
}

interface Experience {
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

interface Education {
  degree: string;
  school: string;
  location: string;
  graduationDate: string;
  gpa?: string;
}

interface Certification {
  name: string;
  issuer: string;
  date: string;
}

export default function CreateResumePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [resumeTitle, setResumeTitle] = useState('');
  const [template, setTemplate] = useState('modern');
  const [templateName, setTemplateName] = useState('Modern Professional');

  // Get template from URL query params and fetch template name
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const templateParam = params.get('template');
    if (templateParam) {
      setTemplate(templateParam);
      // Fetch template details
      fetchTemplateDetails(templateParam);
    }
  }, []);

  const fetchTemplateDetails = async (templateId: string) => {
    try {
      const response = await fetch('/api/templates');
      const data = await response.json();
      
      if (data.success) {
        const selectedTemplate = data.templates.find((t: any) => t.id === templateId);
        if (selectedTemplate) {
          setTemplateName(selectedTemplate.name);
        }
      }
    } catch (error) {
      console.error('Error fetching template details:', error);
    }
  };
  
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    portfolio: ''
  });

  const [summary, setSummary] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [yearsExperience, setYearsExperience] = useState('');
  
  const [experiences, setExperiences] = useState<Experience[]>([{
    title: '',
    company: '',
    location: '',
    startDate: '',
    endDate: '',
    current: false,
    description: ''
  }]);

  const [education, setEducation] = useState<Education[]>([{
    degree: '',
    school: '',
    location: '',
    graduationDate: '',
    gpa: ''
  }]);

  const [skills, setSkills] = useState<string[]>(['']);
  const [certifications, setCertifications] = useState<Certification[]>([]);

  const handleGenerateSummary = async () => {
    if (!jobRole || !yearsExperience || skills.filter(s => s.trim()).length === 0) {
      toast.error('Please fill job role, experience, and at least one skill');
      return;
    }

    setAiLoading(true);
    try {
      const response = await axios.post('/api/ai/generate-content', {
        type: 'summary',
        data: {
          jobRole,
          experience: yearsExperience,
          skills: skills.filter(s => s.trim())
        }
      });
      setSummary(response.data.result);
      toast.success('Summary generated successfully!');
    } catch (error: any) {
      console.error('Error generating summary:', error);
      toast.error(error.response?.data?.error || 'Failed to generate summary');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSuggestSkills = async () => {
    if (!jobRole) {
      toast.error('Please enter a job role first');
      return;
    }

    setAiLoading(true);
    try {
      const response = await axios.post('/api/ai/generate-content', {
        type: 'skills',
        data: {
          jobRole,
          currentSkills: skills.filter(s => s.trim())
        }
      });
      const suggestedSkills = response.data.result;
      setSkills([...skills.filter(s => s.trim()), ...suggestedSkills.slice(0, 10)]);
      toast.success('Skills suggested successfully!');
    } catch (error: any) {
      console.error('Error suggesting skills:', error);
      toast.error(error.response?.data?.error || 'Failed to suggest skills');
    } finally {
      setAiLoading(false);
    }
  };

  const handleImproveDescription = async (index: number) => {
    const exp = experiences[index];
    if (!exp.description.trim()) {
      toast.error('Please write a description first');
      return;
    }

    setAiLoading(true);
    try {
      const response = await axios.post('/api/ai/generate-content', {
        type: 'improve',
        data: {
          sectionType: 'work experience',
          content: exp.description,
          jobRole: exp.title
        }
      });
      
      const updatedExperiences = [...experiences];
      updatedExperiences[index].description = response.data.result;
      setExperiences(updatedExperiences);
      toast.success('Description improved!');
    } catch (error: any) {
      console.error('Error improving description:', error);
      toast.error(error.response?.data?.error || 'Failed to improve description');
    } finally {
      setAiLoading(false);
    }
  };

  const addExperience = () => {
    setExperiences([...experiences, {
      title: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: ''
    }]);
  };

  const removeExperience = (index: number) => {
    setExperiences(experiences.filter((_, i) => i !== index));
  };

  const addEducation = () => {
    setEducation([...education, {
      degree: '',
      school: '',
      location: '',
      graduationDate: '',
      gpa: ''
    }]);
  };

  const removeEducation = (index: number) => {
    setEducation(education.filter((_, i) => i !== index));
  };

  const addSkill = () => {
    setSkills([...skills, '']);
  };

  const removeSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const addCertification = () => {
    setCertifications([...certifications, { name: '', issuer: '', date: '' }]);
  };

  const removeCertification = (index: number) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };

  const handleSaveResume = async () => {
    if (!resumeTitle.trim()) {
      toast.error('Please enter a resume title');
      return;
    }

    if (!personalInfo.fullName || !personalInfo.email || !personalInfo.phone || !personalInfo.location) {
      toast.error('Please fill all required personal information');
      return;
    }

    setLoading(true);
    try {
      const resumeData = {
        title: resumeTitle,
        template,
        content: {
          personalInfo,
          summary,
          experience: experiences.filter(exp => exp.title && exp.company),
          education: education.filter(edu => edu.degree && edu.school),
          skills: skills.filter(s => s.trim()),
          certifications: certifications.filter(cert => cert.name && cert.issuer)
        }
      };

      const response = await axios.post('/api/resumes', resumeData);
      toast.success('Resume created successfully!');
      
      // Calculate ATS score
      await axios.post('/api/ai/ats-score', { resumeId: response.data.resume._id });
      
      router.push('/dashboard/resumes');
    } catch (error: any) {
      console.error('Error saving resume:', error);
      toast.error(error.response?.data?.error || 'Failed to save resume');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-orange-500 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Create New Resume</h1>
        <p className="text-purple-100">
          Build an ATS-friendly resume with AI assistance
        </p>
        <div className="mt-4 flex items-center space-x-2">
          <FileText className="h-5 w-5 text-purple-100" />
          <span className="text-sm text-purple-100">
            Using template: <strong className="text-white">{templateName}</strong>
          </span>
          <button
            onClick={() => router.push('/dashboard/templates')}
            className="ml-4 px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors"
          >
            Change Template
          </button>
        </div>
      </div>

      {/* Resume Title */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Resume Title *
        </label>
        <input
          type="text"
          value={resumeTitle}
          onChange={(e) => setResumeTitle(e.target.value)}
          placeholder="e.g., Software Engineer Resume - Google"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
        />
      </div>

      {/* Personal Information */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-6">
          <User className="h-6 w-6 text-purple-600" />
          <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
            <input
              type="text"
              value={personalInfo.fullName}
              onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
            <input
              type="email"
              value={personalInfo.email}
              onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
            <input
              type="tel"
              value={personalInfo.phone}
              onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
            <input
              type="text"
              value={personalInfo.location}
              onChange={(e) => setPersonalInfo({ ...personalInfo, location: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn (Optional)</label>
            <input
              type="url"
              value={personalInfo.linkedin}
              onChange={(e) => setPersonalInfo({ ...personalInfo, linkedin: e.target.value })}
              placeholder="https://linkedin.com/in/..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Portfolio (Optional)</label>
            <input
              type="url"
              value={personalInfo.portfolio}
              onChange={(e) => setPersonalInfo({ ...personalInfo, portfolio: e.target.value })}
              placeholder="https://..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>
        </div>
      </div>

      {/* Professional Summary */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Briefcase className="h-6 w-6 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900">Professional Summary</h2>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleGenerateSummary}
            disabled={aiLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
          >
            {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>Generate with AI</span>
          </motion.button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <input
            type="text"
            value={jobRole}
            onChange={(e) => setJobRole(e.target.value)}
            placeholder="Job Role (e.g., Software Engineer)"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
          />
          <input
            type="text"
            value={yearsExperience}
            onChange={(e) => setYearsExperience(e.target.value)}
            placeholder="Years of Experience (e.g., 5 years)"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
          />
        </div>

        <RichTextEditor
          value={summary}
          onChange={setSummary}
          placeholder="Write a professional summary or use AI to generate one..."
          className="w-full"
        />
      </div>

      {/* Work Experience */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Briefcase className="h-6 w-6 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900">Work Experience</h2>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={addExperience}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Experience</span>
          </motion.button>
        </div>

        {experiences.map((exp, index) => (
          <div key={index} className="mb-6 p-4 border border-gray-200 rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-gray-900">Experience {index + 1}</h3>
              {experiences.length > 1 && (
                <button
                  onClick={() => removeExperience(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                value={exp.title}
                onChange={(e) => {
                  const updated = [...experiences];
                  updated[index].title = e.target.value;
                  setExperiences(updated);
                }}
                placeholder="Job Title"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="text"
                value={exp.company}
                onChange={(e) => {
                  const updated = [...experiences];
                  updated[index].company = e.target.value;
                  setExperiences(updated);
                }}
                placeholder="Company Name"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="text"
                value={exp.location}
                onChange={(e) => {
                  const updated = [...experiences];
                  updated[index].location = e.target.value;
                  setExperiences(updated);
                }}
                placeholder="Location"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="month"
                value={exp.startDate}
                onChange={(e) => {
                  const updated = [...experiences];
                  updated[index].startDate = e.target.value;
                  setExperiences(updated);
                }}
                placeholder="Start Date"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="month"
                value={exp.endDate}
                onChange={(e) => {
                  const updated = [...experiences];
                  updated[index].endDate = e.target.value;
                  setExperiences(updated);
                }}
                placeholder="End Date"
                disabled={exp.current}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent disabled:bg-gray-100"
              />
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={exp.current}
                  onChange={(e) => {
                    const updated = [...experiences];
                    updated[index].current = e.target.checked;
                    if (e.target.checked) updated[index].endDate = '';
                    setExperiences(updated);
                  }}
                  className="rounded text-purple-600 focus:ring-purple-600"
                />
                <span className="text-sm text-gray-700">Currently working here</span>
              </label>
            </div>

            <div className="relative">
              <RichTextEditor
                value={exp.description}
                onChange={(value) => {
                  const updated = [...experiences];
                  updated[index].description = value;
                  setExperiences(updated);
                }}
                placeholder="Describe your responsibilities and achievements..."
                className="w-full"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleImproveDescription(index)}
                disabled={aiLoading}
                className="absolute bottom-3 right-3 flex items-center space-x-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm disabled:opacity-50"
              >
                {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                <span>Improve</span>
              </motion.button>
            </div>
          </div>
        ))}
      </div>

      {/* Education */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <GraduationCap className="h-6 w-6 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900">Education</h2>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={addEducation}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Education</span>
          </motion.button>
        </div>

        {education.map((edu, index) => (
          <div key={index} className="mb-4 p-4 border border-gray-200 rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-gray-900">Education {index + 1}</h3>
              {education.length > 1 && (
                <button
                  onClick={() => removeEducation(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                value={edu.degree}
                onChange={(e) => {
                  const updated = [...education];
                  updated[index].degree = e.target.value;
                  setEducation(updated);
                }}
                placeholder="Degree (e.g., Bachelor of Science in Computer Science)"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="text"
                value={edu.school}
                onChange={(e) => {
                  const updated = [...education];
                  updated[index].school = e.target.value;
                  setEducation(updated);
                }}
                placeholder="School/University Name"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="text"
                value={edu.location}
                onChange={(e) => {
                  const updated = [...education];
                  updated[index].location = e.target.value;
                  setEducation(updated);
                }}
                placeholder="Location"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="month"
                value={edu.graduationDate}
                onChange={(e) => {
                  const updated = [...education];
                  updated[index].graduationDate = e.target.value;
                  setEducation(updated);
                }}
                placeholder="Graduation Date"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="text"
                value={edu.gpa || ''}
                onChange={(e) => {
                  const updated = [...education];
                  updated[index].gpa = e.target.value;
                  setEducation(updated);
                }}
                placeholder="GPA (Optional)"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Skills */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Award className="h-6 w-6 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900">Skills</h2>
          </div>
          <div className="flex space-x-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSuggestSkills}
              disabled={aiLoading}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
            >
              {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span>Suggest Skills</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={addSkill}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add Skill</span>
            </motion.button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {skills.map((skill, index) => (
            <div key={index} className="flex items-center space-x-2">
              <input
                type="text"
                value={skill}
                onChange={(e) => {
                  const updated = [...skills];
                  updated[index] = e.target.value;
                  setSkills(updated);
                }}
                placeholder="Skill name"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              {skills.length > 1 && (
                <button
                  onClick={() => removeSkill(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Certifications */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Award className="h-6 w-6 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900">Certifications (Optional)</h2>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={addCertification}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Certification</span>
          </motion.button>
        </div>

        {certifications.map((cert, index) => (
          <div key={index} className="mb-4 p-4 border border-gray-200 rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-gray-900">Certification {index + 1}</h3>
              <button
                onClick={() => removeCertification(index)}
                className="text-red-600 hover:text-red-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                value={cert.name}
                onChange={(e) => {
                  const updated = [...certifications];
                  updated[index].name = e.target.value;
                  setCertifications(updated);
                }}
                placeholder="Certification Name"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="text"
                value={cert.issuer}
                onChange={(e) => {
                  const updated = [...certifications];
                  updated[index].issuer = e.target.value;
                  setCertifications(updated);
                }}
                placeholder="Issuing Organization"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="month"
                value={cert.date}
                onChange={(e) => {
                  const updated = [...certifications];
                  updated[index].date = e.target.value;
                  setCertifications(updated);
                }}
                placeholder="Date Obtained"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-4 sticky bottom-0 bg-white p-4 border-t border-gray-200 rounded-lg shadow-lg">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push('/dashboard/resumes')}
          className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSaveResume}
          disabled={loading}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-orange-500 text-white rounded-lg hover:from-purple-700 hover:to-orange-600 transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
          <span>Save Resume</span>
        </motion.button>
      </div>
    </div>
  );
}

