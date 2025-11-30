import { GoogleGenAI, Type, Schema } from "@google/genai";
import { OcrResult, ModelKey } from "../types";

/**
 * Processes an image or PDF to extract text and translate it to Chinese using a specific model.
 * @param base64Data The base64 encoded string of the file.
 * @param mimeType The MIME type of the file.
 * @param modelId The specific Gemini model to use.
 * @param modelLabel The display label for the model (to attach to the result).
 * @returns A promise that resolves to the OCR and translation result.
 */
export const processDocument = async (
  base64Data: string, 
  mimeType: string, 
  modelId: ModelKey,
  modelLabel: string
): Promise<OcrResult> => {
  
  // Initialize the Gemini client inside the function call.
  // This ensures we always use the latest API_KEY from the environment/dialog selection.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    Analyze the provided document (image or PDF).
    Perform the following actions:
    1. Text Extraction: Extract the text exactly as it appears in the original language. Preserve line breaks and paragraph structure.
    
    2. Translation: Provide TWO types of translations into Simplified Chinese (Mandarin):
       a. Literal Translation (字面翻译): A direct, word-for-word translation that preserves the original sentence structure and grammar as much as possible.
       b. Free Translation (意译): A natural, fluent, and idiomatic translation that conveys the intended meaning, tone, and context.
    
    3. Linguistic Analysis: Identify specific special language expressions in the original text. Look for:
       - Slang (俚语)
       - Old English / Archaic terms (古英语)
       - Idioms (成语)
       - Proverbs (谚语)
       - Phrasal Verbs (动词短语)
       - Cultural References (文化典故)
       - Euphemisms (委婉语)
       - Technical Jargon (专业术语)
    
    For each identified expression, provide:
       - The exact term found in the original text.
       - The corresponding translated term used in the FREE TRANSLATION (意译).
       - The type.
       - A detailed explanation of its meaning and origin/usage in Simplified Chinese.

    If no text is found, return empty strings and empty arrays.
  `;

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      originalText: {
        type: Type.STRING,
        description: "The original text extracted from the document.",
      },
      literalTranslation: {
        type: Type.STRING,
        description: "The direct word-for-word translation (字面翻译).",
      },
      freeTranslation: {
        type: Type.STRING,
        description: "The natural idiomatic translation (意译).",
      },
      specialTerms: {
        type: Type.ARRAY,
        description: "List of special linguistic expressions found in the text.",
        items: {
          type: Type.OBJECT,
          properties: {
            term: { type: Type.STRING, description: "The exact phrase or word from original English text." },
            translatedTerm: { type: Type.STRING, description: "The corresponding Chinese phrase used in the freeTranslation." },
            type: { 
              type: Type.STRING, 
              enum: [
                'slang', 
                'old_english', 
                'idiom', 
                'proverb', 
                'phrasal_verb', 
                'cultural_ref', 
                'euphemism', 
                'jargon', 
                'other'
              ],
              description: "The category of the expression." 
            },
            explanation: { type: Type.STRING, description: "Detailed explanation in Chinese." }
          },
          required: ["term", "translatedTerm", "type", "explanation"]
        }
      }
    },
    required: ["originalText", "literalTranslation", "freeTranslation", "specialTerms"],
  };

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.1, 
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("No response received from Gemini.");
    }

    const result = JSON.parse(jsonText) as Omit<OcrResult, 'modelName'>;
    return { ...result, modelName: modelLabel };

  } catch (error) {
    console.error(`Gemini API Error (${modelId}):`, error);
    throw new Error(`Failed to process with ${modelLabel}.`);
  }
};