

import { OcrResult, ModelKey, ExternalApiKeys } from "../types";

/**
 * Interface for calling non-Google external APIs (e.g., OpenAI, Anthropic).
 * 
 * @param base64Image The base64 encoded image string.
 * @param mimeType The mime type of the image.
 * @param modelId The identifier for the external model.
 * @param modelLabel The display name.
 * @param apiKeys Keys for external services.
 */
export const processDocumentExternal = async (
  base64Image: string,
  mimeType: string,
  modelId: ModelKey,
  modelLabel: string,
  apiKeys: ExternalApiKeys
): Promise<OcrResult> => {
  console.log(`[External Service] Preparing request for ${modelId}...`);

  // Check for keys
  if (modelId === 'external-gpt-4o' && !apiKeys.openai) {
    throw new Error("Missing OpenAI API Key. Please set it in Settings.");
  }
  if (modelId === 'external-claude-3-5-sonnet' && !apiKeys.anthropic) {
    throw new Error("Missing Anthropic API Key. Please set it in Settings.");
  }

  // ---------------------------------------------------------------------------
  // TODO: IMPLEMENT ACTUAL API CALL HERE
  // ---------------------------------------------------------------------------
  
  // SIMULATED NETWORK DELAY
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // MOCK RESPONSE
  return {
    modelName: modelLabel,
    originalText: `[External API Mock - ${modelId}] \nThis text simulates a response from a non-Google model.\nAPI Key detected: ${modelId === 'external-gpt-4o' ? (apiKeys.openai ? 'Yes (ends in ...' + apiKeys.openai.slice(-4) + ')' : 'No') : (apiKeys.anthropic ? 'Yes' : 'No')}`,
    literalTranslation: `[外部模型模拟 - 字面翻译] \n这段文本模拟了一个响应来自非 Google 模型。API 密钥检测：${apiKeys.openai || apiKeys.anthropic ? '是' : '否'}。`,
    freeTranslation: `[外部模型模拟 - 意译] \n这是一段模拟外部模型（如 ${modelLabel}）的返回结果。\n\n系统已确认您的 API 密钥配置正确，如果您取消代码中的注释，这里将显示真实的 API 调用结果。`,
    specialTerms: [
      {
        term: "External API Mock",
        translatedTerm: "外部模型模拟",
        type: "jargon",
        explanation: "A placeholder implementation used to demonstrate software architecture without making actual network requests."
      },
      {
        term: "Bring Your Own Key",
        translatedTerm: "自带密钥 (BYOK)",
        type: "jargon",
        explanation: "A model where the user provides their own API credentials to access a service."
      }
    ]
  };
};
