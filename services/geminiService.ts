import { GoogleGenAI } from "@google/genai";
import { PrintFormat, SkinTone, ProcessingOptions } from "../types.ts";
import { authService } from "./authService.ts";

export const generateMNDesignImage = async (
  base64Image: string,
  format: PrintFormat = PrintFormat.SQUARE,
  bgConfig?: { removeBg: boolean, value?: string, isTransparent?: boolean, width_mm?: number, height_mm?: number },
  userSkinTone: SkinTone = SkinTone.AUTO,
  procOptions?: ProcessingOptions
): Promise<string> => {
  try {
    // Initialisation directe avec la clé d'environnement
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const modelName = 'gemini-2.5-flash-image';
    
    const base64Parts = base64Image.split(',');
    const rawData = base64Parts.length > 1 ? base64Parts[1] : base64Parts[0];
    const mimeTypeMatch = base64Image.match(/^data:([^;]+);base64,/);
    const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/png';

    const applySignature = procOptions?.applySignature !== undefined 
      ? procOptions.applySignature 
      : (authService.getGlobalTrialMode() || authService.getSignatureMode());

    const brandingInstruction = applySignature 
      ? "Add a subtle 'MNDesign' watermark in the bottom right corner." 
      : "DO NOT add any text, watermarks, or logos to the image.";

    const grayscaleInstruction = procOptions?.grayscalePremium 
      ? "ULTRA-PREMIUM BLACK AND WHITE: Convert to a high-contrast, artistic black and white photo with deep blacks, silvery highlights, and fine photographic grain. Professional gallery look."
      : procOptions?.grayscaleStandard
      ? "CLASSIC BLACK AND WHITE: Convert to a clean, neutral grayscale image with balanced contrast."
      : "VIBRANT FULL COLOR: Keep and enhance the natural colors of the image.";

    const prompt = `Professional photo retouching task:
    1. STYLE: ${grayscaleInstruction}
    2. LIGHTING: Enhance lighting and contrast for a high-end studio portrait look.
    3. SKIN CORRECTION: Apply tone correction for ${userSkinTone} skin.
    4. MASTER BRIGHTNESS: ${procOptions?.brightness ?? 60}%.
    5. EDEN SKIN / CHOCOLATE GLOW: Intensity ${procOptions?.chocolateGlowIntensity ?? 70}%. Create a rich, warm, and perfectly smooth skin texture.
    6. SIGNATURE: ${brandingInstruction}.
    Return only the processed image.`;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
          { inlineData: { data: rawData, mimeType: mimeType } },
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: format as any
        }
      }
    });

    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("Aucune image n'a été générée par le laboratoire IA.");
  } catch (error: any) {
    console.error("MNDesign Labo Error:", error);
    throw error;
  }
};