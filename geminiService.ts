
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { BibleSelection } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Retrieves Bible text quickly using Gemini 3 Flash with zero thinking budget for minimal latency.
 */
export const getBibleText = async (selection: BibleSelection): Promise<string> => {
  const prompt = `نص الكتاب المقدس: سفر ${selection.book}، إصحاح ${selection.chapter}، من آية ${selection.startVerse} إلى ${selection.endVerse === 'all' ? 'النهاية' : `آية ${selection.endVerse}`}. (ترجمة فانديك)`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      temperature: 0.1,
      thinkingConfig: { thinkingBudget: 0 }, // Minimize latency for text
      systemInstruction: "أنت خبير نصوص الكتاب المقدس. قدم نص الآيات فقط بترجمة فانديك. ممنوع إضافة أي مقدمات (مثل 'إليك النص') أو ملاحظات. ابدأ بالآيات فوراً.",
    }
  });

  return response.text?.trim() || "حدث خطأ في جلب النص.";
};

/**
 * Generates Bible audio narration. Optimized for speed by using a direct, simple prompt.
 */
export const generateBibleAudio = async (text: string): Promise<string | undefined> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `بصوت وقور وحكيم، اقرأ بخشوع الآيات التالية: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      // Note: thinkingBudget is NOT supported for this TTS model, so it is omitted for speed and stability.
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' }, 
        },
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};

/**
 * Decodes raw PCM audio data returned by the Gemini API.
 */
export const decodeBase64Audio = async (
  base64: string,
  ctx: AudioContext
): Promise<AudioBuffer> => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  const dataInt16 = new Int16Array(bytes.buffer);
  const frameCount = dataInt16.length;
  const buffer = ctx.createBuffer(1, frameCount, 24000);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
};
