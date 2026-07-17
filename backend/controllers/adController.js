/**
 * adController.js
 * 
 * Algorithmic engine for the AI Ad Creative Generator.
 * Orchestrates inputs, validates parameters, integrates LLMs (Gemini / OpenAI),
 * manages background graphic generation, and implements robust local mock fallbacks.
 */

const { GoogleGenAI } = require('@google/generative-ai');
const { OpenAI } = require('openai');

// Predefined premium background image categories mapped to typical ad domains
// to ensure beautiful visuals if live DALL-E generation is not used or fails.
const PREMIUM_BACKGROUND_CATEGORIES = {
  technology: [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1200', // Circuit board
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=1200', // Modern workspace
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=1200'  // Developer setup
  ],
  fashion: [
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=1200', // Shopping / Bags
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=1200', // Hanging clothes
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200'  // Clean wardrobe display
  ],
  food: [
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=1200', // Gourmet layout
    'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=1200', // Fresh ingredients
    'https://images.unsplash.com/photo-1493770348161-36656a646537?auto=format&fit=crop&q=80&w=1200'  // Healthy breakfast table
  ],
  health: [
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=1200', // Yoga / Meditation
    'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=1200', // Yoga stretch
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&q=80&w=1200'  // Fitness / Gym weights
  ],
  finance: [
    'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=1200', // Charts / Tablet
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=1200', // Business consultation
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200'  // Graph drawing
  ],
  travel: [
    'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80&w=1200', // Map / Camera
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80&w=1200', // Road trip desert
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&q=80&w=1200'  // Lake boat
  ],
  general: [
    'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80&w=1200', // Gradient background
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=1200', // Calm beach ocean
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1200'  // Global networking mesh
  ]
};

// Map keywords in product description to specific categories
function determineCategory(description = '') {
  const descLower = description.toLowerCase();
  if (descLower.match(/(tech|software|app|code|compute|digital|device|phone|ai|data|server)/)) {
    return 'technology';
  }
  if (descLower.match(/(wear|clothe|apparel|shoe|fashion|style|trend|dress|jacket)/)) {
    return 'fashion';
  }
  if (descLower.match(/(food|eat|restaurant|drink|beverage|snack|cook|recipe|meal|coffee|delicious)/)) {
    return 'food';
  }
  if (descLower.match(/(health|fit|wellness|yoga|gym|diet|nutrition|supplement|mindful)/)) {
    return 'health';
  }
  if (descLower.match(/(money|finance|investment|stock|bank|wealth|save|coin|crypto)/)) {
    return 'finance';
  }
  if (descLower.match(/(travel|trip|hotel|flight|vacation|explore|tour|beach|adventure)/)) {
    return 'travel';
  }
  return 'general';
}

// Select a random image from a designated category
function getRandomCategoryBackground(category) {
  const list = PREMIUM_BACKGROUND_CATEGORIES[category] || PREMIUM_BACKGROUND_CATEGORIES.general;
  const index = Math.floor(Math.random() * list.length);
  return list[index];
}

// Helper to extract JSON from LLM markdown wrappers if present
function parseJSONResponse(rawText) {
  let cleaned = rawText.trim();
  // Strip Markdown JSON code blocks
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '').trim();
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```/, '').replace(/```$/, '').trim();
  }
  return JSON.parse(cleaned);
}

/**
 * Controller to generate ad copy & select/generate matching background graphic
 */
exports.generateAd = async (req, res, next) => {
  try {
    const { brandName, description, targetAudience, platform, tone } = req.body;

    // 1. Inbound Validation
    if (!brandName || !description || !targetAudience || !platform || !tone) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters. Please provide brandName, description, targetAudience, platform, and tone.'
      });
    }

    console.log(`[AdController] Starting generation for: "${brandName}" | Tone: "${tone}" | Platform: "${platform}"`);

    const category = determineCategory(description);
    const selectedBackground = getRandomCategoryBackground(category);

    // Check environment key flags
    const hasGeminiKey = !!process.env.GEMINI_API_KEY;
    const hasOpenAIKey = !!process.env.OPENAI_API_KEY;

    let generatedCopy = null;
    let finalImageUrl = selectedBackground; // Defaults to Unsplash category image

    // System copywriting directives
    const systemPrompt = `You are a world-class advertising copywriter and marketing strategist. 
Your task is to write highly engaging ad copy for the following brand and product.
Target Audience: "${targetAudience}"
Campaign Tone: "${tone}"
Advertising Platform: "${platform}"
Brand Name: "${brandName}"
Product/Service Description: "${description}"

You MUST respond with a strict, valid JSON object ONLY. Do not include any introductory or concluding text. Do not wrap the JSON in Markdown code block tags.

JSON Object Structure:
{
  "headline": "A short, punchy ad headline highlighting the key value proposition. Maximum 50 characters.",
  "bodyText": "Enthralling and persuasive body copy expanding on details. Maximum 150 characters.",
  "ctaText": "An actionable, brief Call-To-Action (CTA) label. Maximum 20 characters."
}`;

    // 2. Perform AI Text Generation (Gemini -> OpenAI -> Mock Fallback)
    if (hasGeminiKey) {
      try {
        console.log('[AdController] Attempting Text Generation via Gemini API...');
        // Initialize Gemini client using modern initialization
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const model = 'gemini-1.5-flash';
        
        const response = await ai.models.generateContent({
          model: model,
          contents: systemPrompt,
        });

        const rawText = response.text;
        generatedCopy = parseJSONResponse(rawText);
        console.log('[AdController] Gemini Copywriting generated successfully.');
      } catch (err) {
        console.error('[AdController] Gemini Text Generation failed. Error:', err.message);
      }
    }

    // Fallback to OpenAI if Gemini fails or is not configured
    if (!generatedCopy && hasOpenAIKey) {
      try {
        console.log('[AdController] Attempting Text Generation via OpenAI API...');
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        
        const completion = await openai.chat.completions.create({
          model: 'gpt-4-turbo-preview',
          messages: [
            { role: 'system', content: 'You are an ad agency copywriting engine that outputs JSON.' },
            { role: 'user', content: systemPrompt }
          ],
          response_format: { type: 'json_object' }
        });

        const rawText = completion.choices[0].message.content;
        generatedCopy = parseJSONResponse(rawText);
        console.log('[AdController] OpenAI Copywriting generated successfully.');
      } catch (err) {
        console.error('[AdController] OpenAI Text Generation failed. Error:', err.message);
      }
    }

    // 3. Fallback to Local Mock Generator if no API calls succeeded
    if (!generatedCopy) {
      console.log('[AdController] Running Local Mock Copywriting Engine (Fail-safe activation)...');
      
      // Standard copywriting templates customized based on the Tone selector
      const mockTemplates = {
        Professional: {
          headline: `Transform Your Experience with ${brandName}`,
          bodyText: `Discover how our premium solutions engineered for ${targetAudience} can streamline operations, maximize value, and drive business growth today.`,
          ctaText: 'Learn More'
        },
        Playful: {
          headline: `Say Hello to Your New Best Friend, ${brandName}! 🎉`,
          bodyText: `Tired of the same old routine? We built this specifically for ${targetAudience} to make your day brighter, simpler, and way more fun!`,
          ctaText: 'Get Started'
        },
        Bold: {
          headline: `Redefine What's Possible with ${brandName}`,
          bodyText: `We don't do average. Empowering modern ${targetAudience} to break limits and dominate their space with ultimate efficiency.`,
          ctaText: 'Join the Revolution'
        },
        Urgent: {
          headline: `Limited Time Offer: Get ${brandName} Now!`,
          bodyText: `Exclusive opportunity for ${targetAudience}. Upgrade your toolkit before this special release expires. Don't miss out!`,
          ctaText: 'Claim Offer'
        }
      };

      // Select matching tone template, or fall back to general
      const template = mockTemplates[tone] || mockTemplates.Professional;
      
      // Inject some specificity into the templates if description matches keywords
      generatedCopy = {
        headline: template.headline,
        bodyText: template.bodyText,
        ctaText: template.ctaText
      };
    }

    // 4. Perform AI Image Generation (Optional OpenAI DALL-E)
    if (hasOpenAIKey) {
      try {
        console.log('[AdController] Attempting Background Image Generation via DALL-E...');
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        
        const imagePrompt = `A high-quality, professional marketing background template, clean aesthetic, empty center, no overlay text, minimal design elements, matching themes of ${description}. Optimized for aspect ratio placement in advertisements.`;
        
        const imageResponse = await openai.images.generate({
          model: 'dall-e-3',
          prompt: imagePrompt,
          n: 1,
          size: '1024x1024',
          quality: 'standard'
        });

        if (imageResponse.data && imageResponse.data[0] && imageResponse.data[0].url) {
          finalImageUrl = imageResponse.data[0].url;
          console.log('[AdController] DALL-E Background generated successfully.');
        }
      } catch (err) {
        console.error('[AdController] DALL-E Image Generation failed. Defaulting to curated premium background.', err.message);
      }
    }

    // 5. Structure payload response
    const adCreative = {
      id: `ad_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      brandName,
      description,
      targetAudience,
      platform,
      tone,
      headline: generatedCopy.headline || 'Unlock Premium Results',
      bodyText: generatedCopy.bodyText || `Discover how ${brandName} is transforming lives. Crafted specifically for ${targetAudience}.`,
      ctaText: generatedCopy.ctaText || 'Shop Now',
      imageUrl: finalImageUrl,
      timestamp: new Date().toISOString()
    };

    console.log('[AdController] Response Payload built successfully:', adCreative.id);
    return res.status(200).json({
      success: true,
      data: adCreative
    });

  } catch (globalError) {
    console.error('[AdController] Global error crashed adController handler:', globalError);
    return res.status(500).json({
      success: false,
      error: 'An internal server error occurred while synthesizing your ad creative. Please check logs.'
    });
  }
};
