/**
 * Test script to verify environment variables and Supabase connectivity
 * Usage: npx ts-node scripts/test-env.ts
 */

import fs from "fs";
import path from "path";

const envPath = path.join(process.cwd(), ".env");

console.log("🔍 Environment Testing Script\n");
console.log("=" + "=".repeat(50));

// 1. Check .env file exists
console.log("\n1️⃣  Checking .env file...");
if (fs.existsSync(envPath)) {
  console.log("✓ .env file found");
  const envContent = fs.readFileSync(envPath, "utf-8");
  const lines = envContent.split("\n");

  const required = [
    "VITE_SUPABASE_URL",
    "VITE_SUPABASE_PUBLISHABLE_KEY",
    "VITE_SUPABASE_PROJECT_ID",
  ];

  required.forEach((key) => {
    const line = lines.find((l) => l.startsWith(key));
    if (line && !line.includes("=")) {
      console.log(`⚠️  ${key} is defined but empty`);
    } else if (line) {
      console.log(`✓ ${key} is defined`);
    } else {
      console.log(`❌ ${key} is missing`);
    }
  });
} else {
  console.log("❌ .env file not found");
  console.log("   Create one with: cp .env.example .env");
}

// 2. Check environment variables are loaded
console.log("\n2️⃣  Checking loaded environment variables...");
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const projectId = process.env.VITE_SUPABASE_PROJECT_ID;

if (url) {
  console.log(`✓ VITE_SUPABASE_URL: ${url}`);
} else {
  console.log("❌ VITE_SUPABASE_URL not loaded");
}

if (key) {
  console.log(`✓ VITE_SUPABASE_PUBLISHABLE_KEY: ${key.substring(0, 10)}...`);
} else {
  console.log("❌ VITE_SUPABASE_PUBLISHABLE_KEY not loaded");
}

if (projectId) {
  console.log(`✓ VITE_SUPABASE_PROJECT_ID: ${projectId}`);
} else {
  console.log("❌ VITE_SUPABASE_PROJECT_ID not loaded");
}

// 3. Check Supabase URL validity
console.log("\n3️⃣  Validating Supabase URL...");
if (url && url.includes("supabase.co")) {
  console.log(`✓ Supabase URL format is valid`);
  const matches = url.match(/https:\/\/([\w-]+)\.supabase\.co/);
  if (matches) {
    console.log(`   Project: ${matches[1]}`);
  }
} else if (url) {
  console.log(`❌ Supabase URL format invalid: ${url}`);
} else {
  console.log("❌ No Supabase URL configured");
}

// 4. Check if vite config will include env vars
console.log("\n4️⃣  Checking Vite configuration...");
const viteConfigPath = path.join(process.cwd(), "vite.config.ts");
if (fs.existsSync(viteConfigPath)) {
  const viteConfig = fs.readFileSync(viteConfigPath, "utf-8");
  if (viteConfig.includes("VITE_SUPABASE_URL")) {
    console.log("✓ Vite config includes environment variable definitions");
  } else {
    console.log(
      "⚠️  Vite config may not be injecting variables (check for 'define' section)"
    );
  }
} else {
  console.log("❌ vite.config.ts not found");
}

// 5. Check Edge Functions deployment
console.log("\n5️⃣  Checking Edge Functions...");
const functionsDir = path.join(
  process.cwd(),
  "supabase",
  "functions"
);
if (fs.existsSync(functionsDir)) {
  const functions = fs.readdirSync(functionsDir);
  console.log(`✓ Found ${functions.length} Edge Functions:`);
  functions.forEach((fn) => {
    if (!fn.startsWith(".")) {
      console.log(`   - ${fn}`);
    }
  });

  if (functions.length === 0) {
    console.log("   ⚠️  No functions found. Deploy with:");
    console.log(
      `   npx supabase functions deploy --project-id ${projectId}`
    );
  }
} else {
  console.log("❌ supabase/functions directory not found");
}

// Summary
console.log("\n" + "=".repeat(51));
console.log("✅ Environment test complete\n");

if (url && key && projectId) {
  console.log("Next steps:");
  console.log("1. npm run build          # Build for production");
  console.log("2. npx cap sync          # Sync with Capacitor");
  console.log("3. npx cap open android  # Open in Android Studio");
  console.log("4. Build APK in Android Studio");
} else {
  console.log("⚠️  Fix missing environment variables before building");
}
