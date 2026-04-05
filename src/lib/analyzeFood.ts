import { supabase } from "@/integrations/supabase/client";
import type { FoodAnalysis } from "@/components/NutritionResult";
import { saveMealToDatabase } from "./mealDatabase";

export async function analyzeFoodImage(file: File): Promise<FoodAnalysis> {
  try {
    // Convert file to base64
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    console.log("📸 Sending image to analyze-food function...");
    console.log("File size:", file.size, "bytes");
    console.log("Supabase URL:", supabase.supabaseUrl);

    const { data, error } = await supabase.functions.invoke("analyze-food", {
      body: { imageBase64: base64 },
    });

    if (error) {
      console.error("❌ Edge function error:", error);
      console.error("Error status:", (error as any).status);
      console.error("Error message:", (error as any).message);

      // Check if it's a network error
      if ((error as any).status === 0 || (error as any).message?.includes("fetch")) {
        throw new Error("فشل الاتصال بخادم التحليل. تحقق من اتصال الإنترنت والإعدادات.");
      }

      throw new Error(error.message || "فشل في تحليل الصورة");
    }

    if (!data) {
      console.error("❌ Empty response from edge function");
      throw new Error("لم يتلقَ رد من خادم التحليل");
    }

    if (data?.error) {
      console.error("❌ Analysis error:", data.error);
      throw new Error(data.error);
    }

    console.log("✓ Analysis successful:", data);
    const analysis = data as FoodAnalysis;

    // Automatically save meal to database
    try {
      await saveMealToDatabase(analysis);
      console.log("✓ Meal saved successfully");
    } catch (e) {
      console.error("⚠️ Failed to save meal to database:", e);
      // Continue even if save fails - user can still see the analysis
    }

    return analysis;
  } catch (e: any) {
    console.error("❌ analyzeFoodImage error:", e);
    throw e;
  }
}
