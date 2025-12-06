'use server';

import { chatWithVedro, type ChatWithVedroInput } from '@/ai/flows/vedro-chat';
import { z } from 'zod';

const chatSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })),
});

export async function getVedroResponse(input: ChatWithVedroInput) {
  try {
    const { history } = chatSchema.parse(input);
    const result = await chatWithVedro({ history });
    return { success: true, response: result.response };
  } catch (error) {
    console.error('Error getting chat response:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input.' };
    }
    return { success: false, error: 'Failed to get response from VEDRO. Please try again later.' };
  }
}
