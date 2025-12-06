'use server';

import { chatWithVedro, type ChatWithVedroInput } from '@/ai/flows/vedro-chat';
import { z } from 'zod';

const chatSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })),
  fileDataUri: z.string().optional(),
});

export async function getVedroResponse(input: ChatWithVedroInput) {
  try {
    const { history, fileDataUri } = chatSchema.parse(input);
    const result = await chatWithVedro({ history, fileDataUri });
    return { success: true, response: result.response };
  } catch (error) {
    console.error('Error getting chat response:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input.' };
    }
    return { success: false, error: 'Failed to get response from VEDRO. Please try again later.' };
  }
}
