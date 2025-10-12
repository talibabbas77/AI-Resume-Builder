# Authentication Setup Guide

## What Was Fixed

The application now uses **HTTP-only cookies** for authentication instead of localStorage. This is more secure because:

1. **HTTP-only cookies** cannot be accessed by JavaScript (protecting against XSS attacks)
2. Cookies are automatically sent with every request
3. The server controls cookie expiration

## Changes Made

### 1. Backend (API Routes)
- ✅ Login route sets HTTP-only cookie
- ✅ Register route sets HTTP-only cookie  
- ✅ Logout route clears HTTP-only cookie
- ✅ All protected routes read token from cookie

### 2. Frontend
- ✅ Removed all localStorage token management
- ✅ Added `credentials: 'include'` to all fetch requests
- ✅ Created configured axios instance with `withCredentials: true`
- ✅ Simplified auth flow to rely on cookies

## How to Test

### Step 1: Make sure you have `.env.local` configured

Create a `.env.local` file in the root directory (see `.env.example`):

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key_here
GEMINI_API_KEY=your_gemini_api_key
```

### Step 2: Start the development server

```bash
pnpm dev
```

### Step 3: Test the Authentication Flow

1. **Register a new user**
   - Go to `http://localhost:3000/register`
   - Fill in the form and submit
   - Check browser DevTools > Application > Cookies
   - You should see a `token` cookie with HttpOnly flag

2. **Login**
   - Go to `http://localhost:3000/login`
   - Enter your credentials
   - Check browser cookies again
   - You should be redirected to `/dashboard`

3. **Access Dashboard**
   - The dashboard should load your data
   - Open DevTools > Network tab
   - Check the request to `/api/dashboard/stats`
   - In the **Headers** tab, you should see the cookie being sent

4. **Logout**
   - Click logout button
   - Cookie should be cleared
   - You should be redirected to login

## Troubleshooting

### Issue: Still getting 401 Unauthorized

**Solution:**
1. Clear all cookies in your browser (DevTools > Application > Cookies > Clear all)
2. Clear localStorage (DevTools > Application > Local Storage > Clear)
3. Restart the dev server
4. Try logging in again

### Issue: Token cookie not being set

**Checklist:**
- ✅ Is `JWT_SECRET` set in `.env.local`?
- ✅ Is MongoDB connected?
- ✅ Are you using `http://localhost:3000` (not `127.0.0.1`)?
- ✅ Check browser console for errors

### Issue: Dashboard shows "Invalid token"

**Solution:**
1. Log out completely
2. Clear all browser storage
3. Log in again with correct credentials

## How Cookies Work Now

### Login/Register Flow:
```
1. User submits credentials
2. Backend validates and creates JWT
3. Backend sets HTTP-only cookie with JWT
4. Frontend redirects to dashboard
5. Browser automatically sends cookie with all requests
```

### API Request Flow:
```
1. Frontend makes API call (axios or fetch)
2. Browser automatically includes cookie
3. Backend reads token from cookie
4. Backend validates token
5. Backend returns data or error
```

### Logout Flow:
```
1. User clicks logout
2. Frontend calls `/api/auth/logout`
3. Backend clears the cookie (sets maxAge=0)
4. Frontend redirects to login
```

## Security Benefits

1. **XSS Protection**: JavaScript cannot access HTTP-only cookies
2. **CSRF Protection**: SameSite=Lax prevents CSRF attacks
3. **Automatic Expiration**: Server controls cookie lifetime
4. **No Manual Token Management**: Browser handles everything

## Next Steps

1. Test all authentication flows
2. Create a test user account
3. Verify dashboard loads correctly
4. Test creating/editing resumes
5. Test AI features with Gemini API

## Common Axios Configuration

All API calls should now use the configured axios instance:

```typescript
import axios from '@/lib/axios'; // Use this instead of 'axios'

// The axios instance automatically:
// - Sends cookies with requests (withCredentials: true)
// - Redirects to login on 401 errors
// - Sets proper headers
```

## Manual Testing Checklist

- [ ] Register new user
- [ ] Verify cookie is set
- [ ] Login with credentials
- [ ] Access dashboard
- [ ] Create a resume
- [ ] Edit a resume
- [ ] Preview resume
- [ ] Download PDF
- [ ] Logout
- [ ] Verify cookie is cleared

## Important Notes

- **Never commit `.env.local`** to version control
- The `token` cookie is **HTTP-only** and **cannot be read by JavaScript**
- All API routes automatically receive the token via cookies
- No need to manually set Authorization headers
- Cookies work across all pages in the same domain

---

If you encounter any issues, check:
1. Browser DevTools > Console for errors
2. Network tab for failed requests
3. Application tab > Cookies to verify cookie is set/cleared properly

