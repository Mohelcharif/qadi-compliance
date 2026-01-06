import Anthropic from '@anthropic-ai/sdk';

let anthropicClient: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!anthropicClient) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY is not set');
    }
    anthropicClient = new Anthropic({ apiKey });
  }
  return anthropicClient;
}

export const AI_MODELS = {
  analysis: 'claude-sonnet-4-20250514',
  chat: 'claude-sonnet-4-20250514',
  summarization: 'claude-sonnet-4-20250514'
} as const;
