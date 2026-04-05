import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load environment variables based on mode (development, production, etc.)
  const env = loadEnv(mode, process.cwd(), "VITE_");

  return {
    server: {
      host: "::",
      port: 8080,
      hmr: {
        overlay: false,
      },
    },
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
      dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
    },
    // Define environment variables that will be injected into the build
    define: {
      __SUPABASE_URL__: JSON.stringify(env.VITE_SUPABASE_URL),
      __SUPABASE_KEY__: JSON.stringify(env.VITE_SUPABASE_PUBLISHABLE_KEY),
      __SUPABASE_PROJECT_ID__: JSON.stringify(env.VITE_SUPABASE_PROJECT_ID),
    },
    build: {
      // Ensure environment variables are inlined in the build
      minify: "esbuild",
      target: "ES2020",
      sourcemap: false,
    },
  };
});
