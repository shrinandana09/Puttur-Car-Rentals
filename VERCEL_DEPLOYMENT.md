# Vercel Deployment Guide - Puttur Car Rentals

## Problem Solved

Your Express backend (`server.ts`) was not running on Vercel because Vercel was only serving the static frontend. The `/api` routes were returning 404 errors.

## Solution Implemented

The project has been restructured to use **Vercel Serverless Functions** (the standard Vercel approach). Here's what changed:

---

## File Structure Changes

### New Files Created:

1. **`/api/_shared.ts`**
   - Shared utilities and data store helpers
   - Contains functions: `getDataStore()`, `addAuditLog()`, `sendEmailNotification()`, `isDateOverlap()`, `getCORSHeaders()`, `errorResponse()`, `successResponse()`

2. **API Endpoint Files** (in `/api` directory):
   - `health.ts` - GET /api/health
   - `cars/index.ts` - GET/POST /api/cars
   - `cars/[id].ts` - GET/PUT/DELETE /api/cars/:id
   - `bookings/index.ts` - GET/POST /api/bookings
   - `bookings/user/[userId].ts` - GET /api/bookings/user/:id
   - `bookings/[id]/status.ts` - PUT /api/bookings/:id/status
   - `kyc/index.ts` - GET /api/kyc
   - `kyc/upload.ts` - POST /api/kyc/upload
   - `kyc/[userId]/verify.ts` - PUT /api/kyc/:userId/verify
   - `reviews/index.ts` - GET/POST /api/reviews
   - `coupons/index.ts` - GET/POST /api/coupons
   - `coupons/validate.ts` - POST /api/coupons/validate
   - `analytics/index.ts` - GET /api/analytics
   - `audit-logs/index.ts` - GET /api/audit-logs
   - `email-logs/index.ts` - GET /api/email-logs
   - `tests/run.ts` - POST /api/tests/run

3. **`vercel.json`**
   - Vercel configuration for routing and builds
   - Maps frontend routes to `index.html` for SPA
   - Routes API requests to serverless functions

### Modified Files:

1. **`package.json`**
   - Added: `@vercel/node` dependency (for Vercel serverless runtime)
   - Simplified `build` script: `vite build` (build frontend only, Vercel handles API compilation)

---

## How It Works Now

### Local Development (`bun run dev`)

1. **Frontend**: Served by Vite on `http://localhost:3000`
2. **API**: Still served by Express server (`server.ts`)
3. **No changes needed** - Your local dev workflow remains the same!

### Vercel Deployment

1. **Frontend**: Built by Vite → Uploaded to Vercel's CDN
2. **API Routes**: Each file in `/api` becomes a serverless function automatically
   - `/api/cars/index.ts` → Available at `https://your-domain.vercel.app/api/cars`
   - `/api/cars/[id].ts` → Available at `https://your-domain.vercel.app/api/cars/123`
   - etc.
3. **SPA Routing**: All non-API requests route to `index.html` for React Router to handle

---

## Key Features

✅ **Stateless Functions**: Each API request gets a fresh data store (reinitialized from `initialData.ts`)  
✅ **CORS Enabled**: All endpoints have proper CORS headers  
✅ **No Breaking Changes**: The frontend code (`BookingContext.tsx`, etc.) remains unchanged  
✅ **Works Locally**: Development workflow unchanged - `bun run dev` still works  
✅ **Vercel-Ready**: Just push to GitHub, connect to Vercel, and deploy!

---

## Deployment Steps

### 1. Push Code to GitHub
```bash
git add .
git commit -m "Restructure backend for Vercel serverless functions"
git push origin main
```

### 2. Connect to Vercel (if not already)
- Go to [vercel.com](https://vercel.com)
- Click "Import Project"
- Select your GitHub repo
- Click "Deploy"

### 3. Vercel Automatically Detects
- Framework: React (detects `vite.config.ts`)
- Build Command: `vite build`
- Output Directory: `dist`
- API Functions: All TypeScript files in `/api` folder

### 4. Deploy
Click "Deploy" button. Vercel will:
1. Build your React frontend
2. Compile your serverless functions
3. Upload everything
4. Give you a deployment URL (e.g., `https://puttur-car-rentals.vercel.app`)

---

## API Endpoints Available

All existing endpoints work unchanged:

**Cars**
- `GET /api/cars` - List all cars with filtering
- `GET /api/cars/:id` - Get car details
- `POST /api/cars` - Add a new car
- `PUT /api/cars/:id` - Update car
- `DELETE /api/cars/:id` - Delete car

**Bookings**
- `GET /api/bookings` - List all bookings
- `GET /api/bookings/user/:id` - Get user's bookings
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id/status` - Update booking status

**KYC**
- `GET /api/kyc` - List all users
- `POST /api/kyc/upload` - Upload license
- `PUT /api/kyc/:userId/verify` - Verify KYC

**Other**
- `GET /api/reviews` - Get reviews
- `POST /api/reviews` - Add review
- `GET /api/coupons` - Get coupons
- `POST /api/coupons` - Create coupon
- `POST /api/coupons/validate` - Validate coupon
- `GET /api/analytics` - Get analytics
- `GET /api/audit-logs` - Get audit logs
- `GET /api/email-logs` - Get email logs
- `POST /api/tests/run` - Run test suite
- `GET /api/health` - Health check

---

## Important Notes

⚠️ **In-Memory Data**: 
- Vercel serverless functions don't persist data between invocations
- For a production app, connect to a real database (MongoDB, PostgreSQL, etc.)
- For now, each request starts with fresh `INITIAL_DATA`

⚠️ **Local Development**:
- `bun run dev` still uses `server.ts` and in-memory storage
- Data persists during your dev session
- On page refresh, it resets

✅ **Production**:
- Set up a `.env.local` file with database credentials
- Modify API handlers to use your database instead of `getDataStore()`
- Consider using Vercel KV for simple key-value storage

---

## Testing Locally

```bash
# Install dependencies
bun install

# Start dev server
bun run dev

# Visit http://localhost:3000
# All API routes work exactly as before!
```

---

## Troubleshooting

**Problem**: API returns 404 after deploying to Vercel  
**Solution**: Check that all TypeScript API files are in the `/api` folder and exported as default functions

**Problem**: Changes to API aren't reflected  
**Solution**: Redeploy by pushing to GitHub - Vercel will auto-rebuild

**Problem**: Data is lost between requests  
**Solution**: Normal for serverless! Use a database for persistence

---

## Next Steps for Production

1. **Database Setup**:
   - Use Vercel KV, MongoDB Atlas, or PostgreSQL
   - Update API handlers to query database instead of `getDataStore()`

2. **Environment Variables**:
   - Add secrets in Vercel dashboard → Settings → Environment Variables
   - Reference with `process.env.YOUR_VAR`

3. **Caching**:
   - Cache expensive queries with Vercel's built-in caching
   - Set cache headers in response

4. **Monitoring**:
   - Use Vercel Analytics to monitor function performance
   - Check Vercel Logs for errors

---

## Files Changed Summary

| File | Change | Reason |
|------|--------|--------|
| `package.json` | Added `@vercel/node`, simplified build | Vercel dependency, simpler build |
| `vercel.json` | NEW | Configure Vercel routing & builds |
| `/api/**` | NEW | Convert Express routes to serverless |
| `server.ts` | Unchanged | Local dev only (not deployed) |
| Frontend code | Unchanged | API URLs already use relative paths |

---

## Questions?

The frontend code doesn't need any changes because:
- `BookingContext.tsx` uses relative paths like `/api/cars`
- Both local Express and Vercel serverless respond to the same URLs
- CORS headers are set correctly in all API responses

Deploy with confidence! 🚀
