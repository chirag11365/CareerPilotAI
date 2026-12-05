import axios from 'axios';
import { env } from '../config/env.js';

export async function generateLocalText(prompt) {
  try {
    const { data } = await axios.post(`${env.ollamaBaseUrl}/api/generate`, { model: env.ollamaChatModel, prompt, stream: false }, { timeout: 8000 });
    return String(data?.response || '').trim();
  } catch { return ''; }
}

export async function generateEmbedding(text) {
  try {
    const { data } = await axios.post(`${env.ollamaBaseUrl}/api/embeddings`, { model: env.ollamaEmbedModel, prompt: String(text || '') }, { timeout: 8000 });
    return Array.isArray(data?.embedding) ? data.embedding : [];
  } catch { return []; }
}
