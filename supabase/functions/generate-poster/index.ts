import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Function to enhance user prompts for better poster generation
function enhancePrompt(userPrompt: string, options: {
  size: string;
  brandColor: string;
  logoPosition: string;
}): string {
  const sizeDescriptions: Record<string, string> = {
    "instagram-post": "square 1:1 aspect ratio social media post",
    "instagram-story": "vertical 9:16 aspect ratio story format",
    "facebook-post": "horizontal 1.91:1 aspect ratio social post",
    "twitter-post": "horizontal 16:9 aspect ratio",
    "poster-a4": "vertical A4 print poster format",
    "banner": "wide horizontal banner format 16:5 aspect ratio",
    "youtube-thumbnail": "horizontal 16:9 YouTube thumbnail",
  };

  const sizeContext = sizeDescriptions[options.size] || "professional marketing graphic";
  
  // Enhance the prompt with professional design guidance
  const enhancedPrompt = `Create a ${sizeContext} design based on this concept: "${userPrompt}"

Design specifications:
- Professional advertising quality, print-ready resolution
- Clean, modern aesthetic with bold typography
- High visual impact with dramatic lighting and composition
- Brand accent color: ${options.brandColor}
- Leave clean space in the ${options.logoPosition.replace("-", " ")} area for logo placement
- Ensure text areas have good contrast and readability
- Use professional color grading and visual hierarchy
- Make it eye-catching and suitable for marketing purposes

Style: Ultra high resolution, professional commercial photography/graphic design quality, modern, sleek, premium feel.`;

  return enhancedPrompt;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt, size, brandColor, logoPosition } = await req.json();
    
    console.log("Received generation request:", { prompt, size, brandColor, logoPosition });

    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
      console.error("Invalid prompt provided");
      return new Response(
        JSON.stringify({ error: "Please provide a valid prompt" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "AI service is not configured properly" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Enhance the user's prompt
    const enhancedPrompt = enhancePrompt(prompt, {
      size: size || "instagram-post",
      brandColor: brandColor || "#00d4ff",
      logoPosition: logoPosition || "bottom-right",
    });

    console.log("Enhanced prompt:", enhancedPrompt);

    // Generate image using Lovable AI with image generation model
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-image-preview",
        messages: [
          {
            role: "user",
            content: enhancedPrompt,
          },
        ],
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add more credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ error: "Failed to generate image. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    console.log("AI response received successfully");

    // Extract the generated image from the response
    const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    const textResponse = data.choices?.[0]?.message?.content || "";

    if (!imageUrl) {
      console.error("No image in response:", JSON.stringify(data));
      return new Response(
        JSON.stringify({ error: "Failed to generate image. Please try a different prompt." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Image generated successfully");

    return new Response(
      JSON.stringify({
        success: true,
        imageUrl,
        enhancedPrompt,
        message: textResponse,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in generate-poster function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "An unexpected error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
