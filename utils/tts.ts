import { GoogleGenAI, Modality } from "@google/genai";

let audioCtx: AudioContext | null = null;
const audioCache = new Map<string, AudioBuffer>();

// Fallback native TTS in case of API failure or missing Key
const nativeSpeak = (text: string) => {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.pitch = 1.4;
  utterance.rate = 1.1;
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Female') || v.name.includes('Google US English')));
  if (preferredVoice) utterance.voice = preferredVoice;
  window.speechSynthesis.speak(utterance);
};

// Base64 decoder
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// PCM Decoder
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const speak = async (text: string) => {
  try {
    // Initialize AudioContext on user gesture (assumed this is called inside event handler often enough)
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    // 1. Check Cache (Play instantly if available)
    if (audioCache.has(text)) {
      const source = audioCtx.createBufferSource();
      source.buffer = audioCache.get(text)!;
      source.connect(audioCtx.destination);
      source.start();
      return;
    }

    // 2. Call Gemini API
    // Using process.env.API_KEY as per instructions.
    // If API_KEY is missing/invalid, it will throw and we fall back to nativeSpeak
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              // 'Puck' is an energetic, playful voice perfect for games
              prebuiltVoiceConfig: { voiceName: 'Puck' },
            },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (base64Audio) {
      const audioBytes = decode(base64Audio);
      const audioBuffer = await decodeAudioData(audioBytes, audioCtx);
      
      // Cache the buffer for next time
      audioCache.set(text, audioBuffer);
      
      // Play it
      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioCtx.destination);
      source.start();
    } else {
      // If no audio data in response, fallback
      nativeSpeak(text);
    }

  } catch (error) {
    console.warn("Gemini TTS failed (likely missing API Key or network issue), using fallback:", error);
    nativeSpeak(text);
  }
};