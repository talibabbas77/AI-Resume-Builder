# Template System Documentation

## Overview

The AI Resume Builder now features a comprehensive template system with tiered access control. Users can choose from various professionally designed, ATS-optimized resume templates based on their subscription level.

## Template Tiers

### Free Tier
- **Access**: 3 basic templates
- **Templates**:
  - Modern Professional
  - Classic
  - Minimal

### Standard Tier ($29/month)
- **Access**: All Free templates + 3 Standard templates
- **Additional Templates**:
  - Professional Plus
  - Technical Pro
  - Creative Professional

### Premium Tier ($49/month)
- **Access**: All templates (10 total)
- **Additional Templates**:
  - Executive Leadership
  - Elite Professional
  - Tech Executive
  - International Executive

## Features

### 1. Template Access Control
- Templates are automatically filtered based on user subscription
- Locked templates show upgrade prompts
- Seamless upgrade flow through Stripe integration

### 2. Template Preview
- Preview any template before selection
- View template features and ATS scores
- See recommended use cases

### 3. Upgrade System
- Modal prompts for locked templates
- Direct links to billing page
- Clear pricing and feature comparison
- 30-day money-back guarantee

### 4. Billing Management
- View current subscription
- Upgrade/downgrade options
- Secure Stripe payment processing
- FAQ section for common questions

## API Endpoints

### GET /api/templates
Fetches all templates with access control

**Response:**
```json
{
  "success": true,
  "templates": [
    {
      "id": "modern",
      "name": "Modern Professional",
      "description": "...",
      "tier": "free",
      "features": [...],
      "atsScore": 95,
      "category": "professional",
      "isPopular": true,
      "canAccess": true,
      "requiredTier": null
    }
  ],
  "userPlan": "free"
}
```

### POST /api/templates
Creates a new template (admin only)

**Request Body:**
```json
{
  "name": "Template Name",
  "description": "Template description",
  "tier": "free|standard|premium",
  "templateId": "unique-id",
  "features": ["feature1", "feature2"],
  "atsScore": 95,
  "category": "professional|creative|technical|executive|minimal",
  "isPopular": false
}
```

### POST /api/templates/seed
Seeds the database with initial templates (run once)

## Database Models

### Template Model
```typescript
{
  name: string;
  description: string;
  tier: 'free' | 'standard' | 'premium';
  templateId: string;
  features: string[];
  atsScore: number;
  category: 'professional' | 'creative' | 'technical' | 'executive' | 'minimal';
  previewImage?: string;
  isPopular: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Updated User Model
```typescript
{
  // ... other fields
  plan: 'free' | 'standard' | 'premium';  // Updated from 'professional' and 'enterprise'
  // ... other fields
}
```

## Components

### 1. UpgradeModal
- Shows when user tries to access locked template
- Displays pricing and features for required tier
- Direct upgrade CTA
- Trust badges and guarantees

**Props:**
```typescript
{
  isOpen: boolean;
  onClose: () => void;
  requiredTier: 'standard' | 'premium';
  templateName?: string;
}
```

### 2. TemplatePreviewModal
- Full template preview with details
- Feature list and ATS score
- Direct template selection
- Category and use case information

**Props:**
```typescript
{
  isOpen: boolean;
  onClose: () => void;
  template: Template | null;
  onSelectTemplate: (templateId: string) => void;
}
```

## Usage Flow

### 1. Template Selection
1. User navigates to `/dashboard/templates`
2. Templates are filtered by subscription tier
3. User can preview any template
4. Clicking "Use Template" either:
   - Redirects to resume creation (if accessible)
   - Shows upgrade modal (if locked)

### 2. Resume Creation
1. User selects template from templates page
2. Redirected to `/dashboard/resumes/create?template=templateId`
3. Template info displayed in header
4. Can change template anytime
5. Resume saved with selected template

### 3. Upgrade Process
1. User clicks upgrade on locked template
2. Upgrade modal shows pricing and features
3. Click "Upgrade Now" redirects to billing
4. Billing page shows all plans
5. Stripe checkout for payment
6. User gains access to higher tier templates

## Setup Instructions

### 1. Seed Templates
Run the seed endpoint once to populate templates:
```bash
curl -X POST http://localhost:3000/api/templates/seed
```

Or visit: `http://localhost:3000/api/templates/seed` in browser

### 2. Update Existing Users
Update existing user plans from 'professional'/'enterprise' to 'standard'/'premium':
```javascript
// Run in MongoDB
db.users.updateMany(
  { plan: 'professional' },
  { $set: { plan: 'standard' } }
);

db.users.updateMany(
  { plan: 'enterprise' },
  { $set: { plan: 'premium' } }
);
```

### 3. Configure Stripe
Ensure Stripe is configured with the correct pricing:
- Standard: $29/month
- Premium: $49/month

## Best Practices

### Template Design
1. **ATS Optimization**: All templates should maintain 90%+ ATS scores
2. **Clear Hierarchy**: Use consistent heading styles
3. **Standard Fonts**: Stick to web-safe, professional fonts
4. **Avoid Graphics**: ATS systems can't parse images/graphics
5. **Proper Spacing**: Ensure adequate white space

### Tier Assignment
- **Free**: Basic, single-column layouts
- **Standard**: Enhanced designs with more customization
- **Premium**: Advanced layouts with unique features

### User Experience
1. Always show what users are missing
2. Make upgrade process seamless
3. Provide clear value proposition
4. Display ATS scores prominently
5. Offer preview for all templates

## Future Enhancements

### Planned Features
1. **Custom Templates**: Allow users to create/save custom templates
2. **Template Marketplace**: Community-contributed templates
3. **Industry-Specific**: Templates for specific industries
4. **Multi-Language**: Support for different languages
5. **Template Analytics**: Track which templates perform best
6. **A/B Testing**: Test template variations
7. **Collaborative Templates**: Team template sharing

### Technical Improvements
1. Template versioning
2. Template analytics
3. Performance optimization
4. CDN for template assets
5. Advanced customization options

## Troubleshooting

### Templates Not Showing
1. Verify templates are seeded: `GET /api/templates`
2. Check user authentication
3. Verify plan tier in database

### Access Control Issues
1. Check user plan value matches tier enum
2. Verify JWT token is valid
3. Check template tier assignment

### Upgrade Flow Issues
1. Verify Stripe configuration
2. Check webhook endpoints
3. Validate payment success handling

## Support

For issues or questions:
1. Check this documentation
2. Review API responses
3. Check browser console for errors
4. Verify database records
5. Contact support team

---

**Version**: 1.0.0  
**Last Updated**: October 2025

