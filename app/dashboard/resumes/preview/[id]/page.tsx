'use client';

import { use, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Download, Edit, ArrowLeft, Loader2, Share2, FileText, Image, File, ChevronDown } from 'lucide-react';
import axios from '@/lib/axios';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export default function PreviewResumePage({ params }: RouteParams) {
  const { id } = use(params);
  const router = useRouter();
  const resumeRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [resume, setResume] = useState<any>(null);

  useEffect(() => {
    fetchResume();
  }, [id]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showDropdown && !(event.target as Element).closest('.download-dropdown')) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const fetchResume = async () => {
    try {
      const response = await axios.get(`/api/resumes/${id}`);
      setResume(response.data.resume);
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

  const handleDownloadPDF = async () => {
    if (!resumeRef.current) return;

    setDownloading(true);
    setDownloadFormat('pdf');
    try {
      // Create a completely clean version for PDF generation
      const cleanResumeHTML = createCleanResumeHTML();
      
      // Create a temporary container
      const tempContainer = document.createElement('div');
      tempContainer.innerHTML = cleanResumeHTML;
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '-9999px';
      tempContainer.style.width = '210mm';
      tempContainer.style.backgroundColor = '#ffffff';
      document.body.appendChild(tempContainer);

      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        allowTaint: true,
        foreignObjectRendering: false,
        width: 794, // A4 width in pixels at 96 DPI
        height: 1123 // A4 height in pixels at 96 DPI
      });

      // Remove temporary container
      document.body.removeChild(tempContainer);

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 0;

      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`${resume.title.replace(/\s+/g, '_')}.pdf`);
      toast.success('Resume downloaded successfully!');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to download PDF');
    } finally {
      setDownloading(false);
      setDownloadFormat(null);
      setShowDropdown(false);
    }
  };

  const createCleanResumeHTML = () => {
    const { content } = resume;
    
    // Helper function to clean markdown formatting
    const cleanText = (text: string) => {
      if (!text) return '';
      return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Convert **text** to <strong>text</strong>
        .replace(/\*(.*?)\*/g, '<em>$1</em>') // Convert *text* to <em>text</em>
        .replace(/\n/g, '<br>'); // Convert line breaks
    };
    
    return `
      <div style="
        font-family: 'Times New Roman', serif;
        max-width: 210mm;
        margin: 0 auto;
        padding: 25mm 20mm;
        background-color: #ffffff;
        color: #000000;
        line-height: 1.2;
        font-size: 11pt;
      ">
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 25px;">
          <h1 style="font-size: 18pt; font-weight: bold; color: #000000; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 1px;">
            ${content.personalInfo.fullName}
          </h1>
          <div style="font-size: 10pt; color: #000000; margin: 0;">
            ${content.personalInfo.email} | ${content.personalInfo.phone} | ${content.personalInfo.location}
            ${content.personalInfo.linkedin ? ` | ${content.personalInfo.linkedin}` : ''}
            ${content.personalInfo.portfolio ? ` | ${content.personalInfo.portfolio}` : ''}
          </div>
        </div>

        ${content.summary ? `
        <!-- Professional Summary -->
        <div style="margin-bottom: 20px;">
          <h2 style="font-size: 12pt; font-weight: bold; color: #000000; margin: 0 0 8px 0; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2px;">
            Professional Summary
          </h2>
          <p style="color: #000000; margin: 0; text-align: justify;">${content.summary}</p>
        </div>
        ` : ''}

        ${content.experience && content.experience.length > 0 ? `
        <!-- Work Experience -->
        <div style="margin-bottom: 20px;">
          <h2 style="font-size: 12pt; font-weight: bold; color: #000000; margin: 0 0 12px 0; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2px;">
            Work Experience
          </h2>
          ${content.experience.map((exp: any) => `
            <div style="margin-bottom: 15px;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
                <div>
                  <h3 style="font-weight: bold; color: #000000; margin: 0; font-size: 11pt;">${exp.title}</h3>
                  <p style="color: #000000; margin: 0; font-size: 10pt; font-style: italic;">${exp.company}${exp.location ? `, ${exp.location}` : ''}</p>
                </div>
                <div style="text-align: right; font-size: 10pt; color: #000000; font-weight: bold;">
                  ${exp.startDate} - ${exp.current ? 'Present' : exp.endDate}
                </div>
              </div>
              <div style="color: #000000; font-size: 10pt; margin: 0; text-align: justify;">
                ${exp.description}
              </div>
            </div>
          `).join('')}
        </div>
        ` : ''}

        ${content.education && content.education.length > 0 ? `
        <!-- Education -->
        <div style="margin-bottom: 20px;">
          <h2 style="font-size: 12pt; font-weight: bold; color: #000000; margin: 0 0 12px 0; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2px;">
            Education
          </h2>
          ${content.education.map((edu: any) => `
            <div style="margin-bottom: 10px;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div>
                  <h3 style="font-weight: bold; color: #000000; margin: 0; font-size: 11pt;">${edu.degree}</h3>
                  <p style="color: #000000; margin: 0; font-size: 10pt; font-style: italic;">${edu.school}${edu.location ? `, ${edu.location}` : ''}</p>
                </div>
                <div style="text-align: right; font-size: 10pt; color: #000000; font-weight: bold;">
                  ${edu.graduationDate}
                  ${edu.gpa ? `<br>GPA: ${edu.gpa}` : ''}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
        ` : ''}

        ${content.skills && content.skills.length > 0 ? `
        <!-- Skills -->
        <div style="margin-bottom: 20px;">
          <h2 style="font-size: 12pt; font-weight: bold; color: #000000; margin: 0 0 12px 0; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2px;">
            Skills
          </h2>
          <div style="color: #000000; font-size: 10pt; margin: 0;">
            ${content.skills.join(' • ')}
          </div>
        </div>
        ` : ''}

        ${content.certifications && content.certifications.length > 0 ? `
        <!-- Certifications -->
        <div style="margin-bottom: 20px;">
          <h2 style="font-size: 12pt; font-weight: bold; color: #000000; margin: 0 0 12px 0; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2px;">
            Certifications
          </h2>
          ${content.certifications.map((cert: any) => `
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
              <div>
                <h3 style="font-weight: bold; color: #000000; margin: 0; font-size: 11pt;">${cert.name}</h3>
                <p style="color: #000000; margin: 0; font-size: 10pt; font-style: italic;">${cert.issuer}</p>
              </div>
              <div style="font-size: 10pt; color: #000000; font-weight: bold;">${cert.date}</div>
            </div>
          `).join('')}
        </div>
        ` : ''}
      </div>
    `;
  };

  const handleDownloadImage = async () => {
    if (!resumeRef.current) return;

    setDownloading(true);
    setDownloadFormat('image');
    try {
      // Use the same clean HTML approach for image generation
      const cleanResumeHTML = createCleanResumeHTML();
      
      // Create a temporary container
      const tempContainer = document.createElement('div');
      tempContainer.innerHTML = cleanResumeHTML;
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '-9999px';
      tempContainer.style.width = '210mm';
      tempContainer.style.backgroundColor = '#ffffff';
      document.body.appendChild(tempContainer);

      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        allowTaint: true,
        foreignObjectRendering: false,
        width: 794, // A4 width in pixels at 96 DPI
        height: 1123 // A4 height in pixels at 96 DPI
      });

      // Remove temporary container
      document.body.removeChild(tempContainer);

      const link = document.createElement('a');
      link.download = `${resume.title.replace(/\s+/g, '_')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success('Resume image downloaded successfully!');
    } catch (error) {
      console.error('Error downloading image:', error);
      toast.error('Failed to download image');
    } finally {
      setDownloading(false);
      setDownloadFormat(null);
      setShowDropdown(false);
    }
  };

  const handleDownloadHTML = async () => {
    if (!resumeRef.current) return;

    setDownloading(true);
    setDownloadFormat('html');
    try {
      const htmlContent = resumeRef.current.outerHTML;
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const link = document.createElement('a');
      link.download = `${resume.title.replace(/\s+/g, '_')}.html`;
      link.href = URL.createObjectURL(blob);
      link.click();
      URL.revokeObjectURL(link.href);
      toast.success('Resume HTML downloaded successfully!');
    } catch (error) {
      console.error('Error downloading HTML:', error);
      toast.error('Failed to download HTML');
    } finally {
      setDownloading(false);
      setDownloadFormat(null);
      setShowDropdown(false);
    }
  };

  const handleDownloadTXT = async () => {
    if (!resumeRef.current) return;

    setDownloading(true);
    setDownloadFormat('txt');
    try {
      const textContent = resumeRef.current.innerText;
      const blob = new Blob([textContent], { type: 'text/plain' });
      const link = document.createElement('a');
      link.download = `${resume.title.replace(/\s+/g, '_')}.txt`;
      link.href = URL.createObjectURL(blob);
      link.click();
      URL.revokeObjectURL(link.href);
      toast.success('Resume text downloaded successfully!');
    } catch (error) {
      console.error('Error downloading text:', error);
      toast.error('Failed to download text');
    } finally {
      setDownloading(false);
      setDownloadFormat(null);
      setShowDropdown(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  const { content } = resume;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-10">
      {/* Header Actions */}
      <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <button
          onClick={() => router.push('/dashboard/resumes')}
          className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Resumes</span>
        </button>

        <div className="flex items-center space-x-3">
          <div className="text-right mr-4">
            <p className="text-sm text-gray-600">ATS Score</p>
            <p className={`text-xl font-bold ${resume.atsScore >= 80 ? 'text-green-600' : resume.atsScore >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
              {resume.atsScore}%
            </p>
          </div>

          <button
            onClick={() => router.push(`/dashboard/resumes/edit/${id}`)}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <Edit className="h-4 w-4" />
            <span>Edit</span>
          </button>

          {/* Download Dropdown */}
          <div className="relative download-dropdown">
            <button
              disabled={downloading}
              onClick={() => !downloading && setShowDropdown(!showDropdown)}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-orange-500 text-white rounded-lg hover:from-purple-700 hover:to-orange-600 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              <span>
                {downloading 
                  ? `Downloading ${downloadFormat?.toUpperCase()}...` 
                  : 'Download'
                }
              </span>
              {!downloading && (
                <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} />
              )}
            </button>

            {showDropdown && !downloading && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <FileText className="h-4 w-4 mr-3 text-red-600" />
                  Download as PDF
                </button>
                <button
                  onClick={handleDownloadImage}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <Image className="h-4 w-4 mr-3 text-blue-600" />
                  Download as Image (PNG)
                </button>
                <button
                  onClick={handleDownloadHTML}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <File className="h-4 w-4 mr-3 text-green-600" />
                  Download as HTML
                </button>
                <button
                  onClick={handleDownloadTXT}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <FileText className="h-4 w-4 mr-3 text-gray-600" />
                  Download as Text
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Resume Preview */}
      <div className="bg-gray-100 p-8 rounded-xl">
        <div
          ref={resumeRef}
          className="bg-white max-w-[210mm] mx-auto p-12 shadow-lg"
          style={{ minHeight: '297mm' }}
        >
          {/* Header */}
          <div className="border-b-2 border-gray-800 pb-6 mb-6">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {content.personalInfo.fullName}
            </h1>
            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              <span>{content.personalInfo.email}</span>
              <span>•</span>
              <span>{content.personalInfo.phone}</span>
              <span>•</span>
              <span>{content.personalInfo.location}</span>
              {content.personalInfo.linkedin && (
                <>
                  <span>•</span>
                  <span className="text-blue-600">{content.personalInfo.linkedin}</span>
                </>
              )}
              {content.personalInfo.portfolio && (
                <>
                  <span>•</span>
                  <span className="text-blue-600">{content.personalInfo.portfolio}</span>
                </>
              )}
            </div>
          </div>

          {/* Professional Summary */}
          {content.summary && (
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-3 uppercase border-b border-gray-300 pb-1">
                Professional Summary
              </h2>
              <div className="text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: content.summary }} />
            </div>
          )}

          {/* Work Experience */}
          {content.experience && content.experience.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-3 uppercase border-b border-gray-300 pb-1">
                Work Experience
              </h2>
              <div className="space-y-4">
                {content.experience.map((exp: any, index: number) => (
                  <div key={index}>
                    <div className="flex justify-between items-start mb-1">
                      <div>
                        <h3 className="font-bold text-gray-900">{exp.title}</h3>
                        <p className="text-gray-700">{exp.company} - {exp.location}</p>
                      </div>
                      <div className="text-right text-sm text-gray-600">
                        {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                      </div>
                    </div>
                    <div className="text-gray-700 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: exp.description }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {content.education && content.education.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-3 uppercase border-b border-gray-300 pb-1">
                Education
              </h2>
              <div className="space-y-3">
                {content.education.map((edu: any, index: number) => (
                  <div key={index}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-gray-900">{edu.degree}</h3>
                        <p className="text-gray-700">{edu.school} - {edu.location}</p>
                      </div>
                      <div className="text-right text-sm text-gray-600">
                        {edu.graduationDate}
                        {edu.gpa && <span className="block">GPA: {edu.gpa}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          {content.skills && content.skills.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-3 uppercase border-b border-gray-300 pb-1">
                Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {content.skills.map((skill: string, index: number) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium border border-gray-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {content.certifications && content.certifications.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-3 uppercase border-b border-gray-300 pb-1">
                Certifications
              </h2>
              <div className="space-y-2">
                {content.certifications.map((cert: any, index: number) => (
                  <div key={index} className="flex justify-between">
                    <div>
                      <h3 className="font-bold text-gray-900">{cert.name}</h3>
                      <p className="text-gray-700 text-sm">{cert.issuer}</p>
                    </div>
                    <div className="text-sm text-gray-600">{cert.date}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tips Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-semibold text-blue-900 mb-2">ATS Optimization Tips</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Use standard section headings (Work Experience, Education, Skills)</li>
          <li>• Include relevant keywords from the job description</li>
          <li>• Use simple, clean formatting without graphics or tables</li>
          <li>• Quantify achievements with numbers and percentages</li>
          <li>• Use standard fonts like Arial, Calibri, or Times New Roman</li>
        </ul>
      </div>
    </div>
  );
}

