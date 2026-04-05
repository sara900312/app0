import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import { validateEnvironment } from "@/lib/env";

const queryClient = new QueryClient();

// Initialize environment validation on app load
if (typeof window !== "undefined") {
  console.log("🚀 Initializing Nutri Scan...");
  console.log("Environment:", import.meta.env.MODE);
  console.log("URL:", window.location.href);

  // Validate environment variables
  const envCheck = validateEnvironment();
  if (!envCheck.valid) {
    console.error("❌ Environment validation failed");
    // App will still render, but functions will fail
  } else {
    console.log("✓ Environment validation passed");
  }
}

const App = () => {
  const [initialized, setInitialized] = useState(true);

  useEffect(() => {
    // Check if running in Capacitor
    if ((window as any).Capacitor) {
      console.log("📱 Running in Capacitor environment");
      // Initialize Capacitor-specific settings if needed
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        {!initialized ? (
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <p className="text-muted-foreground mb-4">جاري التحضير...</p>
            </div>
          </div>
        ) : (
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
