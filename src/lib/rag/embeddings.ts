import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

/**
 * Deterministic normalized 768-dimensional fallback embedding vector.
 */
export function generateDeterministicVector(seedString: string): string {
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = (hash << 5) - hash + seedString.charCodeAt(i);
    hash |= 0;
  }
  const values: number[] = [];
  let norm = 0;
  for (let i = 0; i < 768; i++) {
    const val = Math.sin((hash + i) * 0.1) * Math.cos(i * 0.3);
    values.push(val);
    norm += val * val;
  }
  norm = Math.sqrt(norm) || 1;
  const normalized = values.map((v) => Number((v / norm).toFixed(6)));
  return `[${normalized.join(',')}]`;
}

/**
 * Generate 768-dimensional embedding vector string for pgvector using Gemini gemini-embedding-001.
 */
export async function getQueryEmbedding(text: string): Promise<string> {
  if (!genAI || !apiKey) {
    return generateDeterministicVector(text);
  }

  const candidateModels = ['gemini-embedding-001', 'text-embedding-004'];

  for (const modelName of candidateModels) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Embedding timed out after 8s`)), 8000)
      );

      const result = await Promise.race([
        model.embedContent({
          content: { role: 'user', parts: [{ text: text.slice(0, 2048) }] },
          outputDimensionality: 768,
        } as any),
        timeoutPromise,
      ]);

      if (result && result.embedding && Array.isArray(result.embedding.values)) {
        return `[${result.embedding.values.join(',')}]`;
      }
    } catch (err: any) {
      console.warn(`Embedding model ${modelName} attempt notice:`, err?.message || err);
    }
  }

  return generateDeterministicVector(text);
}
