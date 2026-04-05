/**
 * Environment variable validation utility
 * Ensures all required environment variables are available at runtime
 */

export function validateEnvironment() {
  const missing: string[] = [];
  
  const requiredEnvVars = {
    VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
    VITE_SUPABASE_PUBLISHABLE_KEY: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    VITE_SUPABASE_PROJECT_ID: import.meta.env.VITE_SUPABASE_PROJECT_ID,
  };

  Object.entries(requiredEnvVars).forEach(([key, value]) => {
    if (!value) {
      missing.push(key);
    }
  });

  if (missing.length > 0) {
    const error = `❌ Missing environment variables: ${missing.join(", ")}\n\nPlease ensure .env file contains:\n${missing.map(v => `  ${v}=...`).join("\n")}`;
    console.error(error);
    return { valid: false, missing, error };
  }

  console.log("✓ Environment variables validated successfully");
  return { valid: true, missing: [], error: null };
}

export function getSupabaseConfig() {
  return {
    url: import.meta.env.VITE_SUPABASE_URL || "",
    key: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "",
    projectId: import.meta.env.VITE_SUPABASE_PROJECT_ID || "",
  };
}
