import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64 } = await req.json();

    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: "No image provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");

    // If no API key, use mock response for demo purposes
    if (!GEMINI_API_KEY) {
      console.log("No GEMINI_API_KEY configured, using mock response");
      const mockFoods = [
        { name: "Chicken Shawarma", nameAr: "شاورما دجاج", calories: 520, protein: 32, fat: 28, carbs: 38, confidence: 0.92, servingSize: "حصة واحدة (250غ)" },
        { name: "Falafel", nameAr: "فلافل", calories: 340, protein: 13, fat: 18, carbs: 35, confidence: 0.88, servingSize: "5 حبات" },
        { name: "Grilled Chicken", nameAr: "دجاج مشوي", calories: 280, protein: 42, fat: 12, carbs: 0, confidence: 0.91, servingSize: "صدر دجاج (200غ)" },
        { name: "Rice", nameAr: "أرز أبيض", calories: 210, protein: 4, fat: 1, carbs: 46, confidence: 0.94, servingSize: "كوب (180غ)" },
      ];
      const randomFood = mockFoods[Math.floor(Math.random() * mockFoods.length)];
      return new Response(JSON.stringify(randomFood), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Remove data URL prefix if present
    const base64Data = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + GEMINI_API_KEY, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `You are a food nutrition expert. Analyze this food image and return the nutritional information as a JSON object.
Support Arabic foods (shawarma, falafel, kabsa, mansaf, hummus, etc.) and international foods.
Be as accurate as possible with calorie and macro estimates based on typical serving sizes.

Return ONLY a valid JSON object with this structure (no markdown, no code blocks, just raw JSON):
{
  "name": "Food name in English",
  "nameAr": "Food name in Arabic",
  "calories": number,
  "protein": number (in grams),
  "fat": number (in grams),
  "carbs": number (in grams),
  "confidence": number (0.0 to 1.0),
  "servingSize": "Serving size description in Arabic"
}`,
              },
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          topK: 40,
          topP: 0.95,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);

      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "تم تجاوز حد الطلبات، يرجى المحاولة لاحقاً", status: 429 }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "يرجى إضافة رصيد لحسابك", status: 402 }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 401 || response.status === 403) {
        return new Response(
          JSON.stringify({ error: "خطأ في المصادقة. تحقق من مفتاح API", status: response.status }),
          { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({
          error: "فشل في تحليل الصورة",
          status: response.status,
          details: process.env.DENO_ENV === "development" ? errorText : undefined
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textContent) {
      console.error("No text response from Gemini:", JSON.stringify(data));
      return new Response(
        JSON.stringify({ error: "لم يتمكن الذكاء الاصطناعي من تحليل الصورة" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse the JSON response (handle potential markdown code blocks)
    let jsonText = textContent.trim();
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.replace(/^```json\n?/, "").replace(/\n?```$/, "");
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```\n?/, "").replace(/\n?```$/, "");
    }

    const analysis = JSON.parse(jsonText);

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-food error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "خطأ غير معروف" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
