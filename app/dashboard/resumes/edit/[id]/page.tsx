'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  User, Briefcase, GraduationCap, Award, Sparkles, Save, Loader2, Plus, X
} from 'lucide-react';
import axios from '@/lib/axios';
import toast from 'react-hot-toast';
import RichTextEditor from '@/app/components/RichTextEditor';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export default function EditResumePage({ params }: RouteParams) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  
  const [resumeData, setResumeData] = useState<any>(null);
  const [resumeTitle, setResumeTitle] = useState('');
  const [template, setTemplate] = useState('modern');
  const [personalInfo, setPersonalInfo] = useState<any>({});
  const [summary, setSummary] = useState('');
  const [experiences, setExperiences] = useState<any[]>([]);
  const [education, setEducation] = useState<any[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [certifications, setCertifications] = useState<any[]>([]);
  const [atsScore, setAtsScore] = useState(0);

  useEffect(() => {
    fetchResume();
  }, [id]);

  const fetchResume = async () => {
    try {
      const response = await axios.get(`/api/resumes/${id}`);
      const resume = response.data.resume;
      
      setResumeData(resume);
      setResumeTitle(resume.title);
      setTemplate(resume.template);
      setPersonalInfo(resume.content.personalInfo);
      setSummary(resume.content.summary || '');
      setExperiences(resume.content.experience || []);
      setEducation(resume.content.education || []);
      setSkills(resume.content.skills || []);
      setCertifications(resume.content.certifications || []);
      setAtsScore(resume.atsScore || 0);
    } catch (error: any) {
      console.error('Error fetching resume:', error);
      toast.error('Failed to load resume');
      if (error.response?.status === 401) {
        router.push('/login');
      } else {
        router.push('/dashboard/resumes');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCalculateATSScore = async () => {
    setCalculating(true);
    try {
      const response = await axios.post('/api/ai/ats-score', {
        resumeData: {
          personalInfo,
          summary,
          experience: experiences,
          education,
          skills,
          certifications
        }
      });
      setAtsScore(response.data.score);
      toast.success(`ATS Score: ${response.data.score}%`);
      if (response.data.feedback && response.data.feedback.length > 0) {
        response.data.feedback.slice(0, 3).forEach((feedback: string) => {
          toast(feedback, { icon: '💡', duration: 4000 });
        });
      }
    } catch (error: any) {
      console.error('Error calculating ATS score:', error);
      toast.error('Failed to calculate ATS score');
    } finally {
      setCalculating(false);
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
      toast.error('Failed to improve description');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveResume = async () => {
    if (!resumeTitle.trim()) {
      toast.error('Please enter a resume title');
      return;
    }

    setSaving(true);
    try {
      const updatedData = {
        title: resumeTitle,
        template,
        content: {
          personalInfo,
          summary,
          experience: experiences.filter(exp => exp.title && exp.company),
          education: education.filter(edu => edu.degree && edu.school),
          skills: skills.filter(s => s.trim()),
          certifications: certifications.filter(cert => cert.name && cert.issuer)
        },
        atsScore
      };

      await axios.put(`/api/resumes/${id}`, updatedData);
      toast.success('Resume updated successfully!');
      router.push('/dashboard/resumes');
    } catch (error: any) {
      console.error('Error saving resume:', error);
      toast.error(error.response?.data?.error || 'Failed to save resume');
    } finally {
      setSaving(false);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-orange-500 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Edit Resume</h1>
            <p className="text-purple-100">
              Update your ATS-friendly resume with AI assistance
            </p>
          </div>
          <div className="text-center bg-white/20 rounded-lg px-6 py-3 backdrop-blur-sm">
            <p className="text-sm text-purple-100">Current ATS Score</p>
            <p className="text-3xl font-bold">{atsScore}%</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCalculateATSScore}
              disabled={calculating}
              className="mt-2 text-xs bg-white text-purple-600 px-3 py-1 rounded-full font-semibold hover:bg-purple-50 transition-colors disabled:opacity-50"
            >
              {calculating ? 'Calculating...' : 'Recalculate'}
            </motion.button>
          </div>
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
              value={personalInfo.fullName || ''}
              onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
            <input
              type="email"
              value={personalInfo.email || ''}
              onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
            <input
              type="tel"
              value={personalInfo.phone || ''}
              onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
            <input
              type="text"
              value={personalInfo.location || ''}
              onChange={(e) => setPersonalInfo({ ...personalInfo, location: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn</label>
            <input
              type="url"
              value={personalInfo.linkedin || ''}
              onChange={(e) => setPersonalInfo({ ...personalInfo, linkedin: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Portfolio</label>
            <input
              type="url"
              value={personalInfo.portfolio || ''}
              onChange={(e) => setPersonalInfo({ ...personalInfo, portfolio: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>
        </div>
      </div>

      {/* Professional Summary */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-6">
          <Briefcase className="h-6 w-6 text-purple-600" />
          <h2 className="text-xl font-semibold text-gray-900">Professional Summary</h2>
        </div>
        <RichTextEditor
          value={summary}
          onChange={setSummary}
          placeholder="Write a professional summary..."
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
            <span>Add</span>
          </motion.button>
        </div>

        {experiences.map((exp, index) => (
          <div key={index} className="mb-6 p-4 border border-gray-200 rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-gray-900">Experience {index + 1}</h3>
              {experiences.length > 0 && (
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
                value={exp.title || ''}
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
                value={exp.company || ''}
                onChange={(e) => {
                  const updated = [...experiences];
                  updated[index].company = e.target.value;
                  setExperiences(updated);
                }}
                placeholder="Company"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="text"
                value={exp.location || ''}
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
                value={exp.startDate || ''}
                onChange={(e) => {
                  const updated = [...experiences];
                  updated[index].startDate = e.target.value;
                  setExperiences(updated);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="month"
                value={exp.endDate || ''}
                onChange={(e) => {
                  const updated = [...experiences];
                  updated[index].endDate = e.target.value;
                  setExperiences(updated);
                }}
                disabled={exp.current}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent disabled:bg-gray-100"
              />
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={exp.current || false}
                  onChange={(e) => {
                    const updated = [...experiences];
                    updated[index].current = e.target.checked;
                    if (e.target.checked) updated[index].endDate = '';
                    setExperiences(updated);
                  }}
                  className="rounded text-purple-600 focus:ring-purple-600"
                />
                <span className="text-sm text-gray-700">Currently working</span>
              </label>
            </div>

            <div className="relative">
              <RichTextEditor
                value={exp.description || ''}
                onChange={(value) => {
                  const updated = [...experiences];
                  updated[index].description = value;
                  setExperiences(updated);
                }}
                placeholder="Describe responsibilities and achievements..."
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
            <span>Add</span>
          </motion.button>
        </div>

        {education.map((edu, index) => (
          <div key={index} className="mb-4 p-4 border border-gray-200 rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-gray-900">Education {index + 1}</h3>
              {education.length > 0 && (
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
                value={edu.degree || ''}
                onChange={(e) => {
                  const updated = [...education];
                  updated[index].degree = e.target.value;
                  setEducation(updated);
                }}
                placeholder="Degree"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="text"
                value={edu.school || ''}
                onChange={(e) => {
                  const updated = [...education];
                  updated[index].school = e.target.value;
                  setEducation(updated);
                }}
                placeholder="School"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <input
                type="text"
                value={edu.location || ''}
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
                value={edu.graduationDate || ''}
                onChange={(e) => {
                  const updated = [...education];
                  updated[index].graduationDate = e.target.value;
                  setEducation(updated);
                }}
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
                placeholder="Skill"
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
          disabled={saving}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-orange-500 text-white rounded-lg hover:from-purple-700 hover:to-orange-600 transition-colors disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
          <span>Save Changes</span>
        </motion.button>
      </div>
    </div>
  );
}

