# AI Resume Builder 🚀

A modern, professional resume builder powered by Google Gemini AI that creates ATS-friendly resumes with intelligent suggestions and scoring.

## ✨ Features

- **🤖 AI-Powered Resume Generation**: Use Google Gemini 2.0 Flash to generate professional summaries, improve descriptions, and suggest relevant skills
- **📊 ATS Score Calculation**: Real-time ATS compatibility scoring with actionable feedback
- **📝 Smart Resume Builder**: Step-by-step resume creation with AI assistance
- **🎨 Multiple Templates**: Choose from 6+ ATS-optimized templates
- **💾 Resume Management**: Create, edit, preview, and download resumes as PDF
- **📈 Dashboard Analytics**: Track your resumes, ATS scores, and activity
- **🔐 Secure Authentication**: JWT-based authentication with HTTP-only cookies
- **💳 Payment Integration**: Stripe integration for premium plans
- **📱 Responsive Design**: Beautiful UI built with Tailwind CSS and Framer Motion

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **Framer Motion** - Smooth animations
- **Axios** - HTTP client
- **React Hook Form** - Form management
- **Zod** - Schema validation

### Backend
- **Next.js API Routes** - Serverless API
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### AI & Tools
- **Google Gemini 2.0 Flash** - AI content generation
- **jsPDF & html2canvas** - PDF generation
- **Stripe** - Payment processing

## 📋 Prerequisites

- Node.js 18+ and pnpm
- MongoDB database (local or Atlas)
- Google Gemini API key
- Stripe account (for payments)

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd ai_resume_builder
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Set up environment variables

Create a `.env.local` file in the root directory:

```env
# MongoDB
MONGODB_URI=your_mongodb_connection_string

# JWT Secret (generate a secure random string)
JWT_SECRET=your_jwt_secret_key_here

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key_here

# Stripe (optional, for payments)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Get Your API Keys

#### Google Gemini API Key:
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy and paste it into your `.env.local` file

#### MongoDB:
1. Use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier available)
2. Create a cluster and get your connection string
3. Replace `<password>` with your database password

#### Stripe (Optional):
1. Go to [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
2. Get your publishable and secret keys
3. For webhooks, use Stripe CLI or webhook endpoint

### 5. Run the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
ai_resume_builder/
├── app/
│   ├── (auth)/              # Auth pages (login, register)
│   ├── api/                 # API routes
│   │   ├── auth/           # Authentication endpoints
│   │   ├── resumes/        # Resume CRUD operations
│   │   ├── ai/             # AI generation endpoints
│   │   ├── dashboard/      # Dashboard stats
│   │   └── stripe/         # Payment processing
│   ├── components/         # Reusable components
│   ├── dashboard/          # Dashboard pages
│   │   ├── resumes/       # Resume management
│   │   └── templates/     # Template selection
│   ├── providers/          # Context providers
│   └── store/             # Redux store
├── lib/
│   ├── mongodb.ts         # Database connection
│   └── gemini.ts          # AI integration
├── models/
│   ├── User.ts            # User model
│   └── Resume.ts          # Resume model
└── middleware.ts          # Auth middleware
```

## 🎯 Key Features Explained

### AI-Powered Features

1. **Professional Summary Generation**
   - Input: Job role, experience, skills
   - Output: ATS-optimized professional summary

2. **Resume Description Improvement**
   - Enhances work experience descriptions
   - Adds action verbs and quantifiable achievements

3. **Skill Suggestions**
   - Suggests relevant skills based on job role
   - Industry-specific recommendations

4. **ATS Score Calculation**
   - Analyzes resume for ATS compatibility
   - Provides specific improvement feedback

### Resume Management

- Create unlimited resumes (based on plan)
- Edit existing resumes with AI assistance
- Preview resumes before downloading
- Download as PDF with professional formatting
- Track ATS scores and improvements

### Templates

All templates are ATS-optimized with:
- Single column layout
- Standard section headers
- Clean, scannable formatting
- No graphics or complex tables
- Professional fonts

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/verify` - Verify user session

### Resumes
- `GET /api/resumes` - Get all user resumes
- `POST /api/resumes` - Create new resume
- `GET /api/resumes/[id]` - Get specific resume
- `PUT /api/resumes/[id]` - Update resume
- `DELETE /api/resumes/[id]` - Delete resume

### AI Features
- `POST /api/ai/generate-content` - Generate AI content
- `POST /api/ai/ats-score` - Calculate ATS score

### Dashboard
- `GET /api/dashboard/stats` - Get user statistics

## 🔒 Authentication Flow

1. User registers/logs in
2. JWT token is generated and stored in HTTP-only cookie
3. Token is automatically sent with each request
4. Protected routes verify token before allowing access
5. Logout clears the authentication cookie

## 📊 Database Schema

### User Model
```typescript
{
  name: string
  email: string (unique)
  password: string (hashed)
  plan: 'free' | 'professional' | 'enterprise'
  isActive: boolean
  resumes: ObjectId[]
  createdAt: Date
  updatedAt: Date
}
```

### Resume Model
```typescript
{
  userId: ObjectId
  title: string
  template: string
  content: {
    personalInfo: { ... }
    summary: string
    experience: [...]
    education: [...]
    skills: string[]
    certifications: [...]
  }
  atsScore: number (0-100)
  isPublic: boolean
  createdAt: Date
  updatedAt: Date
}
```

## 🎨 Customization

### Adding New Templates

1. Add template to `app/dashboard/templates/page.tsx`
2. Create template layout in preview/PDF generation
3. Update template selection logic

### Modifying AI Prompts

Edit prompts in `lib/gemini.ts`:
- `generateProfessionalSummary()`
- `improveResumeSection()`
- `calculateATSScore()`
- `suggestSkills()`

## 🐛 Troubleshooting

### Common Issues

1. **401 Unauthorized Error**
   - Make sure you're logged in
   - Check if JWT_SECRET is set in `.env.local`
   - Clear cookies and login again

2. **AI Generation Fails**
   - Verify GEMINI_API_KEY is correct
   - Check API quota limits
   - Ensure you have internet connection

3. **Database Connection Error**
   - Verify MONGODB_URI is correct
   - Check MongoDB Atlas whitelist IP settings
   - Ensure database user has proper permissions

4. **PDF Download Not Working**
   - Check browser console for errors
   - Ensure resume preview renders correctly
   - Try a different browser

## 📝 TODO / Future Enhancements

- [ ] Add more resume templates
- [ ] Implement resume sharing feature
- [ ] Add cover letter generation
- [ ] Multi-language support
- [ ] Resume version history
- [ ] Job application tracking
- [ ] Email resume directly to employers
- [ ] Integration with job boards

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Google Gemini AI for powerful content generation
- Next.js team for the amazing framework
- MongoDB for reliable database
- Stripe for payment processing
- All contributors and users

## 📞 Support

For support, email support@airesume.com or open an issue on GitHub.

---

Built with ❤️ using Next.js and Google Gemini AI
