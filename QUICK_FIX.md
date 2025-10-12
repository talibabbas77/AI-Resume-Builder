# 🚨 QUICK FIX - Authentication Issue

## Problem
The `.env.local` file is missing or doesn't have `JWT_SECRET` configured properly.

## Solution

### Step 1: Create `.env.local` file in the root directory

Create a file named `.env.local` in the root of your project with this content:

```env
# MongoDB - Replace with your actual connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/airesume

# JWT Secret - IMPORTANT: Use this exact value for now
JWT_SECRET=your-secret-key

# Google Gemini AI - Get from https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key_here

# Stripe (Optional - can be added later)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 2: Restart the development server

```bash
# Stop the current server (Ctrl+C)
# Then start it again
pnpm dev
```

### Step 3: Clear browser storage

1. Open DevTools (F12)
2. Go to **Application** tab
3. Click **"Clear site data"** button
4. Or manually clear:
   - **Cookies** under localhost:3000
   - **Local Storage** 
   - **Session Storage**

### Step 4: Test Login

1. Go to `http://localhost:3000/login`
2. Login with your credentials
3. Check the browser console for logs:
   - Look for `✅ Login successful`
   - Look for `📊 Dashboard Stats` logs

### Step 5: Verify Authentication

Visit: `http://localhost:3000/api/test-auth`

You should see:
```json
{
  "authenticated": true,
  "message": "✅ Token is valid and user is authenticated",
  "user": { ... }
}
```

## If Still Not Working

### Check Console Logs

Open browser console (F12 > Console) and look for:

**After Login:**
```
✅ Login successful: {user: {...}}
🚀 Redirecting to dashboard...
```

**On Dashboard:**
```
🚀 Axios Request: GET /api/dashboard/stats
📊 Dashboard Stats - All cookies: ['token']
📊 Dashboard Stats - Token found: true
✅ Dashboard Stats - Token verified for user: xxx
```

### Check Network Tab

1. F12 > Network tab
2. Find the request to `/api/dashboard/stats`
3. Click on it
4. Go to **Headers** tab
5. Under **Request Headers**, look for `Cookie:` header
6. You should see `token=xxx...`

### If Cookie Is Not Being Sent

This means axios is not configured correctly. Make sure:
1. All imports are `import axios from '@/lib/axios'`
2. NOT `import axios from 'axios'`

### Check Server Logs

In your terminal where `pnpm dev` is running, you should see:
```
📊 Dashboard Stats - All cookies: [ 'token' ]
📊 Dashboard Stats - Token found: true
📊 Dashboard Stats - JWT_SECRET exists: true
✅ Dashboard Stats - Token verified for user: 67xxxxx
```

## Common Issues

### Issue 1: "No token found in cookies"

**Solution:** Clear browser data and login again

### Issue 2: "Invalid token"

**Solution:** Make sure JWT_SECRET in `.env.local` is exactly: `your-secret-key`

### Issue 3: "User not found"

**Solution:** Check MongoDB connection and make sure user exists

### Issue 4: Cookie not being set on login

**Check login route logs:**
```bash
# Should see in terminal:
POST /api/auth/login
# Check if it's setting the cookie
```

## Test Commands

```bash
# Test if environment variables are loaded
# In browser console:
console.log(document.cookie); // Should show token=xxx

# Test API directly
fetch('/api/test-auth').then(r => r.json()).then(console.log)

# Test dashboard stats
fetch('/api/dashboard/stats').then(r => r.json()).then(console.log)
```

## Expected Flow

1. **Login** → Sets HTTP-only cookie with JWT token
2. **Browser** → Stores cookie automatically
3. **Any API Request** → Browser sends cookie automatically
4. **Server** → Reads token from cookie, verifies it
5. **Response** → Returns data or 401 error

## Need More Help?

1. Share the **browser console logs** (F12 > Console)
2. Share the **server terminal logs**
3. Share the response from `http://localhost:3000/api/test-auth`

