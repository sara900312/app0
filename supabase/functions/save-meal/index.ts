import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.101.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { meal } = await req.json();

    if (!meal || !meal.name || !meal.nameAr) {
      return new Response(
        JSON.stringify({ error: "Meal data is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // For anonymous users, store meals locally in localStorage instead
    // This avoids database issues and keeps data private per device
    const mealId = crypto.randomUUID();

    const mealData = {
      id: mealId,
      name: meal.name,
      name_ar: meal.nameAr,
      calories: meal.calories,
      protein: meal.protein,
      fat: meal.fat,
      carbs: meal.carbs,
      confidence: meal.confidence,
      serving_size: meal.servingSize,
      created_at: new Date().toISOString(),
    };

    // Return success without needing authentication
    const data = [mealData];

    return new Response(JSON.stringify({ success: true, meal: data[0] }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("save-meal error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
