import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI: GoogleGenerativeAI | null = null;

function getGeminiClient() {
  if (!genAI) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not defined in environment variables');
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
}

function getGeminiModel() {
  return getGeminiClient().getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
}

export async function generateResumeContent(prompt: string): Promise<string> {
  try {
    const geminiModel = getGeminiModel();
    const result = await geminiModel.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    return text;
  } catch (error: any) {
    console.error('Error generating content with Gemini:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    throw new Error(`Failed to generate content: ${error.message}`);
  }
}

export async function calculateATSScore(resumeData: any): Promise<{ score: number; feedback: string[] }> {
  const prompt = `
You are an ATS (Applicant Tracking System) expert. Analyze the following resume and provide an ATS compatibility score (0-100) and specific feedback.

Resume Data:
${JSON.stringify(resumeData, null, 2)}

Evaluate based on:
1. Keyword optimization (industry-specific terms, skills)
2. Clear section headers and formatting
3. Quantifiable achievements and metrics
4. Action verbs usage
5. No graphics, tables, or complex formatting
6. Proper use of relevant skills
7. Clear job titles and dates
8. Education details
9. Contact information completeness
10. Overall readability and structure

Respond in this exact JSON format:
{
  "score": <number between 0-100>,
  "feedback": [
    "<specific improvement suggestion 1>",
    "<specific improvement suggestion 2>",
    ...
  ]
}`;

  try {
    const geminiModel = getGeminiModel();
    const result = await geminiModel.generateContent(prompt);
    const response = result.response.text();

    // Extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid response format from AI');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      score: Math.min(100, Math.max(0, parsed.score)),
      feedback: parsed.feedback || []
    };
  } catch (error) {
    console.error('Error calculating ATS score:', error);
    return {
      score: 0,
      feedback: ['Unable to calculate ATS score. Please try again.']
    };
  }
}

export async function improveResumeSection(
  sectionType: string,
  currentContent: string,
  jobRole?: string
): Promise<string> {
  const prompt = `
You are a professional resume writer specializing in ATS-friendly resumes.

Task: Improve the following ${sectionType} section for a ${jobRole || 'professional'} resume.

Current Content:
${currentContent}

Requirements:
1. Make it ATS-friendly (clear, scannable, keyword-rich)
2. Use strong action verbs
3. Include quantifiable achievements where possible
4. Keep it concise and impactful
5. Follow industry best practices
6. Ensure proper formatting for ATS parsing
7. Format the output as HTML with proper tags:
   - Use <strong> for bold text
   - Use <em> for italic text
   - Use <ul> and <li> for bullet points
   - Use <ol> and <li> for numbered lists
   - Use <br> for line breaks

Provide ONLY the improved content in HTML format without explanations or metadata.
`;

  try {
    const geminiModel = getGeminiModel();
    const result = await geminiModel.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error('Error improving resume section:', error);
    throw new Error('Failed to improve content');
  }
}

export async function generateProfessionalSummary(
  jobRole: string,
  experience: string,
  skills: string[]
): Promise<string> {
  const prompt = `
Create a professional, ATS-friendly resume summary for:
- Job Role: ${jobRole}
- Years of Experience: ${experience}
- Key Skills: ${skills.join(', ')}

Requirements:
1. 3-4 sentences maximum
2. Include key skills and achievements
3. Use industry-specific keywords
4. Make it ATS-friendly
5. Focus on value proposition
6. Use strong action words
7. Format the output as HTML with proper tags:
   - Use <strong> for bold text
   - Use <em> for italic text
   - Use <br> for line breaks

Provide ONLY the summary text in HTML format without any additional formatting or explanations.
`;

  try {
    const geminiModel = getGeminiModel();
    const result = await geminiModel.generateContent(prompt);
    const text = result.response.text().trim();
    return text;
  } catch (error: any) {
    console.error('Error generating summary:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    throw new Error(`Failed to generate summary: ${error.message}`);
  }
}

export async function suggestSkills(jobRole: string, currentSkills: string[]): Promise<string[]> {
  const prompt = `
Based on the job role "${jobRole}" and current skills: ${currentSkills.join(', ')}

Suggest 10-15 additional relevant skills that would be valuable for this role and improve ATS matching.

Focus on:
1. Technical skills
2. Soft skills
3. Industry-standard tools and technologies
4. Certifications commonly sought

Respond with a JSON array of skills only:
["skill1", "skill2", "skill3", ...]
`;

  try {
    const geminiModel = getGeminiModel();
    const result = await geminiModel.generateContent(prompt);
    const response = result.response.text();

    // Extract JSON array from response
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return [];
    }

    const skills = JSON.parse(jsonMatch[0]);
    return skills.filter((skill: string) => !currentSkills.includes(skill));
  } catch (error) {
    console.error('Error suggesting skills:', error);
    return [];
  }
}

