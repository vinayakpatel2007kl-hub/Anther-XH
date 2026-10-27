import { generateEmbeddingVector } from '@/lib/ai';

/**
 * Generates text embedding using unified AI service.
 * Returns null if an unrecoverable error occurs, allowing hybrid search
 * to gracefully fall back to keyword search without crashing.
 */
export async function generateEmbedding(text: string): Promise<number[] | null> {
  try {
    const vectorStr = await generateEmbeddingVector(text);
    const parsed = JSON.parse(vectorStr);
    if (Array.isArray(parsed) && parsed.length === 768) {
      return parsed;
    }
    return null;
  } catch (err) {
    console.warn('Embedding generation error in gemini.ts wrapper:', err);
    return null;
  }
}
