# Build & Deployment Checklist

## Pre-Build

- [ ] **Environment Variables**
  - [ ] `.env` file exists in project root
  - [ ] `VITE_SUPABASE_URL` is set
  - [ ] `VITE_SUPABASE_PUBLISHABLE_KEY` is set
  - [ ] `VITE_SUPABASE_PROJECT_ID` is set
  
  Verify with:
  ```bash
  cat .env
  ```

- [ ] **Test Environment**
  ```bash
  npx ts-node scripts/test-env.ts
  ```
  Should show ✓ for all required variables

## Build Process

```bash
# 1. Clean previous builds
rm -rf dist/ node_modules/.vite

# 2. Install dependencies
npm install

# 3. Build for production
npm run build

# 4. Verify build succeeded
ls -lh dist/index.html

# 5. Check environment variables are in build
grep "supabase.co" dist/assets/*.js
# Should output: dist/assets/[hash].js:https://acdatgionrxtfrmyziup.supabase.co
```

## Pre-Capacitor Sync

- [ ] **Verify dist folder**
  ```bash
  ls -la dist/
  # Should contain: index.html, assets/, robots.txt, etc.
  ```

- [ ] **Check no build errors**
  ```bash
  npm run build 2>&1 | grep -i error
  # Should output nothing if successful
  ```

## Capacitor Sync

```bash
# 1. Sync all changes to native platforms
npx cap sync

# 2. Specifically for Android
npx cap sync android

# 3. Open Android Studio
npx cap open android
```

## Android Studio Build

1. **In Android Studio:**
   - Wait for Gradle sync to complete
   - Select **Build > Build Bundle(s) / APK(s) > Build APK(s)**
   - Wait for build to complete

2. **Find your APK:**
   ```
   android/app/build/outputs/apk/debug/app-debug.apk
   ```

## Testing the APK

```bash
# Install on emulator or device
adb install -r android/app/build/outputs/apk/debug/app-debug.apk

# View logs in real-time
adb logcat | grep -E "(Nutri|Supabase|error|Error)"
```

## Debugging Issues

### White Blank Screen
```bash
# Check if dist folder synced properly
ls -la android/app/src/main/assets/public/

# Rebuild if empty
npm run build
npx cap sync android
```

### "Failed to send a request"
```bash
# 1. Check network connectivity in APK
# Open browser, navigate to https://acdatgionrxtfrmyziup.supabase.co

# 2. Verify Supabase URL in built JS
grep "acdatgionrxtfrmyziup" dist/assets/*.js

# 3. Check Edge Functions are deployed
npx supabase functions list --project-id acdatgionrxtfrmyziup
```

### "User not authenticated"
- This shouldn't happen with current setup (using localStorage only)
- If it does, check browser console (F12)

## Deploy Edge Functions

```bash
# Deploy before first APK release
bash scripts/deploy-functions.sh

# Or deploy individually
npx supabase functions deploy analyze-food --project-id acdatgionrxtfrmyziup
npx supabase functions deploy save-meal --project-id acdatgionrxtfrmyziup
npx supabase functions deploy get-meals --project-id acdatgionrxtfrmyziup
npx supabase functions deploy delete-meal --project-id acdatgionrxtfrmyziup
```

## Verify Edge Functions

```bash
# List deployed functions
npx supabase functions list --project-id acdatgionrxtfrmyziup

# Expected output:
# ✓ analyze-food
# ✓ save-meal
# ✓ get-meals
# ✓ delete-meal
```

## Performance Check

```bash
# Check built bundle size
du -sh dist/
# Should be < 5MB

# Check number of JS files
ls dist/assets/*.js | wc -l
# Typically 2-4 files

# Check for large assets
find dist -type f -exec du -sh {} \; | sort -rh | head -10
```

## Final Verification

Before release:

- [ ] App builds without errors (`npm run build`)
- [ ] No missing files in dist folder
- [ ] Environment variables are embedded in JS
- [ ] APK installs and launches
- [ ] Can select photo and see analysis
- [ ] Meals appear in history
- [ ] Can delete meals
- [ ] App works offline (shows mock data)
- [ ] No console errors (F12 DevTools)
- [ ] Network tab shows successful Supabase calls
- [ ] localStorage persists across app restart

## Production Release

1. **Sign APK** in Android Studio (Build > Generate Signed Bundle/APK)
2. **Upload to Google Play Console**
3. **Monitor first week:**
   - Check Google Play crash reports
   - Look for user feedback
   - Monitor network performance

## Quick Reference: Build to APK

```bash
# One-liner to build and prepare APK
npm run build && npx cap sync android && echo "✓ Ready for Android Studio"
```

## If Something Goes Wrong

### Reset Everything

```bash
# Hard reset all builds and node modules
rm -rf dist/ android/app/build node_modules/.vite
npm install
npm run build
npx cap sync android
```

### Check All Environment Variables

```bash
# Show what's actually loaded
echo "VITE_SUPABASE_URL=$VITE_SUPABASE_URL"
echo "VITE_SUPABASE_PUBLISHABLE_KEY=$VITE_SUPABASE_PUBLISHABLE_KEY"
echo "VITE_SUPABASE_PROJECT_ID=$VITE_SUPABASE_PROJECT_ID"

# Run test script
npx ts-node scripts/test-env.ts
```

### Clear Android Build Cache

```bash
# In android folder
cd android
./gradlew clean
cd ..

# Resync
npx cap sync android
```

## Support

If issues persist:
1. Check ANDROID_SETUP_GUIDE.md for detailed troubleshooting
2. Review console output for error messages
3. Check Supabase dashboard for function logs
4. Verify .env variables are correct
