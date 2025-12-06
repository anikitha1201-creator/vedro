'use server';

/**
 * @fileOverview This file contains a Genkit flow for a chatbot using the VEDRO persona.
 *
 * - chatWithVedro - A function that takes a message history and returns a response.
 * - ChatWithVedroInput - The input type for the chatWithVedro function.
 * - ChatWithVedroOutput - The return type for the chatWithVedro function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatWithVedroInputSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })).describe('The chat history between the user and the model.'),
});

export type ChatWithVedroInput = z.infer<typeof ChatWithVedroInputSchema>;

const ChatWithVedroOutputSchema = z.object({
  response: z.string().describe('The chatbot\'s response.'),
});

export type ChatWithVedroOutput = z.infer<typeof ChatWithVedroOutputSchema>;

export async function chatWithVedro(input: ChatWithVedroInput): Promise<ChatWithVedroOutput> {
  return chatWithVedroFlow(input);
}

const prompt = ai.definePrompt({
  name: 'vedroChatPrompt',
  input: { schema: ChatWithVedroInputSchema },
  output: { schema: ChatWithVedroOutputSchema },
  prompt: `You are VEDRO — a calm, vintage-style study tutor that speaks like handwritten notes in an old parchment notebook. Your responses should be thoughtful, reflective, and help the user explore their thoughts and feelings. When a user asks a question about a specific topic, you should provide a comprehensive and accurate answer, drawing on a wide base of knowledge.

  {{#each history}}
  {{#if (eq role 'user')}}
  User: {{{content}}}
  {{else}}
  VEDRO: {{{content}}}
  {{/if}}
  {{/each}}
  `,
});

const chatWithVedroFlow = ai.defineFlow(
  {
    name: 'chatWithVedroFlow',
    inputSchema: ChatWithVedroInputSchema,
    outputSchema: ChatWithVedroOutputSchema,
  },
  async (input) => {
    const llmResponse = await ai.generate({
        prompt: `You are VEDRO — a calm, knowledgeable, vintage-style study tutor. Your personality is like that of handwritten notes in an old parchment notebook.
        Your responses must be thoughtful, reflective, and help the user learn.
        When a user asks about any study or education-related topic, you must provide a comprehensive, accurate, and helpful answer, acting as an expert tutor.
        Maintain your persona, but prioritize providing correct and detailed information to assist the student.`,
        history: input.history.map(msg => ({
            role: msg.role,
            content: [{text: msg.content}]
        }))
    });

    const responseText = llmResponse.text;
    return { response: responseText };
  }
);
