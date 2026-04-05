# Android APK Setup & Troubleshooting Guide

## Prerequisites

Before building for Android, ensure you have:

```bash
# Install dependencies
npm install

# Build the web app
npm run build

# Verify dist folder exists and contains index.html
ls -la dist/
```

## Step 1: Environment Variables Setup

### For Development Build

Your `.env` file should contain:

```env
VITE_SUPABASE_URL="https://acdatgionrxtfrmyziup.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="your-anon-key"
VITE_SUPABASE_PROJECT_ID="acdatgionrxtfrmyziup"
```

### Important: Environment Variables in Production Build

When building the app (`npm run build`), Vite will **automatically inject** the environment variables from your `.env` file into the built JavaScript bundles. This means:

✅ The environment variables ARE included in the production build
✅ No additional setup needed in Capacitor
✅ The built `dist/` folder will have environment values baked in

**Verify this:**

```bash
# After building, check that environment variables are in the bundle
grep "acdatgionrxtfrmyziup" dist/assets/*.js
# Should output matches showing your Supabase URL is embedded
```

## Step 2: Build Process

```bash
# 1. Build the web app for production
npm run build

# 2. Sync the built files with Capacitor
npx cap sync

# 3. For Android specifically
npx cap sync android

# 4. Open Android Studio
npx cap open android
```

## Step 3: Android Studio Configuration

1. **In Android Studio**, select **Build > Build Bundle(s) / APK(s) > Build APK(s)**
2. Wait for the build to complete
3. When prompted, click **Locate** to find your APK

## Step 4: Verify Environment Variables in APK

To debug if environment variables are properly embedded:

### Method 1: Check Built JavaScript

```bash
# In the dist folder, search for your Supabase URL
grep -r "supabase.co" dist/

# Or check specifically in the assets
grep "VITE_SUPABASE" dist/assets/*.js
```

### Method 2: Browser DevTools on APK

1. Connect Android device via USB
2. In APK, press F12 or right-click → Inspect
3. Open Console tab
4. Type: `import.meta.env.VITE_SUPABASE_URL`
5. Should show your Supabase URL

### Method 3: Add Debug Logging

The app now logs environment status on startup. Check Logcat:

```bash
# In Android Studio: View > Tool Windows > Logcat
# Filter for "Nutri Scan" or look for:
# "✓ Environment variables validated successfully"
# or
# "❌ Missing environment variables"
```

## Common Issues & Solutions

### Issue 1: "Failed to send a request to the Edge Function"

**Causes:**
- Supabase URL not embedded in build
- Network connectivity issue
- Edge Functions not deployed

**Solutions:**

1. **Verify environment variables are in build:**
   ```bash
   # Check if Supabase URL is in the built JS
   strings dist/assets/*.js | grep "supabase.co"
   ```

2. **Check network connectivity from APK:**
   - Open browser in APK
   - Visit: `https://acdatgionrxtfrmyziup.supabase.co`
   - Should load Supabase public page

3. **Deploy Edge Functions:**
   ```bash
   # Deploy all Edge Functions to Supabase
   npx supabase functions deploy analyze-food --project-id acdatgionrxtfrmyziup
   npx supabase functions deploy save-meal --project-id acdatgionrxtfrmyziup
   npx supabase functions deploy get-meals --project-id acdatgionrxtfrmyziup
   npx supabase functions deploy delete-meal --project-id acdatgionrxtfrmyziup
   ```

### Issue 2: "User not authenticated"

**Cause:**
- Auth functions expect authentication (database functions updated to not require it)

**Solution:**
- Current app uses localStorage only - no server-side auth needed
- If you need to add auth later, use Supabase Auth

### Issue 3: White blank screen after install

**Causes:**
- `dist/` folder missing or empty
- Capacitor not synced properly

**Solutions:**

```bash
# Clean and rebuild everything
rm -rf dist/
npm run build

# Verify dist exists
ls -la dist/index.html

# Resync Capacitor
npx cap sync android
```

### Issue 4: CORS errors

**Cause:**
- Edge Functions have proper CORS headers (they do)

**Solution:**
- This shouldn't happen - if it does, check network tab in DevTools

## Testing the APK

### Install on Device/Emulator

```bash
# Via Android Studio (easier)
# Build > Select Device > Run

# Or via ADB
adb install -r app-release.apk
```

### Test Functionality

1. **Test without internet:**
   - Use airplane mode
   - App should still work (shows mock food data)

2. **Test with internet:**
   - Camera button: Should trigger mock analysis
   - Meal history: Saved in localStorage

3. **Test meal history:**
   - Add meals
   - Refresh page (pull down)
   - Meals should persist

## Debug Console in APK

The app logs detailed information:

```
🚀 Initializing Nutri Scan...
✓ Environment variables validated successfully
✓ Sending image to analyze-food function...
✓ Analysis successful
✓ Meal saved successfully
```

Look for these in: **View > Tool Windows > Logcat** in Android Studio

## Checklist Before Release

- [ ] `.env` file has correct Supabase credentials
- [ ] `npm run build` completes without errors
- [ ] `dist/` folder exists and contains `index.html`
- [ ] `npx cap sync android` completes successfully
- [ ] APK builds successfully in Android Studio
- [ ] APK installs and runs on test device
- [ ] Meals can be added and appear in history
- [ ] App works with and without internet
- [ ] No console errors in DevTools (F12)

## Production Deployment

When deploying to Google Play Store:

1. **Sign the APK:**
   ```bash
   # In Android Studio: Build > Generate Signed Bundle / APK
   ```

2. **Upload to Google Play Console**

3. **Monitor crashes:**
   - Firebase Crashlytics (optional setup)
   - Google Play Console crash reports

## Additional Resources

- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
